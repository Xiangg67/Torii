import { describe, expect, it } from "vitest";
import { buildKanaDecks, toKatakana } from "./kana";

describe("kana Decks", () => {
  const decks = buildKanaDecks();
  const cards = decks.flatMap((d) => d.cards);

  it("has the four Decks with the expected sizes", () => {
    expect(decks.map((d) => [d.id, d.cards.length])).toEqual([
      ["hiragana", 46],
      ["katakana", 46],
      ["dakuten", 51],
      ["combinations", 66],
    ]);
  });

  it("gives every Card a unique ID", () => {
    expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
  });

  it("gives every Card at least one lowercase romaji", () => {
    for (const c of cards) {
      expect(c.romaji.length).toBeGreaterThan(0);
      for (const r of c.romaji) expect(r).toMatch(/^[a-z]+$/);
    }
  });

  it("converts hiragana to katakana", () => {
    expect(toKatakana("しゃ")).toBe("シャ");
    expect(toKatakana("を")).toBe("ヲ");
    expect(toKatakana("ん")).toBe("ン");
  });
});
