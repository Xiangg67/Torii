/** Which Tatoeba sentences suit a Grammar Point of each JLPT Level. */
import type { JlptLevel } from "../../src/content/types";
import { unknownKanji } from "./grammarEngine";

export interface LevelLimits {
  /** Longer sentences make a Card about reading, not grammar. In characters. */
  maxLength: number;
  idealLength: number;
  /** A longer English translation counts against a sentence. */
  longEnglish: number;
  /** Kanji a Learner at this JLPT Level is likely to know. */
  kanji: JlptLevel[];
  /**
   * How many harder kanji a sentence may still have. They always show their
   * reading, and sentences without them come first.
   */
  harderKanji: number;
  /** Characters that rule a sentence out. */
  forbidden: RegExp;
}

const latinDigitsQuotes = /[A-Za-zＡ-Ｚａ-ｚ0-9０-９「」『』（）()]/;
/** From N3, numerals and quoted speech are normal reading. */
const latin = /[A-Za-zＡ-Ｚａ-ｚ（）()]/;

export const levelLimits: Record<JlptLevel, LevelLimits> = {
  N5: { maxLength: 24, idealLength: 14, longEnglish: 70, kanji: ["N5", "N4"], harderKanji: 0, forbidden: latinDigitsQuotes },
  N4: { maxLength: 28, idealLength: 16, longEnglish: 80, kanji: ["N5", "N4"], harderKanji: 1, forbidden: latinDigitsQuotes },
  N3: { maxLength: 36, idealLength: 20, longEnglish: 100, kanji: ["N5", "N4", "N3"], harderKanji: 2, forbidden: latin },
  N2: { maxLength: 50, idealLength: 24, longEnglish: 120, kanji: ["N5", "N4", "N3", "N2"], harderKanji: 3, forbidden: latin },
  N1: { maxLength: 70, idealLength: 26, longEnglish: 140, kanji: ["N5", "N4", "N3", "N2", "N1"], harderKanji: 3, forbidden: latin },
};

export const MIN_LENGTH = 4;
/** The longest sentence any JLPT Level accepts. */
export const MAX_LENGTH = Math.max(...Object.values(levelLimits).map((l) => l.maxLength));

/** Whether a sentence suits a JLPT Level. `known`: that Level's kanji, plus any a Grammar Point's own title uses. */
export function suitsLevel(text: string, limits: LevelLimits, known: ReadonlySet<string>): boolean {
  const length = [...text].length;
  return (
    length >= MIN_LENGTH && length <= limits.maxLength && !limits.forbidden.test(text) && unknownKanji(text, known) <= limits.harderKanji
  );
}
