"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchCardIndex, fetchEnglishWords } from "@/content/client";
import type { CardId, CardIndex } from "@/content/types";
import type { IndexedDbProgressStore } from "@/progress/indexedDbStore";
import type { ReviewRecord, Settings } from "@/progress/types";
import { useGuestStore } from "@/progress/useGuestStore";
import type { SrsState } from "@/srs/scheduler";
import { stageOf } from "@/srs/stage";
import { studyDayOf, type StudyDay } from "@/srs/studyDay";

export interface StudyData {
  store: IndexedDbProgressStore;
  settings: Settings;
  /** Every Card's saved state. Sessions update this map as they go. */
  states: Map<CardId, SrsState>;
  reviewsToday: ReviewRecord[];
  index: CardIndex;
  /** Real English words, for telling a typo from another word. */
  englishWords: ReadonlySet<string>;
  today: StudyDay;
}

/** The Learner's progress and the card index, once both have loaded. */
export function useStudyData() {
  const store = useGuestStore();
  const [data, setData] = useState<StudyData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!store) return;
    let live = true;
    (async () => {
      const today = studyDayOf(new Date());
      const [settings, states, reviewsToday, index, englishWords] = await Promise.all([
        store.getSettings(),
        store.getCardStates(),
        store.getReviews({ since: today }),
        fetchCardIndex(),
        fetchEnglishWords(),
      ]);
      if (live) setData({ store, settings, states, reviewsToday, index, englishWords, today });
    })().catch((e: unknown) => live && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      live = false;
    };
  }, [store]);

  const updateSettings = useCallback(
    async (patch: Partial<Settings>) => {
      if (!store) return;
      const settings = await store.updateSettings(patch);
      setData((d) => d && { ...d, settings });
    },
    [store],
  );

  return { data, error, updateSettings };
}

/** Kanji whose reading Card is at least Familiar: furigana is dropped over these. */
export function knownKanjiOf(states: ReadonlyMap<CardId, SrsState>): Set<string> {
  const out = new Set<string>();
  for (const [id, s] of states) {
    if (!id.startsWith("kanji:") || !id.endsWith(":reading")) continue;
    const stage = stageOf(s);
    if (stage === "Familiar" || stage === "Mastered") out.add(id.split(":")[1]);
  }
  return out;
}

export function LoadingProgress({ error }: { error?: string | null }) {
  return (
    <p className="py-16 text-center text-ink-soft" role={error ? "alert" : undefined}>
      {error ? `Your progress couldn't be loaded: ${error}` : "Loading your progress…"}
    </p>
  );
}
