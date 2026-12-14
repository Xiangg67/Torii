"use client";

import { startingPoints, type StartingPoint } from "@/domain/startingPoint";

/** First visit: what the Learner already knows. Only highlights a suggestion; marks no Cards as known. */
export function StartingPointPicker({ onPick, current = null }: { onPick: (p: StartingPoint) => void; current?: StartingPoint | null }) {
  return (
    <fieldset>
      <legend className="text-xl font-semibold">How much Japanese do you know already?</legend>
      <p className="mt-1 text-sm text-ink-soft">
        Torii suggests where to begin. Nothing is marked as known, and every Section stays open.
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {startingPoints.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(p.id)}
            aria-pressed={current === p.id}
            className={`rounded-xl border px-4 py-3 text-left transition-colors hover:border-accent hover:bg-accent/5 ${current === p.id ? "border-accent bg-accent/10" : "border-line bg-paper"}`}
          >
            <span className="block font-semibold">{p.label}</span>
            <span className="block text-sm text-ink-soft">{p.detail}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
