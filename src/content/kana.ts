import decks from "../../public/content/kana.json";
import type { KanaDeck, KanaDeckId } from "./types";

/** The four kana Decks. Small enough to bundle; vocab and kanji are fetched per JLPT Level instead. */
export const kanaDecks = decks as KanaDeck[];

export function kanaDeck(id: string): KanaDeck | undefined {
  return kanaDecks.find((d) => d.id === (id as KanaDeckId));
}
