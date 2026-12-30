/**
 * One Tatoeba Example Sentence for each word and kanji. A sentence that suits
 * the JLPT Level comes first, then the easiest one there is. Which meaning a
 * sentence uses is judged by its translation, so every pick is also read by a
 * person, who can choose or block sentences in content/overrides/example-sentences.json.
 */
import { grammarSources } from "../../content/grammar";
import { alignFurigana, readingVariants } from "../../src/content/furigana";
import { isKanji } from "../../src/content/japanese";
import { jlptLevels, type JlptLevel, type KanjiEntry, type VocabWord, type WordExample, type WordExamples } from "../../src/content/types";
import { usesGloss } from "./englishMatch";
import type { KanjiByLevel } from "./grammar";
import { segmentsOf, unknownKanji, unsuitable, withReadings, type Candidate, type Tok } from "./grammarEngine";
import { levelLimits, suitsLevel } from "./grammarLevels";
import { wordFinder, type UsedWord } from "./wordUse";

export interface ExampleOverride {
  /** The word or kanji and why, for whoever reads the file. */
  note?: string;
  /** The Tatoeba sentence to show, or "none" to show nothing. */
  use?: number | "none";
  /** The word as the chosen sentence writes it, when the build can't find it by itself. */
  word?: string;
  /** Tatoeba sentences never to use here. */
  skip?: number[];
}

export interface ExampleOverrides {
  /** By JMdict ID. */
  vocab: Record<string, ExampleOverride>;
  kanji: Record<string, ExampleOverride>;
  /** Sentences never to use for anything: a wrong translation, or a mistake in the Japanese. */
  skip: number[];
  /** Corrects furigana in one sentence, by word as kuromoji splits it: { "143522": { "行っ": "おこなっ" } }. */
  readings: Record<string, Record<string, string>>;
}

/** A sentence and where the word stands in it. */
interface Spot {
  c: Candidate;
  start: number;
  length: number;
  /** The vocab words it could be; empty for a kanji in some other word. */
  words: VocabWord[];
}

export interface Pick {
  example: WordExample;
  native: boolean;
  /** Within the JLPT Level's length and kanji limits. */
  inLevel: boolean;
  chosen: boolean;
}

type FinderWord = UsedWord & { vocab: VocabWord };

const glossesOf = (w: VocabWord, sense: number) => w.senses[sense]?.glosses.en ?? [];

export interface ExampleBuilder {
  vocab: (word: VocabWord) => Pick | null;
  kanji: (kanji: KanjiEntry) => Pick | null;
}

