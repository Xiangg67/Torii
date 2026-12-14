"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { JlptLevel } from "@/content/types";
import { stageOf } from "@/srs/stage";
import { studyDayEnd } from "@/srs/studyDay";
import { indexItems, lessonHref, levelHref, nextLessonInSection } from "@/study/lessonIndex";
import { dailyNewLeft, itemCards, lessonStatus, type LessonSection } from "@/study/lessons";
import { dueCount } from "@/study/reviewQueue";
import { StudySettings } from "./StudySettings";
import { useStudyData } from "./useStudyData";

export interface LevelSummary {
  level: JlptLevel;
  items: number;
  lessons: number;
}

/** A Section's landing page below the poster: next Lesson, Review Queue, and progress per JLPT Level. */
export function SectionOverview({ section, levels }: { section: LessonSection; levels: LevelSummary[] }) {
  const { data, updateSettings } = useStudyData();
  const noun = { vocab: "words", kanji: "kanji", grammar: "Grammar Points" }[section];

  const view = useMemo(() => {
    if (!data) return null;
    const now = new Date();
    const next = nextLessonInSection(data.index, section, data.states);
    const perLevel = Object.fromEntries(
      levels.map(({ level }) => {
        const cards = indexItems(data.index, section, level).flatMap(itemCards);
        const stages = cards.map((id) => stageOf(data.states.get(id)));
        return [
          level,
          {
            total: cards.length,
            seen: stages.filter((s) => s !== "New").length,
            known: stages.filter((s) => s === "Familiar" || s === "Mastered").length,
          },
        ];
      }),
    );
    const due = dueCount(data.states, now);
    return {
      next,
      nextStarted: next ? lessonStatus(next, data.states) === "started" : false,
      perLevel,
      due,
      laterToday: dueCount(data.states, now, studyDayEnd(now)) - due,
      left: dailyNewLeft(data.settings, data.reviewsToday, data.today),
    };
  }, [data, levels, section]);

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_18rem]">
      <div>
        <section aria-labelledby="next-lesson" className="rounded-2xl border border-line bg-paper-raised p-6">
          <h2 id="next-lesson" className="text-[11px] font-medium tracking-poster text-ink-soft uppercase">
            Your next Lesson
          </h2>
          {!view ? (
            <p className="mt-3 text-ink-soft">Loading your progress…</p>
          ) : view.next ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-2xl font-semibold">
                  {view.next.level} · Lesson {view.next.number}
                </p>
                <p className="text-sm text-ink-soft">
                  {view.nextStarted ? "Started: pick up where you left off" : `${view.next.items.length} new ${noun}`}
                  {view.left === 0 && " · today's Daily New Limit is used up"}
                </p>
              </div>
              <Link href={lessonHref(view.next)} className="rounded-xl bg-accent px-5 py-3 font-semibold text-on-accent hover:brightness-110">
                {view.nextStarted ? "Continue" : "Start Lesson"}
              </Link>
            </div>
          ) : (
            <p className="mt-3">You&apos;ve started every Lesson in this Section. すごい！</p>
          )}
        </section>

        <section aria-labelledby="levels" className="mt-8">
          <h2 id="levels" className="text-[11px] font-medium tracking-poster text-ink-soft uppercase">
            By JLPT Level
          </h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-paper-raised">
            {levels.map(({ level, items, lessons }) => {
              const p = view?.perLevel[level];
              return (
                <li key={level}>
                  <Link href={levelHref(section, level)} className="flex items-center gap-4 px-5 py-4 hover:bg-accent/5">
                    <span className="w-10 text-lg font-semibold text-accent">{level}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm">
                        {items.toLocaleString()} {noun} · {lessons} Lessons
                      </span>
                      <span
                        className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line"
                        role="img"
                        aria-label={p ? `${p.seen} of ${p.total} Cards started, ${p.known} Familiar or better` : "Progress loading"}
                      >
                        {p && (
                          <span className="relative block h-full bg-accent/35" style={{ width: `${(p.seen / p.total) * 100}%` }}>
                            <span className="absolute inset-y-0 left-0 bg-accent" style={{ width: p.seen ? `${(p.known / p.seen) * 100}%` : 0 }} />
                          </span>
                        )}
                      </span>
                    </span>
                    <span aria-hidden className="text-ink-soft">
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-ink-soft">Light bar: Cards started. Dark bar: Cards you&apos;re expected to remember for a week or more.</p>
        </section>
      </div>

      <aside className="space-y-4">
        <section aria-labelledby="review-queue" className="rounded-2xl border border-line bg-paper-raised p-5">
          <h2 id="review-queue" className="text-[11px] font-medium tracking-poster text-ink-soft uppercase">
            Review Queue
          </h2>
          <p className="mt-2 text-4xl font-semibold">{view ? view.due : "–"}</p>
          <p className="text-sm text-ink-soft">
            due now{view && view.laterToday > 0 && `, ${view.laterToday} more later today`}
          </p>
          {view && view.due > 0 ? (
            <Link href="/review" className="mt-4 block rounded-xl bg-accent py-2.5 text-center font-semibold text-on-accent hover:brightness-110">
              Start Reviews
            </Link>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">Vocab, Kanji and Grammar Cards come here when they&apos;re due.</p>
          )}
        </section>
        <section aria-labelledby="new-limit" className="rounded-2xl border border-line bg-paper-raised p-5">
          <h2 id="new-limit" className="text-[11px] font-medium tracking-poster text-ink-soft uppercase">
            Daily New Limit
          </h2>
          <p className="mt-2 text-sm">
            {data && view ? (
              <>
                <span className="text-2xl font-semibold">{view.left}</span> of {data.settings.dailyNewLimit} new Cards left today
              </>
            ) : (
              "–"
            )}
          </p>
          {data && (
            <div className="mt-3">
              <StudySettings settings={data.settings} onChange={updateSettings} />
            </div>
          )}
        </section>
      </aside>
    </div>
  );
}
