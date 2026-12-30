/** Checks how Example Sentences for words and kanji are picked, and those published in public/content. */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { parseIdList } from "../../src/content/cardIds";
import { exampleLevels, jlptLevels, type KanjiEntry, type VocabWord, type WordExample, type WordExamples } from "../../src/content/types";
import { usesGloss } from "./englishMatch";
import type { KanjiByLevel } from "./grammar";
import { loadTokenizer, type Candidate, type Tokenize } from "./grammarEngine";
import { root } from "./sources";
import { exampleBuilder, type ExampleOverrides } from "./wordExamples";

const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const textOf = (segments: { text: string }[]) => segments.map((s) => s.text).join("");
const kanaOf = (segments: { text: string; reading?: string }[]) => segments.map((s) => s.reading ?? s.text).join("");

describe("matching a translation to a meaning", () => {
  it("finds a meaning in any form", () => {
    expect(usesGloss("She was sitting there.", ["to sit"])).toBe(true);
    expect(usesGloss("He stopped the car.", ["to stop"])).toBe(true);
    expect(usesGloss("The leaves fall.", ["leaf"])).toBe(true);
  });

  it("doesn't find one that isn't there", () => {
    expect(usesGloss("There is a dog.", ["to need; to want"])).toBe(false);
    expect(usesGloss("I need a car.", ["care"])).toBe(true); // Stemming is rough, which is why every pick is read by a person.
    expect(usesGloss("I need a car.", ["to be; to exist"])).toBe(false);
  });
});

