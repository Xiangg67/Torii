import { describe, expect, it } from "vitest";
import { alignFurigana, readingVariants } from "./furigana";

const readings: Record<string, string[]> = {
  勝: ["しょう", "か", "まさ", "すぐ", "かつ"],
  学: ["がく", "まな"],
  校: ["こう"],
  日: ["にち", "じつ", "ひ", "か"],
  本: ["ほん", "もと"],
  人: ["じん", "にん", "ひと"],
  今: ["こん", "きん", "いま"],
  時: ["じ", "とき"],
};
const of = (k: string) => readings[k] ?? [];

describe("readingVariants", () => {
  it("adds voiced and doubled forms", () => {
    expect(readingVariants("がく")).toContain("がっ");
    expect(readingVariants("ひと")).toEqual(expect.arrayContaining(["びと", "ぴと"]));
  });
});

describe("alignFurigana", () => {
  it("splits okurigana from the kanji", () => {
    expect(alignFurigana("勝つ", "かつ", of)).toEqual([{ text: "勝", reading: "か" }, { text: "つ" }]);
  });

  it("handles gemination across kanji", () => {
    expect(alignFurigana("学校", "がっこう", of)).toEqual([
      { text: "学", reading: "がっ" },
      { text: "校", reading: "こう" },
    ]);
  });

  it("handles rendaku and the repeat mark", () => {
    expect(alignFurigana("人々", "ひとびと", of)).toEqual([
      { text: "人", reading: "ひと" },
      { text: "々", reading: "びと" },
    ]);
  });

  it("accepts katakana readings", () => {
    expect(alignFurigana("本日", "ホンジツ", of)).toEqual([
      { text: "本", reading: "ほん" },
      { text: "日", reading: "じつ" },
    ]);
  });

  it("returns null for whole-word readings", () => {
    expect(alignFurigana("今日", "きょう", of)).toBeNull();
  });
});