export function exampleBuilder({
  vocab,
  commonWords,
  candidates,
  kanjiByLevel,
  readingsOf,
  overrides,
  levels,
}: {
  vocab: VocabWord[];
  commonWords: { word: string; reading: string }[];
  candidates: Candidate[];
  kanjiByLevel: KanjiByLevel;
  readingsOf: (kanji: string) => string[];
  overrides: ExampleOverrides;
  /** The JLPT Levels to pick for. */
  levels: readonly JlptLevel[];
}): ExampleBuilder {
  const find = wordFinder<FinderWord>(vocab.map((w) => ({ ...w, id: w.jmdictId, vocab: w })));
  const wantedWords = new Set(vocab.filter((w) => levels.includes(w.level)).map((w) => w.jmdictId));
  const wantedKanji = new Set(levels.flatMap((l) => [...kanjiByLevel[l]]));
  const common = new Set(commonWords.map((w) => w.word));
  const skipped = new Set(overrides.skip);
  const byId = new Map(candidates.map((c) => [c.id, c]));

  // Furigana corrected for the grammar sentences is right here too.
  const readings = new Map<number, Record<string, string>>();
  for (const g of Object.values(grammarSources).flat()) for (const [id, fix] of Object.entries(g.readings ?? {})) readings.set(Number(id), { ...readings.get(Number(id)), ...fix });
  for (const [id, fix] of Object.entries(overrides.readings)) readings.set(Number(id), { ...readings.get(Number(id)), ...fix });
  const read = new Map<Candidate, Tok[]>();
  const toksOf = (c: Candidate) => {
    let toks = read.get(c);
    if (!toks) read.set(c, (toks = withReadings(c.toks, readings.get(c.id))));
    return toks;
  };

  const wordSpots = new Map<number, Spot[]>();
  const kanjiSpots = new Map<string, Spot[]>();
  const push = <K>(map: Map<K, Spot[]>, key: K, spot: Spot) => {
    const list = map.get(key);
    if (list) list.push(spot);
    else map.set(key, [spot]);
  };
  for (const c of candidates) {
    if (skipped.has(c.id) || unsuitable.test(c.en.text)) continue;
    const covered = new Set<number>();
    const spots: Spot[] = find(c.toks).map(({ start, length, words }) => {
      for (let i = start; i < start + length; i++) covered.add(i);
      return { c, start, length, words: words.map((w) => w.vocab) };
    });
    c.toks.forEach((t, i) => {
      if (!covered.has(i) && [...t.s].some((ch) => wantedKanji.has(ch))) spots.push({ c, start: i, length: 1, words: [] });
    });
    for (const spot of spots) {
      for (const w of spot.words) if (wantedWords.has(w.jmdictId)) push(wordSpots, w.jmdictId, spot);
      for (const ch of new Set(textOf(spot))) if (wantedKanji.has(ch)) push(kanjiSpots, ch, spot);
    }
  }

  /** How far a sentence is from what suits the JLPT Level (lower is better). `known`: kanji it may use freely. */
  function difficulty(c: Candidate, level: JlptLevel, known: ReadonlySet<string>): { score: number; inLevel: boolean } {
    const limits = levelLimits[level];
    const length = [...c.text].length;
    const inLevel = suitsLevel(c.text, limits, known);
    const score =
      (c.native ? 0 : 10) +
      Math.abs(length - limits.idealLength) * 0.5 +
      unknownKanji(c.text, known) * 6 +
      (c.en.text.length > limits.longEnglish ? 5 : 0) +
      (/[。！？!?]$/.test(c.text) ? 0 : 4) +
      (inLevel ? 0 : 25);
    return { score, inLevel };
  }

  const readingAt = ({ c, start, length }: Spot) => toksOf(c).slice(start, start + length).map((t) => t.reading).join("");
  const conjugated = ({ c, start, length }: Spot) => c.toks[start + length - 1].s !== c.toks[start + length - 1].base;

  /** Written with the word's kanji but read as another word: 開いて as ひらいて for あく. */
  function misread(spot: Spot, w: VocabWord): boolean {
    const written = textOf(spot);
    if (![...written].some(isKanji)) return false;
    if (!conjugated(spot)) return readingAt(spot) !== w.reading;
    // Only the part before the ending stays the same.
    const [, stem, ending] = /^(.*\p{Script=Han}々?)(\p{Script=Hiragana}+)$/u.exec(w.word) ?? [];
    if (!stem || !written.startsWith(stem) || !w.reading.endsWith(ending)) return false;
    return w.word !== "来る" && !readingAt(spot).startsWith(w.reading.slice(0, -ending.length));
  }

  function wordScore(spot: Spot, w: VocabWord): number {
    const en = spot.c.en.text;
    let score = 0;
    if (!usesGloss(en, glossesOf(w, 0))) score += w.senses.slice(1).some((_, i) => usesGloss(en, glossesOf(w, i + 1))) ? 45 : 30;
    if (spot.words.length > 1) score += 8;
    // Written the way the Learner sees it.
    const written = textOf(spot);
    if (!conjugated(spot) && written !== w.word) score += 15;
    else if ([...written].some(isKanji) !== [...w.word].some(isKanji)) score += 15;
    if (misread(spot, w)) score += 40;
    return score;
  }

  /** The kanji's own share of the reading, e.g. にち of 日曜日. */
  function kanjiReading(spot: Spot, literal: string): string | undefined {
    return alignFurigana(textOf(spot), readingAt(spot), readingsOf)?.find((s) => s.text === literal)?.reading;
  }

  function kanjiScore(spot: Spot, k: KanjiEntry): number {
    const en = spot.c.en.text;
    const [word] = spot.words;
    let score = 0;
    const reading = kanjiReading(spot, k.literal);
    if (!reading || !readingVariants(k.mainReading.kana).includes(reading)) score += 40;
    if (word) {
      // An easy, everyday word shows the kanji best.
      score += Math.max(0, jlptLevels.indexOf(word.level) - jlptLevels.indexOf(k.level)) * 6 + Math.min(6, word.rank / 60);
      if (!usesGloss(en, glossesOf(word, 0))) score += 20;
    } else {
      const tok = spot.c.toks[spot.start];
      score += tok.d1 === "固有名詞" ? 50 : common.has(tok.base) ? 24 : 34;
    }
    if (!usesGloss(en, k.meanings.en ?? [])) score += 8;
    return score;
  }

  function toExample({ c, start, length }: Spot): WordExample {
    const toks = toksOf(c);
    return {
      id: c.id,
      before: segmentsOf(toks.slice(0, start)),
      answer: answerSegments(toks.slice(start, start + length)),
      after: segmentsOf(toks.slice(start + length)),
      en: c.en.text,
      enId: c.en.id,
      author: c.author,
      enAuthor: c.en.author,
    };
  }

  function best(name: string, level: JlptLevel, own: string[], spots: Spot[], override: ExampleOverride | undefined, score: (s: Spot) => number): Pick | null {
    if (override?.use === "none") return null;
    const known = new Set([...levelLimits[level].kanji.flatMap((l) => [...kanjiByLevel[l]]), ...own]);
    if (override?.use) {
      const c = byId.get(override.use);
      if (!c) throw new Error(`Example override for ${name}: Tatoeba has no translated sentence ${override.use}`);
      const spot = override.word ? spotOf(c, override.word) : spots.find((s) => s.c === c);
      if (!spot) throw new Error(`Example override for ${name}: can't find it in "${c.text}". Give the word as the sentence writes it in "word"`);
      return { example: toExample(spot), native: c.native, inLevel: difficulty(c, level, known).inLevel, chosen: true };
    }
    let top: { spot: Spot; score: number; inLevel: boolean } | null = null;
    for (const spot of spots) {
      if (override?.skip?.includes(spot.c.id)) continue;
      const d = difficulty(spot.c, level, known);
      if (top && d.score > top.score) continue; // Everything else only adds to it.
      const total = d.score + score(spot);
      if (!top || total < top.score || (total === top.score && spot.c.id < top.spot.c.id)) top = { spot, score: total, inLevel: d.inLevel };
    }
    return top && { example: toExample(top.spot), native: top.spot.c.native, inLevel: top.inLevel, chosen: false };
  }

  return {
    vocab: (w) =>
      best(`${w.word} (${w.jmdictId})`, w.level, [...w.word].filter(isKanji), wordSpots.get(w.jmdictId) ?? [], overrides.vocab[w.jmdictId], (s) => wordScore(s, w)),
    kanji: (k) => best(k.literal, k.level, [k.literal], kanjiSpots.get(k.literal) ?? [], overrides.kanji[k.literal], (s) => kanjiScore(s, k)),
  };
}

