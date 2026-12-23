import { describe, expect, it } from "vitest";
import { jlptLevels } from "../../src/content/types";
import { pickExamples, word, type Candidate, type PointSource, type Tok } from "./grammarEngine";
import { levelLimits, MAX_LENGTH, suitsLevel } from "./grammarLevels";

const known = new Set("私本読");

describe("which sentences suit a JLPT Level", () => {
  it("allows longer sentences at each harder Level", () => {
    const lengths = jlptLevels.map((l) => levelLimits[l].maxLength);
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b));
    expect(MAX_LENGTH).toBe(levelLimits.N1.maxLength);
    const long = "あ".repeat(30);
    expect(suitsLevel(long, levelLimits.N4, known)).toBe(false);
    expect(suitsLevel(long, levelLimits.N3, known)).toBe(true);
  });

  it("keeps N5 to kanji already taught, and lets harder Levels stretch a little", () => {
    expect(suitsLevel("私は本を読む。", levelLimits.N5, known)).toBe(true);
    expect(suitsLevel("私は難しい本を読む。", levelLimits.N5, known)).toBe(false);
    expect(suitsLevel("私は難しい本を読む。", levelLimits.N4, known)).toBe(true);
    expect(suitsLevel("概念は難解だ。", levelLimits.N3, known)).toBe(false);
  });

  it("allows numerals and quoted speech from N3, but never Latin letters", () => {
    expect(suitsLevel("「本」が3つある。", levelLimits.N4, known)).toBe(false);
    expect(suitsLevel("「本」が3つある。", levelLimits.N3, known)).toBe(true);
    expect(suitsLevel("CDを聞く。", levelLimits.N1, new Set("聞"))).toBe(false);
  });
});

describe("picking Example Sentences", () => {
  const tok = (s: string): Tok => ({ s, pos: "助詞", d1: "", d2: "", base: s, reading: "", form: "" });
  const candidate = (id: number, words: string[], native = false, en = "It is only a book."): Candidate => ({
    id,
    text: words.join(""),
    author: "a",
    native,
    toks: words.map(tok),
    en: { id: id + 1000, text: en, author: "b" },
  });
  const candidates = [
    candidate(1, ["ほん", "だけ", "です"], true),
    candidate(2, ["本", "だけ", "です"]),
    candidate(3, ["これ", "だけ", "だ"], true, "That is all."),
    candidate(4, ["難", "だけ", "です"], true),
    candidate(5, ["だけ", "だけ"], true),
  ];
  const point: PointSource = { match: { blank: [word("だけ")] }, en: /only/, choices: ["も", "まで", "から"] };
  const ids = (p: PointSource, options = {}) => pickExamples(p, candidates, known, options).map((e) => e.id);

  it("puts native speakers' sentences first and leaves out unknown kanji", () => {
    expect(ids(point)).toEqual([1, 2]);
    expect(ids(point, { harderKanji: 1 })).toEqual([1, 4, 2]);
  });

  it("puts hand-picked sentences first, even if their English doesn't match, and never uses skipped ones", () => {
    expect(ids({ ...point, prefer: [3, 2] })).toEqual([3, 2, 1]);
    expect(ids({ ...point, skip: [1] })).toEqual([2]);
    // The pattern must still find one blank.
    expect(ids({ ...point, prefer: [5] })).toEqual([1, 2]);
  });

  it("can choose wrong options by the whole sentence", () => {
    const [first] = pickExamples({ ...point, choices: (_, s) => [s[0].s, "に", "で"] }, candidates, known);
    expect(first.choices).toEqual(["ほん", "に", "で"]);
  });
});
