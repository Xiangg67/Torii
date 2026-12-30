/**
 * Shapes of the static content files in public/content (ADR 0005).
 * Made by scripts/content/build.ts; never edited by hand.
 */

import type { FuriganaSegment } from "./furigana";

export type JlptLevel = "N5" | "N4" | "N3" | "N2" | "N1";
export const jlptLevels: JlptLevel[] = ["N5", "N4", "N3", "N2", "N1"];

/** Language of a meaning. Only English in v1, but kept as data so more can be added. */
export type MeaningLang = "en";

export type CardId = string;

// ---------- Kana ----------

export type KanaDeckId = "hiragana" | "katakana" | "dakuten" | "combinations";

export interface KanaCard {
  /** e.g. "kana:あ" */
  id: CardId;
  kana: string;
  script: "hiragana" | "katakana";
  /** Accepted romaji; the first is the one shown (Hepburn). */
  romaji: string[];
}

export interface KanaDeck {
  id: KanaDeckId;
  name: string;
  nameJa: string;
  description: string;
  /** In study order. */
  cards: KanaCard[];
}

// ---------- Vocab ----------

export interface Sense {
  /** JMdict part-of-speech codes, e.g. "v5u", "n". */
  pos: string[];
  /** JMdict misc codes, e.g. "uk" (usually written in kana). */
  misc: string[];
  glosses: Partial<Record<MeaningLang, string[]>>;
}

export interface VocabWord {
  /** "vocab:<JMdict entry ID>" */
  id: string;
  jmdictId: number;
  level: JlptLevel;
  /** Position within its JLPT Level, by everyday use (0 = most common). */
  rank: number;
  /** The written form shown to the Learner; equal to `reading` for words written (or usually written) in kana. */
  word: string;
  /** The main reading in hiragana/katakana. */
  reading: string;
  /** Other readings accepted for the reading Card. */
  otherReadings: string[];
  /** Other written forms, for display only. */
  otherForms: string[];
  /** The word is usually written in kana. */
  usuallyKana: boolean;
  /**
   * `word` split into kanji with their readings, for furigana. A single segment
   * covering the whole word when its reading can't be split (e.g. 今日). Null for kana-only words.
   */
  furigana: FuriganaSegment[] | null;
  senses: Sense[];
  /** A word shown in kana (furigana null) has only a meaning Card. */
  cards: { meaning: CardId; reading?: CardId };
}

// ---------- Kanji ----------

export type ReadingKind = "on" | "kun";

export interface KanjiEntry {
  /** "kanji:<character>" */
  id: string;
  literal: string;
  level: JlptLevel;
  rank: number;
  strokes: number;
  /** KANJIDIC2 newspaper frequency rank (1 = most frequent), if any. */
  freq: number | null;
  /** Classical (Kangxi) radical number. */
  radical: number;
  /** Visual components (KRADFILE), shown on the kanji's page; not Cards. */
  components: string[];
  meanings: Partial<Record<MeaningLang, string[]>>;
  /** On'yomi in katakana, as in KANJIDIC2. */
  on: string[];
  /** Kun'yomi in hiragana, with "." marking okurigana and "-" marking affixes, as in KANJIDIC2. */
  kun: string[];
  /** The reading tested by the reading Card, in hiragana without okurigana. */
  mainReading: { kana: string; kind: ReadingKind };
  cards: { meaning: CardId; reading: CardId };
}

// ---------- Grammar ----------

/** Words for a blank, as written and in hiragana. */
export interface GrammarAnswer {
  written: string;
  kana: string;
}

/** A Tatoeba sentence (CC BY 2.0 FR) with one Grammar Point blanked out. */
export interface ExampleSentence {
  /** Tatoeba sentence ID of the Japanese sentence. */
  id: number;
  /** The sentence around the blank, with furigana over kanji. */
  before: FuriganaSegment[];
  answer: FuriganaSegment[];
  after: FuriganaSegment[];
  /** The blanked words in hiragana: what a typed answer must match. */
  answerKana: string;
  /** Other words that are just as right in this sentence (ほかない for しかない). Left out when there are none. */
  accept?: GrammarAnswer[];
  /** Wrong options for multiple choice, written like the answer. */
  choices: string[];
  en: string;
  /** Tatoeba sentence ID of the English translation. */
  enId: number;
  /** Tatoeba usernames, for credit. */
  author: string;
  enAuthor: string;
  /** The Japanese sentence's author says they're a native speaker. */
  native: boolean;
}

/** The JLPT Levels whose words and kanji have reviewed Example Sentences. */
export const exampleLevels: readonly JlptLevel[] = ["N5", "N4", "N3", "N2", "N1"];

/** An Example Sentence for a word or kanji: `answer` is the word it shows. */
export type WordExample = Pick<ExampleSentence, "id" | "before" | "answer" | "after" | "en" | "enId" | "author" | "enAuthor">;

/** public/content/examples/<vocab|kanji>/<level>.json, by JMdict ID or kanji. Those without a sentence are left out. */
export type WordExamples = Record<string, WordExample>;

export interface GrammarPoint {
  /** "grammar:<slug>": also its single Card's ID. */
  id: string;
  slug: string;
  level: JlptLevel;
  /** Teaching order within its JLPT Level. */
  rank: number;
  /** e.g. "〜ています" */
  title: string;
  /** One line in English, e.g. "is doing; is in a state". */
  meaning: string;
  /** How it's built, one line per pattern, e.g. "Verb て-form + います". */
  formation: string[];
  /** Original Torii explanation, one paragraph per entry. */
  explanation: string[];
  notes: string[];
  /** Draft until a qualified reviewer has checked it (ADR 0006). */
  status: "draft" | "reviewed";
  examples: ExampleSentence[];
  cards: { grammar: CardId };
}

/** Stroke order from KanjiVG: public/content/strokes/<level>.json maps each kanji to one. */
export interface StrokeOrder {
  /** SVG path data for each stroke, in writing order, in a 109×109 box. */
  paths: string[];
  /** Where to draw each stroke's number. */
  numbers: [number, number][];
}

/** public/content/card-index.json: which file holds each word and kanji. */
export interface CardIndex {
  vocab: Record<JlptLevel, number[]>;
  /** JMdict IDs of words shown in kana, which have only a meaning Card. */
  kanaWords: number[];
  /** Kanji of each JLPT Level, as one string. */
  kanji: Record<JlptLevel, string>;
  /** Grammar Point slugs of each JLPT Level, in teaching order. */
  grammar: Record<JlptLevel, string[]>;
}

// ---------- Manifest ----------

export interface ContentManifest {
  builtAt: string;
  counts: {
    kana: number;
    vocab: Record<JlptLevel, number>;
    kanji: Record<JlptLevel, number>;
    grammar: Record<JlptLevel, number>;
    cards: number;
  };
  /** Short hashes of each source file used, so a rebuild can be traced. */
  sources: Record<string, string>;
}