/** The word itself. Digits get no furigana elsewhere, but ６日 is only a word to learn when it says むいか. */
function answerSegments(toks: Tok[]) {
  const text = toks.map((t) => t.s).join("");
  if (!/^[\d０-９]+[^\d０-９]/.test(text) || toks.some((t) => !t.reading)) return segmentsOf(toks);
  return [{ text, reading: toks.map((t) => t.reading).join("") }];
}

const textOf = ({ c, start, length }: Spot) => c.toks.slice(start, start + length).map((t) => t.s).join("");

/** Where a run of whole words spells `written`. */
function spotOf(c: Candidate, written: string): Spot | undefined {
  for (let start = 0; start < c.toks.length; start++) {
    let text = "";
    for (let length = 1; start + length <= c.toks.length && text.length < written.length; length++) {
      text += c.toks[start + length - 1].s;
      if (text === written) return { c, start, length, words: [] };
    }
  }
}

/** Every pick of one JLPT Level, as published, with a line about it for the build report. */
export function levelExamples<T>(items: T[], keyOf: (item: T) => string, pick: (item: T) => Pick | null): { examples: WordExamples; summary: string } {
  const examples: WordExamples = {};
  const missing: string[] = [];
  let inLevel = 0;
  let native = 0;
  let chosen = 0;
  for (const item of items) {
    const p = pick(item);
    if (!p) {
      missing.push(keyOf(item));
      continue;
    }
    examples[keyOf(item)] = p.example;
    inLevel += Number(p.inLevel);
    native += Number(p.native);
    chosen += Number(p.chosen);
  }
  const count = items.length - missing.length;
  return {
    examples,
    summary:
      `${count} of ${items.length} have an Example Sentence: ${inLevel} within the Level's limits, ${native} by native speakers, ${chosen} chosen by hand` +
      (missing.length ? `. None for ${missing.join(", ")}` : ""),
  };
}
