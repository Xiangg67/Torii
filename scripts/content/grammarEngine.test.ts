import { beforeAll, describe, expect, it } from "vitest";
import { acceptedFor, aux, choicesFor, END, exampleFrom, findMatches, loadTokenizer, parseAnswer, particle, sentenceFinder, segmentsOf, tokenSegments, withReadings, word, type Tokenize } from "./grammarEngine";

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

describe("other accepted answers", () => {
  it("reads kanji from the brackets, and insists on them", () => {
    expect(parseAnswer("契機[けいき]に")).toEqual({ written: "契機に", kana: "けいきに" });
    expect(parseAnswer("に関[かん]して")).toEqual({ written: "に関して", kana: "にかんして" });
    expect(parseAnswer("ほかない")).toEqual({ written: "ほかない", kana: "ほかない" });
    expect(() => parseAnswer("契機に")).toThrow("needs a reading");
  });

  it("goes by the answer, unless the sentence has its own list", () => {
    const point = { accept: { しかない: ["ほかない"], 7: ["ほかはない"], 8: [] } };
    const written = (id: number, answer: string) => acceptedFor(point, id, answer).map((a) => a.written);
    expect(written(1, "しかない")).toEqual(["ほかない"]);
    expect(written(1, "しかなかった")).toEqual([]);
    expect(written(7, "しかない")).toEqual(["ほかはない"]);
    expect(written(8, "しかない")).toEqual([]);
    expect(acceptedFor({}, 1, "しかない")).toEqual([]);
  });

  it("publishes them with the sentence, and nothing when there are none", () => {
    const toks = tokenize("待つしかない。");
    const start = toks.findIndex((t) => t.s === "しか");
    const candidate = { id: 1, text: "待つしかない。", author: "a", native: true, toks, en: { id: 2, text: "", author: "b" } };
    expect(exampleFrom(candidate, start, 2, [], { accept: { しかない: ["ほかない"] } }).accept).toEqual([{ written: "ほかない", kana: "ほかない" }]);
    expect(exampleFrom(candidate, start, 2, [])).not.toHaveProperty("accept");
  });
});

describe("finding sentences", () => {
  it("offers only sentences holding a word that suits the first blank", () => {
    const candidate = (id: number, text: string) => ({ id, text, author: "a", native: true, toks: tokenize(text), en: { id, text: "", author: "b" } });
    const find = sentenceFinder([candidate(1, "花は赤いです。"), candidate(2, "はなが好きです。"), candidate(3, "今日は雨は降らない。")]);
    const ids = (match: Parameters<typeof find>[0]["match"]) => find({ match, choices: [] }).map((c) => c.id).sort();
    expect(ids({ blank: [particle("は", "係助詞")] })).toEqual([1, 3]);
    expect(ids([{ blank: [particle("は", "係助詞")] }, { blank: [particle("が")] }])).toEqual([1, 2, 3]);
  });
});

describe("furigana", () => {
  it("reads 何 as なん before t, d and n sounds, but not before に", () => {
    const read = (text: string) => segmentsOf(withReadings(tokenize(text)))[0].reading;
    expect(["何でもない。", "何と言う？", "何の本？"].map(read)).toEqual(["なん", "なん", "なん"]);
    expect(["何が好き？", "何になる？", "何もない。"].map(read)).toEqual(["なに", "なに", "なに"]);
  });

  it("reads hours, minutes and 他 as they sound", () => {
    const read = (text: string) => withReadings(tokenize(text)).map((t) => t.reading || t.s).join("");
    expect(read("九時です")).toBe("くじです");
    expect(read("四時です")).toBe("よじです");
    expect(read("10分です")).toBe("10ぷんです");
    expect(read("5分です")).toBe("5ふんです");
    expect(read("他の本")).toBe("ほかのほん");
  });

  it("reads counters and words that depend on their neighbours", () => {
    const read = (text: string) => withReadings(tokenize(text)).map((t) => t.reading || t.s).join("");
    expect(read("一人で行く")).toBe("ひとりでいく");
    expect(read("五月一日")).toBe("ごがつついたち");
    expect(read("二十日に")).toBe("はつかに");
    expect(read("長い間")).toBe("ながいあいだ");
    expect(read("間がない")).toBe("まがない");
    expect(read("金がない")).toBe("かねがない");
    expect(read("金の指輪")).toBe("きんのゆびわ");
  });

  it("takes a hand-written reading for one sentence", () => {
    const toks = withReadings(tokenize("好奇心を抱いて"), { 抱い: "いだい" });
    expect(segmentsOf(toks).at(-2)).toEqual({ text: "抱", reading: "いだ" });
  });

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
