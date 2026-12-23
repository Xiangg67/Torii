/**
 * Marking typed answers.
 * - Kana Cards: any listed romaji spelling.
 * - Meanings: any English gloss, with small typos forgiven.
 * - Readings: exact kana. For a kanji, a real reading that isn't the one asked
 *   (e.g. the kun'yomi when the on'yomi is wanted) is neither right nor wrong:
 *   the card shakes and asks again.
 */
import { toHiragana as wkToHiragana } from "wanakana";
import { toHiragana } from "@/content/japanese";
import type { GrammarAnswer, KanjiEntry, ReadingKind } from "@/content/types";

export function normalizeRomaji(input: string): string {
  return input
    .normalize("NFKC") // full-width letters from a Japanese keyboard
    .toLowerCase()
    .replace(/[\s'’\-.]/g, "");
}

export function checkRomaji(input: string, accepted: string[]): boolean {
  const answer = normalizeRomaji(input);
  return answer !== "" && accepted.includes(answer);
}

// ---------- Meanings ----------

/** Lower-case, drop articles, a leading "to", punctuation and extra spaces. */
export function normalizeMeaning(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[“”"'’.,!?;:]/g, "")
    .replace(/[-‐–—/]/g, " ")
    .replace(/^\s*(to|a|an|the)\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** The forms of a gloss we accept: as written, and without anything in brackets. */
export function meaningVariants(gloss: string): string[] {
  const out = new Set<string>();
  out.add(normalizeMeaning(gloss.replace(/[()]/g, "")));
  out.add(normalizeMeaning(gloss.replace(/\([^)]*\)/g, " ")));
  return [...out].filter(Boolean);
}

export function editDistance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = temp;
    }
  }
  return prev[b.length];
}

/** Typos forgiven for an answer of this length. */
export function typoAllowance(length: number): number {
  if (length <= 3) return 0;
  if (length <= 5) return 1;
  if (length <= 9) return 2;
  return 3;
}

export type MeaningResult = { result: "correct"; exact: boolean; matched: string } | { result: "wrong" };

export function checkMeaning(input: string, glosses: string[]): MeaningResult {
  const answer = normalizeMeaning(input);
  if (!answer) return { result: "wrong" };
  let best: { gloss: string; distance: number } | null = null;
  for (const gloss of glosses) {
    for (const variant of meaningVariants(gloss)) {
      const distance = editDistance(answer, variant);
      if (distance === 0) return { result: "correct", exact: true, matched: gloss };
      if (distance <= typoAllowance(variant.length) && (!best || distance < best.distance)) best = { gloss, distance };
    }
  }
  return best ? { result: "correct", exact: false, matched: best.gloss } : { result: "wrong" };
}

// ---------- Readings ----------

/** Turns typed romaji or katakana into hiragana (a final "n" becomes ん). */
export function normalizeReading(input: string): string {
  return toHiragana(wkToHiragana(input.normalize("NFKC").trim().toLowerCase(), { passRomaji: false }));
}

export function checkReading(input: string, accepted: string[]): boolean {
  const answer = normalizeReading(input);
  return answer !== "" && accepted.some((r) => toHiragana(r) === answer);
}

export type KanjiReadingResult =
  | { result: "correct" }
  | { result: "wrong" }
  /** A real reading of this kanji, but not the one asked. */
  | { result: "other-reading"; kind: ReadingKind; sameKind: boolean };

export function checkKanjiReading(input: string, kanji: Pick<KanjiEntry, "on" | "kun" | "mainReading">): KanjiReadingResult {
  const answer = normalizeReading(input);
  if (!answer) return { result: "wrong" };
  if (answer === kanji.mainReading.kana) return { result: "correct" };
  const on = kanji.on.map((r) => toHiragana(r.replace(/-/g, "")));
  const kun = kanji.kun.flatMap((r) => {
    const clean = r.replace(/-/g, "");
    return [clean.split(".")[0], clean.replace(".", "")];
  });
  const kind: ReadingKind | null = on.includes(answer) ? "on" : kun.includes(answer) ? "kun" : null;
  if (!kind) return { result: "wrong" };
  return { result: "other-reading", kind, sameKind: kind === kanji.mainReading.kind };
}

// ---------- Grammar ----------

/**
 * Spelling-blind kana for comparing grammar answers: particles は, へ and を
 * sound like わ, え and お, and Learners type them either way.
 */
function soundOf(kana: string): string {
  return kana.replace(/[\s、。！？!?,.・ー〜~]/g, "").replace(/は/g, "わ").replace(/へ/g, "え").replace(/を/g, "お");
}

function isGrammarAnswer(typed: string, answer: GrammarAnswer): boolean {
  if (typed === answer.written.normalize("NFKC")) return true;
  const kana = normalizeReading(typed);
  return kana !== "" && soundOf(kana) === soundOf(toHiragana(answer.kana));
}

/** `exact`: the words the sentence uses, not another accepted answer. */
export type GrammarResult = { result: "correct"; exact: boolean } | { result: "wrong" };

/**
 * A typed answer for a Grammar Card's blank: romaji or kana for the missing
 * words, or the words as written (with an IME). `accept` lists other words
 * that are just as right in the sentence.
 */
export function checkGrammar(input: string, answer: GrammarAnswer, accept: GrammarAnswer[] = []): GrammarResult {
  const typed = input.normalize("NFKC").replace(/\s/g, "");
  if (!typed) return { result: "wrong" };
  if (isGrammarAnswer(typed, answer)) return { result: "correct", exact: true };
  return accept.some((a) => isGrammarAnswer(typed, a)) ? { result: "correct", exact: false } : { result: "wrong" };
}