describe("picking a sentence", () => {
  let tokenize: Tokenize;
  beforeAll(async () => {
    tokenize = await loadTokenizer();
  }, 30_000);

  const word = (jmdictId: number, w: string, reading: string, ...glosses: string[]) =>
    ({ jmdictId, word: w, reading, otherForms: [], otherReadings: [], level: "N5", rank: 0, senses: glosses.map((g) => ({ pos: [], glosses: { en: [g] } })) }) as unknown as VocabWord;
  const sentence = (id: number, text: string, en: string, native = true): Candidate => ({
    id,
    text,
    author: "a",
    native,
    toks: tokenize(text),
    en: { id: id + 1000, text: en, author: "b" },
  });
  const levels = (n5: string) => Object.fromEntries(jlptLevels.map((l) => [l, new Set(l === "N5" ? n5 : "")])) as unknown as KanjiByLevel;
  const none: ExampleOverrides = { vocab: {}, kanji: {}, skip: [], readings: {} };
  const builder = (vocab: VocabWord[], candidates: Candidate[], overrides: Partial<ExampleOverrides> = {}, n5 = "人本読日食前") =>
    exampleBuilder({
      vocab,
      commonWords: [],
      candidates,
      kanjiByLevel: levels(n5),
      readingsOf: (k) => ({ 人: ["ひと", "じん", "にん"], 本: ["ほん"], 生: ["せい"] })[k] ?? [],
      overrides: { ...none, ...overrides },
      levels: ["N5"],
    });
  const hon = word(1, "本", "ほん", "book");

  it("keeps the real sentence, its translation and its credit", () => {
    const pick = builder([hon], [sentence(7, "私は本を読みました。", "I read a book.")]).vocab(hon)!;
    expect(textOf(pick.example.before) + textOf(pick.example.answer) + textOf(pick.example.after)).toBe("私は本を読みました。");
    expect(pick.example).toMatchObject({ id: 7, en: "I read a book.", enId: 1007, author: "a", enAuthor: "b", answer: [{ text: "本", reading: "ほん" }] });
  });

  it("prefers a native speaker's sentence, and one within the Level's limits", () => {
    const learner = sentence(1, "この本を読みました。", "I read this book.", false);
    const native = sentence(2, "その本を読みました。", "I read that book.");
    expect(builder([hon], [learner, native]).vocab(hon)!.example.id).toBe(2);
    const hard = sentence(3, "憂鬱な本を読みました。", "I read a gloomy book.");
    const pick = builder([hon], [hard, learner]).vocab(hon)!;
    expect([pick.example.id, pick.inLevel]).toEqual([1, true]);
  });

  it("falls back to the easiest sentence there is", () => {
    const pick = builder([hon], [sentence(3, "憂鬱な本を読みました。", "I read a gloomy book.")]).vocab(hon)!;
    expect([pick.example.id, pick.inLevel]).toEqual([3, false]);
  });

  it("prefers a sentence that uses the first meaning", () => {
    const iru = word(2, "いる", "いる", "to need");
    const candidates = [sentence(1, "ここに犬がいる。", "There is a dog here."), sentence(2, "もっとお金がいる。", "I need more money.")];
    expect(builder([iru], candidates).vocab(iru)!.example.id).toBe(2);
  });

  it("avoids a sentence that reads the word's kanji another way", () => {
    const aku = word(6, "開く", "あく", "to open");
    const other = sentence(1, "本を開いて読む。", "Open a book and read.");
    const right = sentence(2, "ドアが開いています。", "The door is open.", false);
    const read = { 1: { 開い: "ひらい" }, 2: { 開い: "あい" } };
    expect(builder([aku], [other, right], { readings: read }).vocab(aku)!.example.id).toBe(2);
  });

  it("shows nothing when there's no sentence", () => {
    expect(builder([hon], [sentence(1, "人が来た。", "A person came.")]).vocab(hon)).toBeNull();
  });

  it("lets an override choose, skip or block a sentence", () => {
    const candidates = [sentence(1, "この本を読みました。", "I read this book."), sentence(2, "その本を読みました。", "I read that book.")];
    const id = (o: Partial<ExampleOverrides>) => builder([hon], candidates, o).vocab(hon)?.example.id;
    expect(id({})).toBe(1);
    expect(id({ vocab: { 1: { use: 2 } } })).toBe(2);
    expect(id({ vocab: { 1: { skip: [1] } } })).toBe(2);
    expect(id({ skip: [1] })).toBe(2);
    expect(id({ vocab: { 1: { use: "none" } } })).toBeUndefined();
    expect(() => id({ vocab: { 1: { use: 99 } } })).toThrow(/no translated sentence 99/);
    expect(() => id({ vocab: { 1: { use: 2, word: "犬" } } })).toThrow(/can't find it/);
  });

  it("corrects furigana in one sentence only", () => {
    const candidates = [sentence(1, "この本を読みました。", "I read this book.")];
    expect(builder([hon], candidates, { readings: { 1: { 本: "もと" } } }).vocab(hon)!.example.answer).toEqual([{ text: "本", reading: "もと" }]);
    expect(builder([hon], candidates, { readings: { 2: { 本: "もと" } } }).vocab(hon)!.example.answer).toEqual([{ text: "本", reading: "ほん" }]);
  });

  it("lets a sentence's own furigana beat the general correction", () => {
    const bachi = word(7, "罰", "ばち", "divine punishment");
    const candidates = [sentence(1, "罰が当たるよ。", "You'll get divine punishment.")];
    expect(builder([bachi], candidates, { readings: { 1: { 罰: "ばち" } } }).vocab(bachi)!.example.answer).toEqual([{ text: "罰", reading: "ばち" }]);
  });

  it("shows how a word written with a digit is read", () => {
    const muika = word(3, "六日", "むいか", "6th day of the month");
    const pick = builder([muika], [sentence(1, "４月６日です。", "It's April 6th.")], { vocab: { 3: { use: 1, word: "６日" } } }).vocab(muika)!;
    expect(pick.example.answer).toEqual([{ text: "６日", reading: "むいか" }]);
  });

  it("picks a kanji's sentence by its main reading", () => {
    const kanji = { literal: "人", level: "N5", meanings: { en: ["person"] }, mainReading: { kana: "じん", kind: "on" } } as unknown as KanjiEntry;
    const jinsei = word(4, "人生", "じんせい", "life");
    const hito = word(5, "人", "ひと", "person");
    const candidates = [sentence(1, "いい人ですね。", "You're a good person."), sentence(2, "人生はいいです。", "Life is good.")];
    expect(builder([hito, jinsei], candidates).kanji(kanji)!.example.id).toBe(2);
  });
});

const overrides: ExampleOverrides = JSON.parse(read("content/overrides/example-sentences.json"));
const retired = new Set(parseIdList(read("content/retired-card-ids.txt")));
const lock = parseIdList(read("content/card-ids.lock")).filter((id) => !retired.has(id));

/** Rarer words and kanji are often in no Tatoeba sentence at all. */
const coverage = { N5: [0.98, 1], N4: [0.98, 1], N3: [0.98, 1], N2: [0.95, 1], N1: [0.87, 0.87] };

describe.each(exampleLevels)("%s Example Sentences as published", (level) => {
  const file = `${level.toLowerCase()}.json`;
  const words: VocabWord[] = JSON.parse(read(`public/content/vocab/${file}`));
  const kanji: KanjiEntry[] = JSON.parse(read(`public/content/kanji/${file}`));
  const wordExamples: WordExamples = JSON.parse(read(`public/content/examples/vocab/${file}`));
  const kanjiExamples: WordExamples = JSON.parse(read(`public/content/examples/kanji/${file}`));
  const all = [...Object.entries(wordExamples), ...Object.entries(kanjiExamples)];

  it("belong to words and kanji of the Level, and cover nearly all that Tatoeba has", () => {
    const ids = new Set(words.map((w) => String(w.jmdictId)));
    expect(Object.keys(wordExamples).filter((id) => !ids.has(id))).toEqual([]);
    expect(Object.keys(kanjiExamples).filter((k) => !kanji.some((e) => e.literal === k))).toEqual([]);
    expect(Object.keys(wordExamples).length / words.length).toBeGreaterThanOrEqual(coverage[level][0]);
    expect(Object.keys(kanjiExamples).length / kanji.length).toBeGreaterThanOrEqual(coverage[level][1]);
  });

  it("contain their word", () => {
    const problems = words.flatMap((w) => {
      const e = wordExamples[w.jmdictId];
      if (!e) return [];
      // Written or read as the word is, up to the ending that conjugates.
      const shown = [textOf(e.answer), kanaOf(e.answer)];
      const forms = [w.word, w.reading, ...w.otherForms, ...w.otherReadings];
      const shares = forms.some((f) => shown.some((s) => s === f || ((f.length > 1 || /\p{Script=Han}/u.test(f)) && s.includes(f)) || (s.length > 0 && f.length > 1 && s[0] === f[0])));
      return shares ? [] : [`${w.word} (${w.jmdictId}): ${shown[0]}`];
    });
    expect(problems).toEqual([]);
  });

  it("contain their kanji, in the highlighted word", () => {
    expect(Object.entries(kanjiExamples).filter(([k, e]) => !textOf(e.answer).includes(k)).map(([k]) => k)).toEqual([]);
  });

  it("each have a translation and a credit", () => {
    // Some Tatoeba sentences have no owner: the name is then empty, and the credit still links to the sentence.
    const complete = (e: WordExample) => e.id > 0 && e.enId > 0 && e.en.trim() && typeof e.author === "string" && typeof e.enAuthor === "string";
    expect(all.filter(([, e]) => !complete(e)).map(([k]) => k)).toEqual([]);
  });

  it("have furigana over every kanji", () => {
    const bare = all.filter(([, e]) => [...e.before, ...e.answer, ...e.after].some((s) => /\p{Script=Han}/u.test(s.text.replace(/[々〆]/g, "")) && !s.reading));
    expect(bare.map(([k, e]) => `${k} #${e.id}`)).toEqual([]);
  });

  it("follow the overrides", () => {
    for (const [section, items, examples] of [
      ["vocab", words.map((w) => String(w.jmdictId)), wordExamples],
      ["kanji", kanji.map((k) => k.literal), kanjiExamples],
    ] as const)
      for (const [key, o] of Object.entries(overrides[section])) {
        if (!items.includes(key)) continue;
        if (o.use) expect(examples[key]?.id ?? "none", key).toBe(o.use);
        expect(o.note, key).toBeTruthy();
      }
    expect(all.filter(([, e]) => overrides.skip.includes(e.id))).toEqual([]);
  });
});

it("publishes sentences only for the Levels that have been reviewed", () => {
  const published = jlptLevels.filter((l) => existsSync(path.join(root, `public/content/examples/vocab/${l.toLowerCase()}.json`)));
  expect(published).toEqual([...exampleLevels]);
});

it("adds and removes no Cards", () => {
  const cards = jlptLevels.flatMap((l) =>
    (["vocab", "kanji"] as const).flatMap((s) => (JSON.parse(read(`public/content/${s}/${l.toLowerCase()}.json`)) as { cards: Record<string, string | null> }[]).flatMap((e) => Object.values(e.cards).filter(Boolean))),
  );
  expect([...cards].sort()).toEqual(lock.filter((id) => /^(vocab|kanji):/.test(id)).sort());
});
