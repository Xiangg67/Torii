/** The Review Queue (GLOSSARY.md): every Vocab, Kanji and Grammar Card due now. */
import { cardSection } from "@/content/cardIds";
import type { CardId } from "@/content/types";
import type { SrsState } from "@/srs/scheduler";
import { startDeckSession, type DeckSession } from "@/srs/deckSession";

export function inReviewQueue(id: CardId): boolean {
  return cardSection(id) !== "kana";
}

export function dueCount(states: ReadonlyMap<CardId, SrsState>, at: Date, before?: Date): number {
  const limit = (before ?? at).getTime();
  let n = 0;
  for (const [id, s] of states) if (inReviewQueue(id) && Date.parse(s.dueAt) <= limit) n++;
  return n;
}

/** Fisher–Yates, with an injectable random source for tests. */
export function shuffle<T>(items: T[], random = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The Review Queue right now: due Vocab, Kanji and Grammar Cards. */
export function dueCards(states: ReadonlyMap<CardId, SrsState>, at: Date): CardId[] {
  const t = at.getTime();
  return [...states].filter(([id, s]) => inReviewQueue(id) && Date.parse(s.dueAt) <= t).map(([id]) => id);
}

/** The word, kanji or Grammar Point a Card belongs to: "vocab:123:meaning" → "vocab:123". */
export function itemOf(id: CardId): string {
  // A Grammar Point has a single Card, with the same ID as the point.
  if (cardSection(id) === "grammar") return id;
  return id.slice(0, id.lastIndexOf(":"));
}

/** Moves Cards so a word's meaning and reading Cards don't come one after the other. */
export function spreadSiblings(ids: CardId[]): CardId[] {
  const out = [...ids];
  for (let i = 1; i < out.length; i++) {
    const prev = itemOf(out[i - 1]);
    if (itemOf(out[i]) !== prev) continue;
    const j = out.findIndex((id, k) => k > i && itemOf(id) !== prev);
    if (j > 0) [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A Review Queue session: due Cards in random order; learning Cards come back when due. */
export function startReviewSession(states: ReadonlyMap<CardId, SrsState>, now: Date, random = Math.random): DeckSession {
  const ids = spreadSiblings(shuffle(dueCards(states, now), random));
  return startDeckSession(ids, states, now, 0, false);
}
