import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { IndexedDbProgressStore, type PendingChanges, type RemoteChanges } from "@/progress/indexedDbStore";
import type { CardProgress, ReviewRecord } from "@/progress/types";
import { getScheduler, Rating, review, type Grade } from "@/srs/scheduler";
import { syncProgress, type ProgressRemote } from "./sync";

let n = 0;
function without<T extends object, K extends keyof T>(o: T, key: K): Omit<T, K> {
  const copy = { ...o };
  delete copy[key];
  return copy;
}
const device = () => IndexedDbProgressStore.open(`device-${n++}`);

/** An Account in memory, with the same merge rules as supabase/migrations (push_progress). */
class FakeAccount implements ProgressRemote {
  cards = new Map<string, CardProgress & { updatedAt: number }>();
  reviews = new Map<string, ReviewRecord & { receivedAt: number }>();
  settings: (NonNullable<RemoteChanges["settings"]> & { updatedAt: number }) | null = null;
  clock = Date.parse("2026-12-10T00:00:00Z");
  pushes = 0;

  private tick() {
    return (this.clock += 1000);
  }
  async push(changes: Pick<PendingChanges, "cards" | "reviews" | "settings">) {
    this.pushes++;
    const t = this.tick();
    for (const r of changes.reviews) this.reviews.set(r.id, { ...r, receivedAt: t });
    for (const c of changes.cards) {
      const old = this.cards.get(c.cardId);
      const overridden = changes.reviews.some((r) => r.override && r.cardId === c.cardId && r.reviewedAt === c.reviewedAt);
      if (!old || c.reviewedAt > old.reviewedAt || (overridden && c.reviewedAt === old.reviewedAt)) this.cards.set(c.cardId, { ...c, updatedAt: t });
    }
    if (changes.settings && (!this.settings || changes.settings.changedAt > this.settings.changedAt)) {
      this.settings = { ...changes.settings, updatedAt: t };
    }
    return new Date(t).toISOString();
  }
  async accountSettings() {
    return this.settings && { settings: this.settings.settings, changedAt: this.settings.changedAt };
  }
  async pull(since: string | null) {
    const s = since ? Date.parse(since) : -Infinity;
    return {
      cards: [...this.cards.values()].filter((c) => c.updatedAt > s).map((c) => ({ cardId: c.cardId, srs: c.srs, reviewedAt: c.reviewedAt })),
      reviews: [...this.reviews.values()].filter((r) => r.receivedAt > s).map((r) => without(r, "receivedAt")),
      settings: this.settings && this.settings.updatedAt > s ? { settings: this.settings.settings, changedAt: this.settings.changedAt } : null,
    };
  }
}

async function study(store: IndexedDbProgressStore, cardId: string, at: string, grade: Grade = Rating.Good) {
  const r = review(await getScheduler(), null, grade, new Date(at));
  const record: ReviewRecord = { id: crypto.randomUUID(), cardId, reviewedAt: at, studyDay: at.slice(0, 10), grade, mode: "typed", wasNew: true, srs: r.log };
  await store.saveReview(record, r.state);
  return record;
}

