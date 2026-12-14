"use client";

import type { CardId } from "@/content/types";
import { stageOf } from "@/srs/stage";
import { useStudyData } from "./useStudyData";

/** The Learner's Stage for each of an item's Cards, e.g. "Meaning: Familiar". */
export function CardStages({ cards }: { cards: { label: string; id: CardId }[] }) {
  const { data } = useStudyData();
  return (
    <p className="flex flex-wrap gap-2 text-sm">
      {cards.map(({ label, id }) => (
        <span key={id} className="rounded-full border border-line px-3 py-1">
          {label}: <span className="font-medium">{data ? stageOf(data.states.get(id)) : "…"}</span>
        </span>
      ))}
    </p>
  );
}
