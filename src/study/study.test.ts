import { describe, expect, it } from "vitest";
import type { CardIndex, VocabWord } from "@/content/types";
import { defaultSettings, type ReviewRecord } from "@/progress/types";
import { State, type SrsState } from "@/srs/scheduler";
import { indexLessons, lessonHref, nextLessonInSection, nextLessonRef } from "./lessonIndex";
import { dailyNewLeft, itemsToIntroduce, knowsKanji, lessonCards, lessonStatus, lessonsFor, nextLesson, parseLessonId } from "./lessons";
import { dueCount, itemOf, spreadSiblings, startReviewSession } from "./reviewQueue";

const word = (id: number) =>
  ({ id: `vocab:${id}`, jmdictId: id, cards: { meaning: `vocab:${id}:meaning`, reading: `vocab:${id}:reading` } }) as VocabWord;
const st = (over: Partial<SrsState> = {}) => ({ state: State.Review, reps: 1, stability: 10, dueAt: "2026-01-01T00:00:00Z", ...over }) as SrsState;

describe("Lessons", () => {
  const words = Array.from({ length: 12 }, (_, i) => word(i + 1));
  const lessons = lessonsFor("vocab", "N5", words);

  it("cuts a JLPT Level into Lessons of 5", () => {
    expect(lessons.map((l) => [l.id, l.items.length])).toEqual([
      ["vocab-n5-1", 5],
      ["vocab-n5-2", 5],
      ["vocab-n5-3", 2],
    ]);
    expect(parseLessonId("vocab-n5-3")).toEqual({ section: "vocab", level: "N5", number: 3 });
    expect(parseLessonId("kana-n5-1")).toBeNull();
  });

  it("tracks status and suggests the next Lesson", () => {
    const states = new Map([["vocab:1:meaning", st()]]);
    expect(lessonStatus(lessons[0], states)).toBe("started");
    for (const w of words.slice(0, 5)) {
      states.set(w.cards.meaning, st());
      states.set(w.cards.reading!, st());
    }
    expect(lessonStatus(lessons[0], states)).toBe("done");
    expect(nextLesson(lessons, states)?.id).toBe("vocab-n5-2");
  });
});

describe("Daily New Limit", () => {
  const r = (cardId: string, studyDay: string, wasNew = true) => ({ cardId, studyDay, wasNew }) as ReviewRecord;

  it("counts new Cards from Lessons today, but not kana or Reviews", () => {
    const reviews = [
      r("vocab:1:meaning", "2026-01-02"),
      r("kanji:日:reading", "2026-01-02"),
      r("kana:あ", "2026-01-02"),
      r("vocab:2:meaning", "2026-01-02", false),
      r("vocab:3:meaning", "2026-01-01"),
    ];
    expect(dailyNewLeft(defaultSettings, reviews, "2026-01-02")).toBe(8);
    expect(dailyNewLeft({ ...defaultSettings, dailyNewLimit: 1 }, reviews, "2026-01-02")).toBe(0);
  });
});

describe("furigana", () => {
  it("is dropped once the kanji's reading Card is Familiar", () => {
    expect(knowsKanji("日", new Map())).toBe(false);
    expect(knowsKanji("日", new Map([["kanji:日:reading", st({ stability: 3 })]]))).toBe(false);
    expect(knowsKanji("日", new Map([["kanji:日:reading", st({ stability: 10 })]]))).toBe(true);
  });
});

describe("Review Queue", () => {
  const now = new Date("2026-01-02T00:00:00Z");
  const states = new Map([
    ["vocab:1:meaning", st({ dueAt: "2026-01-01T00:00:00Z" })],
    ["kanji:日:reading", st({ dueAt: "2026-01-01T12:00:00Z" })],
    ["vocab:2:reading", st({ dueAt: "2026-01-03T00:00:00Z" })],
    ["kana:あ", st({ dueAt: "2026-01-01T00:00:00Z" })],
  ]);

  it("holds due Vocab and Kanji Cards, not kana", () => {
    expect(dueCount(states, now)).toBe(2);
    expect(dueCount(states, now, new Date("2026-01-03T04:00:00Z"))).toBe(3);
    const s = startReviewSession(states, now, () => 0.5);
    expect(new Set(s.queue)).toEqual(new Set(["vocab:1:meaning", "kanji:日:reading"]));
  });
});

describe("introducing a Lesson", () => {
  const kanaWord = { id: "vocab:9", jmdictId: 9, cards: { meaning: "vocab:9:meaning" } } as VocabWord;
  const lesson = lessonsFor("vocab", "N5", [word(1), kanaWord, word(2), word(3)])[0];

  it("counts a kana word's single Card", () => {
    expect(lessonCards(lesson)).toHaveLength(7);
  });

  it("takes whole items that fit in today's Daily New Limit", () => {
    expect(itemsToIntroduce(lesson, new Map(), 10).map((w) => w.jmdictId)).toEqual([1, 9, 2, 3]);
    expect(itemsToIntroduce(lesson, new Map(), 3).map((w) => w.jmdictId)).toEqual([1, 9]);
    expect(itemsToIntroduce(lesson, new Map(), 1).map((w) => w.jmdictId)).toEqual([1]); // never splits a word
    expect(itemsToIntroduce(lesson, new Map(), 0)).toEqual([]);
  });

  it("skips items already introduced", () => {
    const states = new Map([
      ["vocab:1:meaning", st()],
      ["vocab:1:reading", st()],
    ]);
    expect(itemsToIntroduce(lesson, states, 2).map((w) => w.jmdictId)).toEqual([9]);
  });
});

describe("lessons from the card index", () => {
  const index: CardIndex = {
    vocab: { N5: [1, 9, 2], N4: [5], N3: [], N2: [], N1: [] },
    kanaWords: [9],
    kanji: { N5: "日一", N4: "", N3: "", N2: "", N1: "" },
    grammar: { N5: ["wa-topic", "desu"], N4: [], N3: [], N2: [], N1: [] },
  };

  it("matches the content files' Lessons and Cards", () => {
    expect(indexLessons(index, "vocab", "N5")[0].items.map((i) => i.cards)).toEqual([
      { meaning: "vocab:1:meaning", reading: "vocab:1:reading" },
      { meaning: "vocab:9:meaning" },
      { meaning: "vocab:2:meaning", reading: "vocab:2:reading" },
    ]);
    expect(indexLessons(index, "kanji", "N5")[0].items.map((i) => i.key)).toEqual(["日", "一"]);
  });

  it("finds the next Lesson across JLPT Levels", () => {
    const states = new Map(["vocab:1:meaning", "vocab:1:reading", "vocab:9:meaning", "vocab:2:meaning", "vocab:2:reading"].map((id) => [id, st()]));
    expect(nextLessonInSection(index, "vocab", states)?.id).toBe("vocab-n4-1");
    expect(lessonHref({ section: "vocab", level: "N4", number: 1 })).toBe("/vocab/lesson?level=n4&n=1");
    expect(nextLessonRef(index, "vocab", "N5", 1)).toEqual({ section: "vocab", level: "N4", number: 1 });
    expect(nextLessonRef(index, "vocab", "N4", 1)).toBeNull();
  });
});

describe("spreading a word's Cards apart", () => {
  it("never puts meaning and reading of one word back to back when it can avoid it", () => {
    const out = spreadSiblings(["vocab:1:meaning", "vocab:1:reading", "vocab:2:meaning", "vocab:2:reading"]);
    for (let i = 1; i < out.length; i++) expect(itemOf(out[i])).not.toBe(itemOf(out[i - 1]));
  });
});
