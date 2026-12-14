import { beforeAll, describe, expect, it } from "vitest";
import { aux, choicesFor, END, findMatches, loadTokenizer, particle, segmentsOf, tokenSegments, word, type Tokenize } from "./grammarEngine";

let tokenize: Tokenize;
beforeAll(async () => {
  tokenize = await loadTokenizer();
}, 30_000);

describe("matching", () => {
  it("finds the topic particle は but not the は inside a word", () => {
    const toks = tokenize("花は赤いです。");
    expect(findMatches(toks, { blank: [particle("は", "係助詞")] })).toEqual([{ start: 1, length: 1 }]);
    expect(findMatches(tokenize("はなが好きです。"), { blank: [particle("は", "係助詞")] })).toEqual([]);
  });

  it("matches several words and what must follow", () => {
    const toks = tokenize("コーヒーを飲んでいます。");
    const m = { blank: [particle("で", "接続助詞"), word("い"), aux("ます")], after: [END] as const };
    const [hit] = findMatches(toks, { ...m, after: [...m.after] });
    expect(toks.slice(hit.start, hit.start + hit.length).map((t) => t.s).join("")).toBe("でいます");
  });

  it("makes wrong options agree with て or で", () => {
    const toks = tokenize("コーヒーを飲んでください。");
    const answer = toks.filter((t) => t.s === "で" || t.s === "ください");
    expect(choicesFor({ match: { blank: [] }, choices: ["{te}ください", "{te}います"] }, answer)).toEqual(["でいます"]);
  });
});

describe("furigana", () => {
  it("splits kana off a word's kanji", () => {
    const [nonde] = tokenize("飲んで");
    expect(tokenSegments(nonde)).toEqual([{ text: "飲", reading: "の" }, { text: "ん" }]);
    const ocha = tokenize("お茶")[0];
    expect(tokenSegments(ocha)).toEqual([{ text: "お" }, { text: "茶", reading: "ちゃ" }]);
  });

  it("reads 日本 as にほん and merges kana", () => {
    expect(segmentsOf(tokenize("日本へ行きたい"))).toEqual([
      { text: "日本", reading: "にほん" },
      { text: "へ" },
      { text: "行", reading: "い" },
      { text: "きたい" },
    ]);
  });
});
