import { describe, expect, it } from "vitest";
import type { ExampleSentence, GrammarPoint } from "@/content/types";
import { checkGrammar } from "@/srs/answers";
import { State, type SrsState } from "@/srs/scheduler";
import { answerText, choiceOptions, grammarMode, pickExample } from "./grammarCard";
import { itemCards, itemsPerLesson, lessonsFor, parseLessonId } from "./lessons";
import { itemOf, spreadSiblings } from "./reviewQueue";

const example = (answer: string, kana: string, choices = ["を", "に", "で"]): ExampleSentence => ({
  id: 1,
  before: [{ text: "私" , reading: "わたし" }],
  answer: [{ text: answer }],
  after: [{ text: "学生です。" }],
  answerKana: kana,
  choices,
  en: "I'm a student.",
  enId: 2,
  author: "a",
  enAuthor: "b",
  native: true,
});

const state = (s: Partial<SrsState>): SrsState =>
  ({ state: State.Review, reps: 3, stability: 1, dueAt: "2026-01-01T00:00:00Z", ...s }) as SrsState;

const isRight = (...args: Parameters<typeof checkGrammar>) => checkGrammar(...args).result === "correct";

describe("grammar answers", () => {
  it("accepts romaji, kana, the written form, and particles spelled as they sound", () => {
    const wa = { written: "は", kana: "は" };
    expect(isRight("wa", wa)).toBe(true);
    expect(isRight("ha", wa)).toBe(true);
    expect(isRight("は", wa)).toBe(true);
    expect(isRight("ga", wa)).toBe(false);
    expect(isRight("", wa)).toBe(false);
    expect(isRight("o", { written: "を", kana: "を" })).toBe(true);
    expect(isRight("wo", { written: "を", kana: "を" })).toBe(true);
  });

  it("checks longer answers and kanji typed with an IME", () => {
    const mae = { written: "前に", kana: "まえに" };
    expect(isRight("mae ni", mae)).toBe(true);
    expect(isRight("前に", mae)).toBe(true);
    expect(isRight("atode", mae)).toBe(false);
    expect(isRight("teimasu", { written: "ています", kana: "ています" })).toBe(true);
    expect(isRight("dewaarimasen", { written: "ではありません", kana: "ではありません" })).toBe(true);
  });

  it("accepts other words that fit the sentence, and says they aren't the sentence's own", () => {
    const only = { written: "きっかけに", kana: "きっかけに" };
    const accept = [{ written: "契機に", kana: "けいきに" }];
    expect(checkGrammar("kikkakeni", only, accept)).toEqual({ result: "correct", exact: true });
    expect(checkGrammar("keikini", only, accept)).toEqual({ result: "correct", exact: false });
    expect(checkGrammar("契機に", only, accept)).toEqual({ result: "correct", exact: false });
    expect(checkGrammar("keikini", only)).toEqual({ result: "wrong" });
    expect(checkGrammar("tameni", only, accept)).toEqual({ result: "wrong" });
    expect(checkGrammar("", only, accept)).toEqual({ result: "wrong" });
  });
});

describe("Grammar Cards", () => {
  it("is multiple choice until Familiar, then typed", () => {
    expect(grammarMode(null)).toBe("choice");
    expect(grammarMode(state({ state: State.Learning }))).toBe("choice");
    expect(grammarMode(state({ stability: 3 }))).toBe("choice");
    expect(grammarMode(state({ stability: 10 }))).toBe("typed");
  });

  it("offers the answer among its wrong options", () => {
    const options = choiceOptions(example("は", "は"), () => 0.5);
    expect(options).toHaveLength(4);
    expect(options).toContain("は");
    expect(new Set(options).size).toBe(4);
  });

  it("never shows the same Example Sentence twice running", () => {
    const point = { examples: [example("は", "は"), example("が", "が"), example("も", "も")] } as GrammarPoint;
    const shown = [0, 1, 2, 3].map((reps) => answerText(pickExample(point, state({ reps }))));
    expect(shown).toEqual(["は", "が", "も", "は"]);
    expect(answerText(pickExample(point, null))).toBe("は");
  });

  it("puts Grammar Points in Lessons of 3, one Card each", () => {
    const points = ["a", "b", "c", "d"].map((slug) => ({ cards: { grammar: `grammar:${slug}` } }));
    const lessons = lessonsFor("grammar", "N5", points);
    expect(itemsPerLesson("grammar")).toBe(3);
    expect(lessons.map((l) => l.items.length)).toEqual([3, 1]);
    expect(lessons[1].id).toBe("grammar-n5-2");
    expect(parseLessonId("grammar-n5-2")).toEqual({ section: "grammar", level: "N5", number: 2 });
    expect(itemCards(points[0])).toEqual(["grammar:a"]);
  });

  it("treats each Grammar Card as its own item in the Review Queue", () => {
    expect(itemOf("grammar:te-imasu")).toBe("grammar:te-imasu");
    expect(spreadSiblings(["grammar:a", "grammar:b"])).toEqual(["grammar:a", "grammar:b"]);
  });
});
