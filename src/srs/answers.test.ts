import { describe, expect, it } from "vitest";
import { checkKanjiReading, checkMeaning, checkReading, editDistance, meaningVariants, normalizeMeaning, normalizeReading } from "./answers";

describe("meanings", () => {
  it("normalises case, articles, 'to' and punctuation", () => {
    expect(normalizeMeaning("To  Meet!")).toBe("meet");
    expect(normalizeMeaning("a well-known fact")).toBe("well known fact");
  });

  it("accepts a gloss with or without its bracketed part", () => {
    expect(meaningVariants("(one's) ride")).toEqual(["one's ride", "ride"].map(normalizeMeaning));
  });

  it("accepts any gloss", () => {
    const glosses = ["to meet", "to encounter", "to see"];
    expect(checkMeaning("encounter", glosses)).toEqual({ result: "correct", exact: true, matched: "to encounter" });
    expect(checkMeaning("to see", glosses).result).toBe("correct");
  });

  it("forgives small typos, more for longer words", () => {
    expect(checkMeaning("encouter", ["to encounter"])).toEqual({ result: "correct", exact: false, matched: "to encounter" });
    expect(checkMeaning("autum", ["autumn", "fall"]).result).toBe("correct");
    expect(checkMeaning("dig", ["dog"]).result).toBe("wrong"); // short words must be exact
    expect(checkMeaning("winter", ["autumn", "fall"]).result).toBe("wrong");
    expect(checkMeaning("", ["autumn"]).result).toBe("wrong");
  });

  it("doesn't take another real word for a typo", () => {
    const words = new Set(["father", "mother", "monday", "sunday", "three", "tree", "flower", "flowers", "color", "colour", "every", "day", "everyday"]);
    expect(checkMeaning("mother", ["father"], words).result).toBe("wrong");
    expect(checkMeaning("Sunday", ["Monday"], words).result).toBe("wrong");
    expect(checkMeaning("tree", ["three"], words).result).toBe("wrong");
    expect(checkMeaning("9th day", ["5th day"], words).result).toBe("wrong");
    expect(checkMeaning("put on", ["to put in"], words).result).toBe("wrong");
    // Slips, plurals, spelling variants and spacing still pass.
    expect(checkMeaning("fahter", ["father"], words).result).toBe("correct");
    expect(checkMeaning("flowers", ["flower"], words).result).toBe("correct");
    expect(checkMeaning("colour", ["color"], words).result).toBe("correct");
    expect(checkMeaning("everyday", ["every day"], words).result).toBe("correct");
  });

  it("measures edit distance, counting swapped letters once", () => {
    expect(editDistance("kitten", "sitting")).toBe(3);
    expect(editDistance("freind", "friend")).toBe(1);
  });
});

describe("readings", () => {
  it("converts romaji and katakana to hiragana", () => {
    expect(normalizeReading("aki")).toBe("あき");
    expect(normalizeReading("hon")).toBe("ほん");
    expect(normalizeReading("アキ")).toBe("あき");
  });

  it("must be exact", () => {
    expect(checkReading("あき", ["あき"])).toBe(true);
    expect(checkReading("あぎ", ["あき"])).toBe(false);
    expect(checkReading("ほお", ["ほほ", "ほお"])).toBe(true);
  });
});

describe("kanji readings", () => {
  const sun = { on: ["ニチ", "ジツ"], kun: ["ひ", "-び", "-か"], mainReading: { kana: "にち", kind: "on" as const } };
  const win = { on: ["ショウ"], kun: ["か.つ", "まさ.る"], mainReading: { kana: "しょう", kind: "on" as const } };

  it("accepts the main reading", () => {
    expect(checkKanjiReading("nichi", sun)).toEqual({ result: "correct" });
  });

  it("asks again for a reading of the wrong kind", () => {
    expect(checkKanjiReading("ひ", sun)).toEqual({ result: "other-reading", kind: "kun", sameKind: false });
    expect(checkKanjiReading("かつ", win)).toEqual({ result: "other-reading", kind: "kun", sameKind: false });
  });

  it("asks again for another reading of the same kind", () => {
    expect(checkKanjiReading("じつ", sun)).toEqual({ result: "other-reading", kind: "on", sameKind: true });
  });

  it("marks anything else wrong", () => {
    expect(checkKanjiReading("つき", sun)).toEqual({ result: "wrong" });
  });
});
