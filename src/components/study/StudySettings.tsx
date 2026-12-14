"use client";

import type { Settings } from "@/progress/types";

/** Daily New Limit and audio, kept with the Learner's progress. */
export function StudySettings({ settings, onChange }: { settings: Settings; onChange: (patch: Partial<Settings>) => void }) {
  return (
    <details className="group relative">
      <summary className="cursor-pointer list-none rounded-full border border-line px-4 py-1.5 text-sm font-medium text-ink-soft hover:text-ink [&::-webkit-details-marker]:hidden">
        Study settings
      </summary>
      <div className="absolute right-0 z-20 mt-2 w-72 space-y-4 rounded-xl border border-line bg-paper-raised p-4 text-sm shadow-lg">
        <label className="flex items-center justify-between gap-3">
          <span>
            Daily New Limit
            <span className="block text-xs text-ink-soft">New Cards per Study Day from Lessons, across Vocab, Kanji and Grammar.</span>
          </span>
          <input
            type="number"
            min={1}
            max={100}
            value={settings.dailyNewLimit}
            onChange={(e) => onChange({ dailyNewLimit: Math.max(1, Math.min(100, Number(e.target.value) || 1)) })}
            className="w-16 rounded-md border border-line bg-paper px-2 py-1 text-right"
          />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span>Play a word&apos;s audio after each answer</span>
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
