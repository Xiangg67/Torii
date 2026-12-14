"use client";

import type { Settings } from "@/progress/types";

/** Answer mode, new kana per day and audio, kept with the Learner's progress. */
export function KanaSettings({ settings, onChange }: { settings: Settings; onChange: (patch: Partial<Settings>) => void }) {
  return (
    <details className="group relative">
      <summary className="cursor-pointer list-none rounded-full border border-line px-4 py-1.5 text-sm font-medium text-ink-soft hover:text-ink [&::-webkit-details-marker]:hidden">
        Kana settings
      </summary>
      <div className="absolute right-0 z-20 mt-2 w-72 space-y-4 rounded-xl border border-line bg-paper-raised p-4 text-sm shadow-lg">
        <fieldset>
          <legend className="font-medium">How you answer</legend>
          {(
            [
              ["typed", "Type the romaji", "Torii marks your answer."],
              ["flip", "Flip the card", "You rate yourself Again, Hard, Good or Easy."],
            ] as const
          ).map(([value, label, hint]) => (
            <label key={value} className="mt-2 flex gap-2">
              <input
                type="radio"
                name="kanaAnswerMode"
                value={value}
                checked={settings.kanaAnswerMode === value}
                onChange={() => onChange({ kanaAnswerMode: value })}
                className="mt-1 accent-[var(--accent)]"
              />
              <span>
                {label}
                <span className="block text-xs text-ink-soft">{hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <label className="flex items-center justify-between gap-3">
          <span>New kana per day, per Deck</span>
          <input
            type="number"
            min={0}
            max={50}
            value={settings.deckNewPerDay}
            onChange={(e) => onChange({ deckNewPerDay: Math.max(0, Math.min(50, Number(e.target.value) || 0)) })}
            className="w-16 rounded-md border border-line bg-paper px-2 py-1 text-right"
          />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span>Play audio after each answer</span>
          <input
            type="checkbox"
            checked={settings.autoPlayAudio}
            onChange={(e) => onChange({ autoPlayAudio: e.target.checked })}
            className="h-4 w-4 accent-[var(--accent)]"
          />
        </label>
      </div>
    </details>
  );
}
