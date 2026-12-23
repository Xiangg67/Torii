import "fake-indexeddb/auto";
import { openDB } from "idb";
import { describe, expect, it } from "vitest";
import { getScheduler, Rating, review, type Grade } from "@/srs/scheduler";
import { IndexedDbProgressStore } from "./indexedDbStore";
import type { CardProgress, ReviewRecord } from "./types";

let n = 0;
const name = () => `sync-test-${n++}`;

async function makeReview(cardId: string, at: string, grade: Grade = Rating.Good) {
  const s = await getScheduler();
  const r = review(s, null, grade, new Date(at));
  const record: ReviewRecord = {
    id: crypto.randomUUID(),
    cardId,
    reviewedAt: at,
    studyDay: at.slice(0, 10),
    grade,
    mode: "typed",
    wasNew: true,
    srs: r.log,
  };
  return { record, state: r.state };
}

describe("changes waiting to sync", () => {
  it("lists each new Review once, with its Card's current state", async () => {
    const store = await IndexedDbProgressStore.open(name());
    const a = await makeReview("vocab:1:meaning", "2026-12-01T10:00:00.000Z");
    const b = await makeReview("vocab:1:meaning", "2026-12-02T10:00:00.000Z");
    await store.saveReview(a.record, a.state);
    await store.saveReview(b.record, b.state);

    const pending = await store.pendingChanges();
    expect(pending.reviews.map((r) => r.id).sort()).toEqual([a.record.id, b.record.id].sort());
    expect(pending.cards).toEqual([{ cardId: "vocab:1:meaning", srs: b.state, reviewedAt: b.record.reviewedAt }]);

    await store.markPushed(pending);
    expect((await store.pendingChanges()).reviews).toEqual([]);
  });

  it("keeps a Review pending when it changed during the push (an Override)", async () => {
    const store = await IndexedDbProgressStore.open(name());
    const a = await makeReview("kana:あ", "2026-12-01T10:00:00.000Z", Rating.Again);
    await store.saveReview(a.record, a.state);
    const pending = await store.pendingChanges();
    await store.saveReview({ ...a.record, override: true, grade: Rating.Good as Grade }, a.state);
    await store.markPushed(pending);
    expect((await store.pendingChanges()).reviews.map((r) => r.override)).toEqual([true]);
  });

  it("sends settings only after the Learner changes them", async () => {
    const store = await IndexedDbProgressStore.open(name());
    expect((await store.pendingChanges()).settings).toBeNull();
    await store.updateSettings({ dailyNewLimit: 20 }, new Date("2026-12-01T10:00:00.000Z"));
    const pending = await store.pendingChanges();
    expect(pending.settings).toMatchObject({ settings: { dailyNewLimit: 20 }, changedAt: "2026-12-01T10:00:00.000Z" });
    await store.markPushed(pending);
    expect((await store.pendingChanges()).settings).toBeNull();
  });
});

describe("a device whose clock runs behind", () => {
  it("still sends a settings change made after a newer-dated one", async () => {
    const store = await IndexedDbProgressStore.open(name());
    await store.applyRemote({ cards: [], reviews: [], settings: { settings: { dailyNewLimit: 30 }, changedAt: "2026-12-05T10:00:00.000Z" } });
    await store.updateSettings({ dailyNewLimit: 5 }, new Date("2026-12-05T09:00:00.000Z"));
    expect((await store.pendingChanges()).settings).toMatchObject({ settings: { dailyNewLimit: 5 }, changedAt: "2026-12-05T10:00:00.001Z" });
  });
});

describe("applying another device's changes", () => {
  it("keeps the most recently reviewed copy of each Card and every Review", async () => {
    const store = await IndexedDbProgressStore.open(name());
    const local = await makeReview("kanji:日:reading", "2026-12-05T10:00:00.000Z");
    await store.saveReview(local.record, local.state);

    const older = await makeReview("kanji:日:reading", "2026-12-01T10:00:00.000Z");
    const newer = await makeReview("kanji:月:reading", "2026-12-06T10:00:00.000Z");
    const cards: CardProgress[] = [
      { cardId: "kanji:日:reading", srs: older.state, reviewedAt: older.record.reviewedAt },
      { cardId: "kanji:月:reading", srs: newer.state, reviewedAt: newer.record.reviewedAt },
    ];
    const changed = await store.applyRemote({ cards, reviews: [older.record, newer.record], settings: null });

    const states = await store.getCardStates();
    expect(states.get("kanji:日:reading")).toEqual(local.state);
    expect(states.get("kanji:月:reading")).toEqual(newer.state);
    expect((await store.getReviews()).length).toBe(3);
    expect(changed).toBe(true);
    // Pulled Reviews aren't pushed back.
    expect((await store.pendingChanges()).reviews.map((r) => r.id)).toEqual([local.record.id]);
  });

  it("takes newer settings from the Account, and keeps newer local ones", async () => {
    const store = await IndexedDbProgressStore.open(name());
    await store.updateSettings({ dailyNewLimit: 15 }, new Date("2026-12-02T00:00:00.000Z"));
    await store.applyRemote({ cards: [], reviews: [], settings: { settings: { dailyNewLimit: 30 }, changedAt: "2026-12-01T00:00:00.000Z" } });
    expect((await store.getSettings()).dailyNewLimit).toBe(15);
    await store.applyRemote({ cards: [], reviews: [], settings: { settings: { dailyNewLimit: 40 }, changedAt: "2026-12-03T00:00:00.000Z" } });
    expect((await store.getSettings()).dailyNewLimit).toBe(40);
    expect((await store.pendingChanges()).settings).toBeNull();
  });

  it("forgets everything on sign-out", async () => {
    const store = await IndexedDbProgressStore.open(name());
    const a = await makeReview("kana:あ", "2026-12-01T10:00:00.000Z");
    await store.saveReview(a.record, a.state);
    await store.setMeta({ accountId: "u1", lastPulledAt: "2026-12-01T00:00:00.000Z" });
    await store.clearAll();
    expect(await store.getReviews()).toEqual([]);
    expect((await store.getCardStates()).size).toBe(0);
    expect(await store.getMeta()).toEqual({ accountId: null, lastPulledAt: null });
  });
});

describe("upgrading a Guest's database from version 1", () => {
  it("marks every earlier Review as waiting to sync", async () => {
    const dbName = name();
    const a = await makeReview("kana:あ", "2026-11-01T10:00:00.000Z");
    const v1 = await openDB(dbName, 1, {
      upgrade(db) {
        db.createObjectStore("cards", { keyPath: "cardId" });
        const reviews = db.createObjectStore("reviews", { keyPath: "id" });
        reviews.createIndex("studyDay", "studyDay");
        reviews.createIndex("cardId", "cardId");
        db.createObjectStore("settings");
      },
    });
    await v1.put("reviews", a.record);
    await v1.put("cards", { cardId: "kana:あ", srs: a.state, reviewedAt: a.record.reviewedAt });
    await v1.put("settings", { dailyNewLimit: 12 }, "settings");
    v1.close();

    const store = await IndexedDbProgressStore.open(dbName);
    const pending = await store.pendingChanges();
    expect(pending.reviews.map((r) => r.id)).toEqual([a.record.id]);
    expect(pending.cards.map((c) => c.cardId)).toEqual(["kana:あ"]);
    expect(pending.settings?.settings.dailyNewLimit).toBe(12);
  });
});
