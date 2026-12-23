process.env.TZ = "America/New_York";

import { describe, expect, it } from "vitest";
import { checkRomaji, normalizeRomaji } from "./answers";
import { afterReview, cardsToMeet, pickNext, startDeckSession } from "./deckSession";
import { getScheduler, Rating, review, State, type SrsState } from "./scheduler";
import { stageOf } from "./stage";
import { previousStudyDay, streak, studyDayEnd, studyDayOf } from "./studyDay";

describe("Study Day", () => {
  it("ends at 4am local time", () => {
    expect(studyDayOf(new Date(2026, 2, 10, 3, 59))).toBe("2026-03-09");
    expect(studyDayOf(new Date(2026, 2, 10, 4, 0))).toBe("2026-03-10");
    expect(studyDayOf(new Date(2026, 2, 10, 23, 30))).toBe("2026-03-10");
  });

  it("knows when it ends, across a DST change", () => {
    // US clocks spring forward at 2am on 8 March 2026.
    expect(studyDayEnd(new Date(2026, 2, 7, 22, 0))).toEqual(new Date(2026, 2, 8, 4, 0));
    expect(studyDayEnd(new Date(2026, 2, 8, 1, 0))).toEqual(new Date(2026, 2, 8, 4, 0));
    expect(previousStudyDay("2026-03-01")).toBe("2026-02-28");
  });

  it("counts the Streak", () => {
    const now = new Date(2026, 2, 10, 2, 0); // still Study Day 9 March
    expect(streak(["2026-03-07", "2026-03-08", "2026-03-09"], now)).toBe(3);
    // Not studied yet today: the Streak still counts up to yesterday.
    expect(streak(["2026-03-07", "2026-03-08"], now)).toBe(2);
    expect(streak(["2026-03-06"], now)).toBe(0);
  });
});

describe("romaji answers", () => {
  it("accepts any listed spelling, ignoring case, spaces and full-width letters", () => {
    expect(checkRomaji("Shi", ["shi", "si"])).toBe(true);
    expect(checkRomaji(" si ", ["shi", "si"])).toBe(true);
    expect(checkRomaji("ｓｈｉ", ["shi", "si"])).toBe(true);
    expect(checkRomaji("chi", ["shi", "si"])).toBe(false);
    expect(checkRomaji("", ["a"])).toBe(false);
    expect(normalizeRomaji("n'")).toBe("n");
  });
});

describe("scheduler and Stage", () => {
  it("moves a new Card through learning steps to review", async () => {
    const s = await getScheduler();
    const t0 = new Date("2026-01-01T10:00:00Z");
    expect(stageOf(null)).toBe("New");

    const first = review(s, null, Rating.Good, t0);
    expect(first.state.state).toBe(State.Learning);
    expect(stageOf(first.state)).toBe("Learning");
    expect(Date.parse(first.state.dueAt) - t0.getTime()).toBe(10 * 60 * 1000);
    expect(first.log.rating).toBe(Rating.Good);

    // Saved state survives JSON.
    const saved: SrsState = JSON.parse(JSON.stringify(first.state));
    const second = review(s, saved, Rating.Good, new Date(saved.dueAt));
    expect(second.state.state).toBe(State.Review);
    expect(second.state.reps).toBe(2);
  });

  it("works out Familiar and Mastered from stability", () => {
    const base = { state: State.Review, reps: 5 } as SrsState;
    expect(stageOf({ ...base, stability: 3 })).toBe("Learning");
    expect(stageOf({ ...base, stability: 20 })).toBe("Familiar");
    expect(stageOf({ ...base, stability: 90 })).toBe("Mastered");
  });
});

describe("Deck session", () => {
  const now = new Date("2026-01-01T10:00:00Z");
  const st = (state: State, dueAt: string) => ({ state, dueAt, reps: 1 }) as SrsState;

  it("shows due Cards first, then new Cards up to the allowance", () => {
    const states = new Map([
      ["kana:い", st(State.Review, "2026-01-01T09:00:00Z")],
      ["kana:う", st(State.Review, "2026-01-02T09:00:00Z")], // not due
      ["kana:あ", st(State.Review, "2026-01-01T08:00:00Z")],
    ]);
    const s = startDeckSession(["kana:あ", "kana:い", "kana:う", "kana:え", "kana:お", "kana:か"], states, now, 2);
    expect(s.queue).toEqual(["kana:あ", "kana:い", "kana:え", "kana:お"]);
  });

  it("introduces new Cards a few at a time before testing them", () => {
    const ids = ["あ", "い", "う", "え", "お", "か", "き"].map((k) => `kana:${k}`);
    const states = new Map([["kana:あ", st(State.Review, "2026-01-01T09:00:00Z")]]);
    const s = startDeckSession(ids, states, now, 6);
    // A due Card is tested straight away.
    expect(cardsToMeet(s, "kana:あ", states, new Set())).toEqual([]);
    const first = cardsToMeet(s, "kana:い", states, new Set());
    expect(first).toEqual(["kana:い", "kana:う", "kana:え", "kana:お", "kana:か"]);
    const met = new Set(first);
    expect(cardsToMeet(s, "kana:う", states, met)).toEqual([]);
    expect(cardsToMeet(s, "kana:き", states, met)).toEqual(["kana:き"]);
  });

  it("brings learning Cards back when due, or early once nothing else is left", () => {
    let s = startDeckSession(["kana:あ", "kana:い"], new Map(), now, 2);
    expect(pickNext(s, now)).toBe("kana:あ");
    s = afterReview(s, "kana:あ", st(State.Learning, "2026-01-01T10:01:00Z"));
    expect(pickNext(s, now)).toBe("kana:い");
    expect(pickNext(s, new Date("2026-01-01T10:01:00Z"))).toBe("kana:あ");
    s = afterReview(s, "kana:い", st(State.Review, "2026-01-05T10:00:00Z"));
    expect(pickNext(s, now)).toBe("kana:あ"); // learn ahead
    s = afterReview(s, "kana:あ", st(State.Review, "2026-01-04T10:00:00Z"));
    expect(pickNext(s, now)).toBeNull();
  });
});
