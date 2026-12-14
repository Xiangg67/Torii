import type { KanaDeck } from "@/content/types";
import type { ReviewRecord, Settings } from "@/progress/types";
import type { SrsState } from "@/srs/scheduler";
import { stageOf, type Stage } from "@/srs/stage";
import type { StudyDay } from "@/srs/studyDay";

export interface DeckProgress {
  stages: Record<Stage, number>;
  stageByCard: Map<string, Stage>;
  dueNow: number;
  /** New kana the Deck may still introduce this Study Day. */
  newLeftToday: number;
  unseen: number;
}

export function deckProgress(
  deck: KanaDeck,
  states: ReadonlyMap<string, SrsState>,
  reviewsToday: ReviewRecord[],
  today: StudyDay,
  settings: Settings,
  now: Date,
): DeckProgress {
  const stages: Record<Stage, number> = { New: 0, Learning: 0, Familiar: 0, Mastered: 0 };
  const stageByCard = new Map<string, Stage>();
  let dueNow = 0;
  for (const c of deck.cards) {
    const s = states.get(c.id);
    const stage = stageOf(s);
    stages[stage]++;
    stageByCard.set(c.id, stage);
    if (s && Date.parse(s.dueAt) <= now.getTime()) dueNow++;
  }
  const ids = new Set(deck.cards.map((c) => c.id));
  const introduced = reviewsToday.filter((r) => r.wasNew && r.studyDay === today && ids.has(r.cardId)).length;
  const unseen = deck.cards.filter((c) => !states.has(c.id)).length;
  return {
    stages,
    stageByCard,
    dueNow,
    newLeftToday: Math.min(unseen, Math.max(0, settings.deckNewPerDay - introduced)),
    unseen,
  };
}
