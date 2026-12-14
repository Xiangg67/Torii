/**
 * Card IDs (ADR 0007). A Card ID is permanent: progress in the browser and in
 * Supabase refers to it, so content rebuilds must never change or reuse one.
 *
 *   kana:<kana>                      kana:あ  kana:きゃ
 *   vocab:<JMdict entry ID>:<facet>  vocab:1198180:meaning
 *   kanji:<character>:<facet>        kanji:日:reading
 *   grammar:<slug>                   grammar:te-iru
 */
import type { CardId } from "./types";

export type CardFacet = "meaning" | "reading";

export const kanaCardId = (kana: string): CardId => `kana:${kana}`;
export const vocabCardId = (jmdictId: number, facet: CardFacet): CardId => `vocab:${jmdictId}:${facet}`;
export const kanjiCardId = (literal: string, facet: CardFacet): CardId => `kanji:${literal}:${facet}`;
export const grammarCardId = (slug: string): CardId => `grammar:${slug}`;

export type CardSection = "kana" | "vocab" | "kanji" | "grammar";

export function cardSection(id: CardId): CardSection {
  const section = id.slice(0, id.indexOf(":"));
  if (section === "kana" || section === "vocab" || section === "kanji" || section === "grammar") return section;
  throw new Error(`Not a Card ID: ${id}`);
}

/**
 * Checks a new build against every Card ID published before.
 * Returns the IDs that disappeared without being listed as retired.
 */
export function findMissingCardIds(
  published: Iterable<CardId>,
  built: Iterable<CardId>,
  retired: Iterable<CardId>,
): CardId[] {
  const builtSet = new Set(built);
  const retiredSet = new Set(retired);
  return [...published].filter((id) => !builtSet.has(id) && !retiredSet.has(id)).sort();
}

/** Parses a one-ID-per-line file, ignoring blank lines and # comments. */
export function parseIdList(text: string): CardId[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/#.*/, "").trim())
    .filter(Boolean);
}