describe("Guest → Account merge", () => {
  it("adds a Guest's progress to an Account that already has some, losing nothing", async () => {
    const account = new FakeAccount();
    const phone = await device();
    await study(phone, "vocab:1:meaning", "2026-12-01T10:00:00.000Z");
    await study(phone, "vocab:2:meaning", "2026-12-01T10:05:00.000Z");
    expect(await syncProgress(phone, account, "u1")).toMatchObject({ status: "synced", pushedReviews: 2, guestReviewsMerged: 2 });

    // A Guest on a laptop, who also studied word 1 later and word 3, then signs in.
    const laptop = await device();
    const later = await study(laptop, "vocab:1:meaning", "2026-12-03T09:00:00.000Z", Rating.Again);
    await study(laptop, "vocab:3:meaning", "2026-12-03T09:01:00.000Z");
    const result = await syncProgress(laptop, account, "u1");
    expect(result).toMatchObject({ status: "synced", pushedReviews: 2, pulled: true, guestReviewsMerged: 2 });

    // Every Review is kept, on the Account and on the laptop.
    expect(account.reviews.size).toBe(4);
    expect((await laptop.getReviews()).length).toBe(4);
    // Word 1: the laptop's copy is the most recent, so it wins everywhere.
    expect(account.cards.get("vocab:1:meaning")?.reviewedAt).toBe(later.reviewedAt);
    const states = await laptop.getCardStates();
    expect([...states.keys()].sort()).toEqual(["vocab:1:meaning", "vocab:2:meaning", "vocab:3:meaning"]);

    // The phone catches up on its next sync.
    await syncProgress(phone, account, "u1");
    expect((await phone.getReviews()).length).toBe(4);
    expect(await phone.getCardStates()).toEqual(states);
  });

  it("sends only what's new after the first sync", async () => {
    const account = new FakeAccount();
    const phone = await device();
    await study(phone, "kana:あ", "2026-12-01T10:00:00.000Z");
    await syncProgress(phone, account, "u1");
    await study(phone, "kana:い", "2026-12-01T10:01:00.000Z");
    expect(await syncProgress(phone, account, "u1")).toMatchObject({ pushedReviews: 1, guestReviewsMerged: 0 });
    expect(await syncProgress(phone, account, "u1")).toMatchObject({ pushedReviews: 0, pulled: false });
  });

  it("pushes a big Guest history in batches", async () => {
    const account = new FakeAccount();
    const phone = await device();
    for (let i = 0; i < 1203; i++) await study(phone, `kana:${i}`, `2026-12-01T10:00:00.000Z`);
    expect(await syncProgress(phone, account, "u1")).toMatchObject({ pushedReviews: 1203 });
    expect(account.pushes).toBe(2);
    expect(account.reviews.size).toBe(1203);
  });

  it("never mixes two Accounts' progress", async () => {
    const a = new FakeAccount();
    const phone = await device();
    await study(phone, "kana:あ", "2026-12-01T10:00:00.000Z");
    await syncProgress(phone, a, "u1");

    // Unsent progress of u1 is still here: signing in as u2 touches nothing.
    await study(phone, "kana:い", "2026-12-01T10:01:00.000Z");
    expect(await syncProgress(phone, new FakeAccount(), "u2")).toEqual({ status: "other-account", accountId: "u1" });
    expect((await phone.getReviews()).length).toBe(2);

    // Once it's all in u1, the device can start afresh for u2.
    await syncProgress(phone, a, "u1");
    const b = new FakeAccount();
    expect(await syncProgress(phone, b, "u2")).toMatchObject({ status: "synced", pushedReviews: 0 });
    expect(await phone.getReviews()).toEqual([]);
    expect(b.reviews.size).toBe(0);
  });

  it("syncs settings: the most recent change wins", async () => {
    const account = new FakeAccount();
    const phone = await device();
    await phone.updateSettings({ dailyNewLimit: 25 }, new Date("2026-12-01T10:00:00.000Z"));
    await syncProgress(phone, account, "u1");
    const laptop = await device();
    await syncProgress(laptop, account, "u1");
    expect((await laptop.getSettings()).dailyNewLimit).toBe(25);
  });

  it("keeps an Account's own settings when a new device joins with fresh defaults", async () => {
    const account = new FakeAccount();
    const phone = await device();
    await phone.updateSettings({ dailyNewLimit: 25, kanaAnswerMode: "flip" }, new Date("2026-12-01T10:00:00.000Z"));
    await syncProgress(phone, account, "u1");
    // The laptop's Guest picks a Starting Point later, which saves every default with it.
    const laptop = await device();
    await laptop.updateSettings({ startingPoint: "N4" }, new Date("2026-12-09T10:00:00.000Z"));
    await syncProgress(laptop, account, "u1");
    await syncProgress(phone, account, "u1");
    for (const d of [phone, laptop]) {
      expect(await d.getSettings()).toMatchObject({ dailyNewLimit: 25, kanaAnswerMode: "flip", startingPoint: "N4" });
    }
    // Once joined, the newest change wins as before.
    await laptop.updateSettings({ dailyNewLimit: 5 });
    await syncProgress(laptop, account, "u1");
    await syncProgress(phone, account, "u1");
    expect((await phone.getSettings()).dailyNewLimit).toBe(5);
  });

  it("carries an Override made after its wrong mark had synced to every device", async () => {
    const account = new FakeAccount();
    const [phone, laptop] = [await device(), await device()];
    const at = "2026-12-01T10:00:00.000Z";
    const wrong = await study(phone, "vocab:1:meaning", at, Rating.Again);
    await syncProgress(phone, account, "u1");
    await syncProgress(laptop, account, "u1");
    const fixed = review(await getScheduler(), null, Rating.Good as Grade, new Date(at));
    await phone.saveReview({ ...wrong, grade: Rating.Good as Grade, override: true, srs: fixed.log }, fixed.state);

    // A pull before the Override is sent doesn't bring the wrong mark back.
    await phone.applyRemote(await account.pull(null));
    expect((await phone.getCardStates()).get("vocab:1:meaning")).toEqual(fixed.state);

    await syncProgress(phone, account, "u1");
    await syncProgress(laptop, account, "u1");
    expect(account.cards.get("vocab:1:meaning")?.srs).toEqual(fixed.state);
    expect((await laptop.getCardStates()).get("vocab:1:meaning")).toEqual(fixed.state);
    expect(await laptop.getReviews()).toMatchObject([{ override: true, grade: Rating.Good }]);
  });
});
