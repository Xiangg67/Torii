import { beforeAll, describe, expect, it } from "vitest";
import { loadTokenizer, type Tokenize } from "./grammarEngine";
import { countWordUse, type UsedWord } from "./wordUse";

let tokenize: Tokenize;
beforeAll(async () => {
  tokenize = await loadTokenizer();
}, 30_000);

const w = (id: number, word: string, reading: string, otherForms: string[] = [], otherReadings: string[] = []): UsedWord => ({
  id,
  word,
  reading,
  otherForms,
  otherReadings,
});
const count = (words: UsedWord[], ...sentences: string[]) => Object.fromEntries(countWordUse(words, sentences.map(tokenize)));

describe("counting word use", () => {
  it("counts conjugated words under their dictionary form", () => {
    expect(count([w(1, "食べる", "たべる"), w(2, "来る", "くる")], "パンを食べました。", "友達が来た。", "何か食べたい。")).toEqual({ 1: 2, 2: 1 });
  });

  it("tells a word from a suffix or another word spelled the same", () => {
    expect(count([w(1, "人", "ひと")], "あの人はアメリカ人です。")).toEqual({ 1: 1 });
    expect(count([w(1, "こんにちは", "こんにちは", ["今日は"]), w(2, "今日", "きょう")], "今日は暑いです。")).toEqual({ 2: 1 });
  });

  it("counts words kuromoji splits, once and whole", () => {
    expect(count([w(1, "一つ", "ひとつ"), w(2, "一", "いち")], "りんごを一つください。")).toEqual({ 1: 1 });
  });

  it("counts dates and ください", () => {
    expect(count([w(1, "五日", "いつか"), w(2, "ください", "ください")], "五日に来てください。")).toEqual({ 1: 1, 2: 1 });
  });

  it("leaves out the いる of 〜ている", () => {
    expect(count([w(1, "いる", "いる")], "本を読んでいる。", "庭に犬がいる。")).toEqual({ 1: 1 });
  });
});
