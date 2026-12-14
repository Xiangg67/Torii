import { describe, expect, it } from "vitest";
import type { CardIndex } from "@/content/types";
import { State, type SrsState } from "@/srs/scheduler";
import { levelCardIds, progressByLevel, reviewForecast } from "./dashboard";

const card = (dueAt: string, stability = 1, state: State = State.Review): SrsState => ({
  cardId: "x",
  stability,
  stabilityFast: stability,
  difficulty: 5,
  state,
  scheduleStatus: "",
  dueAt,
  lastReviewAt: "2026-12-01T00:00:00",
  reps: 3,
  lapses: 0,
  scheduledDays: 1,
  learningStep: 0,
});

describe("reviewForecast", () => {
  // Local times: a Study Day ends at 4am.
  const now = new Date(2026, 11, 15, 20, 0);
  it("counts Review Queue Cards per Study Day, with overdue ones today", () => {
    const states = new Map([
      ["vocab:1:meaning", card(new Date(2026, 11, 10).toISOString())], // overdue → today
      ["vocab:1:reading", card(new Date(2026, 11, 16, 3, 0).toISOString())], // 3am still today
      ["kanji:日:meaning", card(new Date(2026, 11, 16, 5, 0).toISOString())], // tomorrow
      ["grammar:desu", card(new Date(2026, 11, 21, 12, 0).toISOString())], // day 7
      ["grammar:wa-topic", card(new Date(2026, 11, 30).toISOString())], // beyond
      ["kana:あ", card(new Date(2026, 11, 10).toISOString())], // kana isn't in the Review Queue
    ]);
    const f = reviewForecast(states, now);
    expect(f.map((d) => d.day)).toEqual(["2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21"]);
    expect(f.map((d) => d.count)).toEqual([2, 1, 0, 0, 0, 0, 1]);
  });
});

describe("progressByLevel", () => {
  const index: CardIndex = {
    vocab: { N5: [1, 2], N4: [], N3: [], N2: [], N1: [] },
    kanaWords: [2],
    kanji: { N5: "日", N4: "", N3: "", N2: "", N1: "" },
    grammar: { N5: ["desu"], N4: [], N3: [], N2: [], N1: [] },
  };
  it("counts a kana word's single Card, kanji's two and grammar's one", () => {
    expect(levelCardIds(index, "N5")).toEqual(["vocab:1:meaning", "vocab:1:reading", "vocab:2:meaning", "kanji:日:meaning", "kanji:日:reading", "grammar:desu"]);
  });
  it("splits Cards into Learning and known (Familiar or Mastered)", () => {
    const states = new Map([
      ["vocab:1:meaning", card("2027-01-01", 10)],
      ["vocab:1:reading", card("2027-01-01", 2)],
      ["grammar:desu", card("2027-01-01", 90)],
      ["kana:あ", card("2027-01-01", 1, State.Learning)],
    ]);
    const [kana, n5, n4] = progressByLevel(index, ["kana:あ", "kana:い"], states);
    expect(kana).toEqual({ level: "Kana", total: 2, learning: 1, known: 0 });
    expect(n5).toEqual({ level: "N5", total: 6, learning: 1, known: 2 });
    expect(n4).toEqual({ level: "N4", total: 0, learning: 0, known: 0 });
  });
});
