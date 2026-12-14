"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { KanaDeck } from "@/content/types";
import { defaultSettings, type Settings } from "@/progress/types";
import { useGuestStore } from "@/progress/useGuestStore";
import { studyDayOf } from "@/srs/studyDay";
import { deckProgress, type DeckProgress } from "./deckProgress";
import { KanaSettings } from "./KanaSettings";
import { StageLegend, stageTileClass } from "./StageTile";

export function DeckList({ decks }: { decks: KanaDeck[] }) {
  const store = useGuestStore();
  const [progress, setProgress] = useState<Map<string, DeckProgress> | null>(null);
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  useEffect(() => {
    if (!store) return;
    let live = true;
    (async () => {
      const now = new Date();
      const today = studyDayOf(now);
      const [states, reviews, s] = await Promise.all([
        store.getCardStates(),
        store.getReviews({ since: today }),
        store.getSettings(),
      ]);
      if (!live) return;
      setSettings(s);
      setProgress(new Map(decks.map((d) => [d.id, deckProgress(d, states, reviews, today, s, now)])));
    })();
    return () => {
      live = false;
    };
  }, [store, decks, settings.deckNewPerDay]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StageLegend />
        <KanaSettings settings={settings} onChange={async (patch) => store && setSettings(await store.updateSettings(patch))} />
      </div>
      <ul className="grid gap-5 md:grid-cols-2">
        {decks.map((deck) => {
          const p = progress?.get(deck.id);
          const toStudy = p ? p.dueNow + p.newLeftToday : 0;
          return (
            <li key={deck.id} className="flex flex-col rounded-2xl border border-line bg-paper-raised p-5 shadow-sm">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-xl font-semibold">
                  {deck.name}{" "}
                  <span lang="ja" className="font-jp text-base font-normal text-ink-soft">
                    {deck.nameJa}
                  </span>
                </h2>
                <span className="text-sm text-ink-soft">{deck.cards.length} kana</span>
              </div>
              <p className="mt-1 text-sm text-ink-soft">{deck.description}</p>

              <div
                lang="ja"
                className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(2.1rem,1fr))] gap-1"
                aria-label={`${deck.name} kana by Stage`}
              >
                {deck.cards.map((c) => {
                  const stage = p?.stageByCard.get(c.id) ?? "New";
                  return (
                    <span
                      key={c.id}
                      title={`${c.kana} · ${c.romaji[0]} · ${stage}`}
                      className={`font-kana flex aspect-square items-center justify-center rounded-md text-base ${stageTileClass[stage]}`}
                    >
                      {c.kana}
                    </span>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <p className="text-sm text-ink-soft" aria-live="polite">
                  {p ? (
                    <>
                      <strong className="text-ink">{p.dueNow}</strong> due ·{" "}
                      <strong className="text-ink">{p.newLeftToday}</strong> new today ·{" "}
                      {p.stages.Mastered} mastered
                    </>
                  ) : (
                    "Loading progress…"
                  )}
                </p>
                <Link
                  href={`/kana/${deck.id}`}
                  className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-on-accent shadow-sm transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {p && toStudy === 0 ? "Practise" : "Study"}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
