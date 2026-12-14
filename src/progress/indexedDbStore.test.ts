import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { getScheduler, Rating, review, type Grade } from "@/srs/scheduler";
import { IndexedDbProgressStore } from "./indexedDbStore";
import type { ReviewRecord } from "./types";

let n = 0;
const open = () => IndexedDbProgressStore.open(`test-${n++}`);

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
    answer: "a",
    markedCorrect: true,
    wasNew: true,
    srs: r.log,
  };
  return { record, state: r.state };
}

describe("IndexedDbProgressStore", () => {
  it("saves a Review together with the Card's state", async () => {
    const store = await open();
    const { record, state } = await makeReview("kana:あ", "2026-01-01T10:00:00.000Z");
    await store.saveReview(record, state);
    expect((await store.getCardStates(["kana:あ", "kana:い"])).get("kana:あ")).toEqual(state);
    expect(await store.getReviews()).toEqual([record]);
  });

  it("replaces a Review saved again with the same id (Override)", async () => {
    const store = await open();
    const { record, state } = await makeReview("kana:あ", "2026-01-01T10:00:00.000Z", Rating.Again);
    await store.saveReview(record, state);
    await store.saveReview({ ...record, grade: 3, override: true }, state);
    const reviews = await store.getReviews();
    expect(reviews).toHaveLength(1);
    expect(reviews[0].override).toBe(true);
  });

  it("lists Study Days and Reviews since a day", async () => {
    const store = await open();
    for (const at of ["2026-01-01T10:00:00.000Z", "2026-01-03T10:00:00.000Z", "2026-01-03T11:00:00.000Z"]) {
      const { record, state } = await makeReview(`kana:${at}`, at);
      await store.saveReview(record, state);
    }
    expect(await store.studiedDays()).toEqual(["2026-01-01", "2026-01-03"]);
    expect(await store.getReviews({ since: "2026-01-02" })).toHaveLength(2);
  });

  it("keeps settings with defaults", async () => {
    const store = await open();
    expect((await store.getSettings()).dailyNewLimit).toBe(10);
    await store.updateSettings({ kanaAnswerMode: "flip" });
    expect(await store.getSettings()).toMatchObject({ kanaAnswerMode: "flip", dailyNewLimit: 10 });
  });
});
