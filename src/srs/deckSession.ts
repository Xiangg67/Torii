/**
 * The order of Cards in a kana Deck session, Anki-style: Cards due now first,
 * then up to the Deck's new-Card allowance for today; a Card in its learning
 * steps comes back when its step is due (up to 20 minutes early once nothing
 * else is left).
 */
import type { CardId } from "@/content/types";
import { State, type SrsState } from "./scheduler";

export const LEARN_AHEAD_MS = 20 * 60 * 1000;

export interface DeckSession {
  /** Due and new Cards not yet shown, in order. */
  queue: CardId[];
  /** Cards in a learning step, coming back at `dueAt` (ms). */
  learning: { id: CardId; dueAt: number }[];
}

export function startDeckSession(
  deckOrder: CardId[],
  states: ReadonlyMap<CardId, SrsState>,
  now: Date,
  newAllowance: number,
  /** Show due Cards most overdue first; false keeps `deckOrder` (the Review Queue shuffles). */
  sortDue = true,
): DeckSession {
  const t = now.getTime();
  const seen = deckOrder.filter((id) => states.has(id));
  const learning = seen
    .filter((id) => isShortTerm(states.get(id)!))
    .map((id) => ({ id, dueAt: Date.parse(states.get(id)!.dueAt) }));
  const due = seen
    .filter((id) => !isShortTerm(states.get(id)!) && Date.parse(states.get(id)!.dueAt) <= t);
  if (sortDue) due.sort((a, b) => Date.parse(states.get(a)!.dueAt) - Date.parse(states.get(b)!.dueAt));
  const fresh = deckOrder.filter((id) => !states.has(id)).slice(0, Math.max(0, newAllowance));
  return { queue: [...due, ...fresh], learning };
}

function isShortTerm(s: SrsState): boolean {
  return s.state === State.Learning || s.state === State.Relearning;
}

/** The next Card to show, or null when the session is finished for now. */
export function pickNext(session: DeckSession, now: Date): CardId | null {
  const t = now.getTime();
  const byDue = [...session.learning].sort((a, b) => a.dueAt - b.dueAt);
  if (byDue[0] && byDue[0].dueAt <= t) return byDue[0].id;
  if (session.queue.length) return session.queue[0];
  if (byDue[0] && byDue[0].dueAt <= t + LEARN_AHEAD_MS) return byDue[0].id;
  return null;
}

/** New kana shown together before they're tested. */
export const MEET_AT_ONCE = 5;

/**
 * The new Cards to introduce before showing `next`: itself and the new ones
 * after it, a few at a time. Empty when the Learner has already met it.
 */
export function cardsToMeet(
  session: DeckSession,
  next: CardId,
  states: ReadonlyMap<CardId, SrsState>,
  met: ReadonlySet<CardId>,
): CardId[] {
  const isNew = (id: CardId) => !states.has(id) && !met.has(id);
  return isNew(next) ? session.queue.filter(isNew).slice(0, MEET_AT_ONCE) : [];
}

/** Takes the reviewed Card out and puts it back into learning if its next step is soon. */
export function afterReview(session: DeckSession, id: CardId, next: SrsState): DeckSession {
  const queue = session.queue.filter((q) => q !== id);
  const learning = session.learning.filter((l) => l.id !== id);
  if (isShortTerm(next)) learning.push({ id, dueAt: Date.parse(next.dueAt) });
  return { queue, learning };
}

/** Cards left to see in this session, counting learning Cards once each. */
export function remaining(session: DeckSession): number {
  return session.queue.length + session.learning.length;
}

/** When the next learning Card becomes available, if the session is waiting on one. */
export function nextLearningAt(session: DeckSession): Date | null {
  if (!session.learning.length) return null;
  return new Date(Math.min(...session.learning.map((l) => l.dueAt)));
}
