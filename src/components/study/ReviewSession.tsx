"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { fetchItemsForCards } from "@/content/client";
import { jlptLevels, type CardId } from "@/content/types";
import type { LessonItem } from "@/study/lessons";
import { dueCards, inReviewQueue, shuffle, spreadSiblings } from "@/study/reviewQueue";
import { CardSession } from "./CardSession";
import { knownKanjiOf, LoadingProgress, useStudyData } from "./useStudyData";

const button = "rounded-xl px-5 py-3 font-semibold";

/** The Review Queue: every due Vocab, Kanji and Grammar Card, in random order. */
export function ReviewSession() {
  const { data, error } = useStudyData();
  const [queue, setQueue] = useState<{ ids: CardId[]; items: Map<CardId, LessonItem> } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!data) return;
    let live = true;
    (async () => {
      const due = dueCards(data.states, new Date());
      const items = await fetchItemsForCards(due);
      if (live) setQueue({ ids: spreadSiblings(shuffle(due.filter((id) => items.has(id)))), items });
    })().catch((e: unknown) => live && setLoadError(e instanceof Error ? e.message : String(e)));
    return () => {
      live = false;
    };
  }, [data]);

  const known = useMemo(() => (data ? knownKanjiOf(data.states) : new Set<string>()), [data]);
  const kanjiPages = useMemo(() => new Set(data ? jlptLevels.flatMap((l) => [...data.index.kanji[l]]) : []), [data]);

  if (!data || !queue) return <LoadingProgress error={error ?? loadError} />;

  const done = (reviewed: number, correct: number, nextAt: Date | null) => {
    const upcoming = [...data.states].filter(([id]) => inReviewQueue(id)).map(([, s]) => Date.parse(s.dueAt));
    const next = nextAt ?? (upcoming.length ? new Date(Math.min(...upcoming)) : null);
    return (
      <div className="mx-auto max-w-md px-4 py-10 text-center">
        <p lang="ja" className="font-kana text-5xl text-accent">
          {reviewed ? "おつかれさま" : "ひとやすみ"}
        </p>
        <h2 className="mt-3 text-2xl font-semibold">{reviewed ? "Review Queue clear" : "Nothing to review right now"}</h2>
        {reviewed > 0 && (
          <p className="mt-2 text-ink-soft">
            {reviewed} Reviews, {Math.round((correct / reviewed) * 100)}% right.
          </p>
        )}
        {next && (
          <p className="mt-2 text-sm text-ink-soft">
            Next Review:{" "}
            {next.toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}.
          </p>
        )}
        {!upcoming.length && <p className="mt-2 text-ink-soft">Start a Lesson and its Cards will join the Review Queue.</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/vocab" className={`${button} border border-line font-medium hover:bg-accent/10`}>
            Vocab Lessons
          </Link>
          <Link href="/kanji" className={`${button} border border-line font-medium hover:bg-accent/10`}>
            Kanji Lessons
          </Link>
        </div>
      </div>
    );
  };

  if (!queue.ids.length) return done(0, 0, null);

  return (
    <CardSession
      data={data}
      cardIds={queue.ids}
      items={queue.items}
      newAllowance={0}
      keepOrder
      exitHref="/"
      known={known}
      kanjiPages={kanjiPages}
      renderDone={(s) => done(s.reviewed, s.correct, s.nextAt)}
    />
  );
}
