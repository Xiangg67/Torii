import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { getScheduler, Rating, review, type Grade } from "@/srs/scheduler";
import { IndexedDbProgressStore } from "./indexedDbStore";
import { ImportError, parseProgressExport } from "./portable";
import type { ReviewRecord } from "./types";

let n = 0;
const open = () => IndexedDbProgressStore.open(`portable-${n++}`);

async function study(store: IndexedDbProgressStore, cardId: string, at: string, grade: Grade = Rating.Good) {
  const r = review(await getScheduler(), null, grade, new Date(at));
  const record: ReviewRecord = { id: crypto.randomUUID(), cardId, reviewedAt: at, studyDay: at.slice(0, 10), grade, mode: "typed", wasNew: true, srs: r.log };
  await store.saveReview(record, r.state);
  return record;
}

const roundTrip = async (store: IndexedDbProgressStore) => parseProgressExport(JSON.stringify(await store.exportProgress()));

describe("Export and Import", () => {
  it("moves a Guest's progress to another address", async () => {
    const old = await open();
    await study(old, "kana:あ", "2026-12-01T10:00:00.000Z");
    await study(old, "vocab:1:meaning", "2026-12-02T10:00:00.000Z");
    await old.updateSettings({ dailyNewLimit: 20, startingPoint: "kana" }, new Date("2026-12-02T11:00:00.000Z"));

    const fresh = await open();
    expect(await fresh.importProgress(await roundTrip(old))).toEqual({ reviewsAdded: 2, cardsUpdated: 2, settingsApplied: true });
    expect(await fresh.getReviews()).toEqual(await old.getReviews());
    expect(await fresh.getCardStates()).toEqual(await old.getCardStates());
    expect(await fresh.getSettings()).toMatchObject({ dailyNewLimit: 20, startingPoint: "kana" });
    // Waits to sync, so it reaches the Account if the Learner signs in.
    expect((await fresh.pendingChanges()).reviews).toHaveLength(2);
  });

  it("merges instead of replacing: nothing here is lost, the newer copy of a Card wins", async () => {
    const a = await open();
    await study(a, "vocab:1:meaning", "2026-12-01T10:00:00.000Z");
    const file = await roundTrip(a);

    const b = await open();
    const newer = await study(b, "vocab:1:meaning", "2026-12-05T10:00:00.000Z", Rating.Again);
    await study(b, "vocab:2:meaning", "2026-12-05T10:01:00.000Z");
    expect(await b.importProgress(file)).toMatchObject({ reviewsAdded: 1, cardsUpdated: 0 });
    expect(await b.getReviews()).toHaveLength(3);
    const states = await b.getCardStates();
    expect(states.get("vocab:1:meaning")?.lastReviewAt).toBe(newer.reviewedAt);

    // Importing the same file again changes nothing.
    expect(await b.importProgress(file)).toEqual({ reviewsAdded: 0, cardsUpdated: 0, settingsApplied: false });
  });

  it("refuses files that aren't Torii progress, and damaged ones", () => {
    expect(() => parseProgressExport("hello")).toThrow(ImportError);
    expect(() => parseProgressExport(JSON.stringify({ format: "other" }))).toThrow(/isn't a Torii progress file/);
    expect(() => parseProgressExport(JSON.stringify({ format: "torii-progress", version: 2, cards: [], reviews: [] }))).toThrow(/newer Torii/);
    const bad = { format: "torii-progress", version: 1, cards: [{ cardId: "nope", srs: {}, reviewedAt: "x" }], reviews: [] };
    expect(() => parseProgressExport(JSON.stringify(bad))).toThrow(/damaged/);
  });

  it("drops settings it doesn't know", () => {
    const file = { format: "torii-progress", version: 1, cards: [], reviews: [], settings: { changedAt: "2026-12-01T00:00:00Z", settings: { dailyNewLimit: 15, evil: "x", startingPoint: "N9" } } };
    expect(parseProgressExport(JSON.stringify(file)).settings).toEqual({ changedAt: "2026-12-01T00:00:00Z", settings: { dailyNewLimit: 15 } });
  });
});
