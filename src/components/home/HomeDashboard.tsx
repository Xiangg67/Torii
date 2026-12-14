"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { kanaDecks } from "@/content/kana";
import { startingPoints, suggestionFor, type StartingPoint } from "@/domain/startingPoint";
import { hasProgress, progressByLevel, reviewForecast } from "@/home/dashboard";
import { streak, studyDayEnd, studyDayOf } from "@/srs/studyDay";
import { dueCount } from "@/study/reviewQueue";
import { useStudyData } from "../study/useStudyData";
import { LevelProgress } from "./LevelProgress";
import { RecommendedPath } from "./RecommendedPath";
import { ReviewForecast } from "./ReviewForecast";
import { StartingPointPicker } from "./StartingPointPicker";

const kanaIds = kanaDecks.flatMap((d) => d.cards.map((c) => c.id));
const card = "rounded-2xl border border-line bg-paper-raised p-5";
const heading = "text-[11px] font-medium tracking-poster text-ink-soft uppercase";

/** Home: Reviews due, the forecast, the Streak, progress per JLPT Level and the Starting Point. */
export function HomeDashboard() {
  const { data, error, updateSettings } = useStudyData();
  const [studied, setStudied] = useState<string[] | null>(null);
  const [changing, setChanging] = useState(false);
  const store = data?.store;

  useEffect(() => {
    if (store) store.studiedDays().then(setStudied);
  }, [store]);

  const view = useMemo(() => {
    if (!data || !studied) return null;
    const now = new Date();
    const studiedToday = studied.includes(studyDayOf(now));
    return {
      dueNow: dueCount(data.states, now),
      dueToday: dueCount(data.states, now, new Date(studyDayEnd(now).getTime() - 1)),
      forecast: reviewForecast(data.states, now),
      levels: progressByLevel(data.index, kanaIds, data.states),
      streak: streak(studied, now),
      studiedToday,
      started: hasProgress(data.states),
    };
  }, [data, studied]);

  const point = data?.settings.startingPoint ?? null;
  const suggestion = point ? suggestionFor(point) : null;

  const pick = async (p: StartingPoint) => {
    await updateSettings({ startingPoint: p });
    setChanging(false);
  };

  let body: React.ReactNode;
  if (error) {
    body = (
      <p role="alert" className="text-ink-soft">
        Your progress couldn&apos;t be loaded: {error}
      </p>
    );
  } else if (!data || !view) {
    body = <div aria-hidden className="h-40 animate-pulse rounded-2xl bg-paper-raised" />;
  } else if ((!point && !view.started) || changing) {
    body = (
      <div className={card}>
        <StartingPointPicker onPick={pick} current={point} />
        {changing && (
          <button type="button" onClick={() => setChanging(false)} className="mt-4 text-sm text-ink-soft underline">
            Cancel
          </button>
        )}
      </div>
    );
  } else {
    body = (
      <div className="grid gap-4 lg:grid-cols-3">
        <section aria-labelledby="due-now" className={`${card} flex flex-col lg:row-span-2`}>
          <h2 id="due-now" className={heading}>
            Review Queue
          </h2>
          <p className="mt-2 text-6xl font-semibold">{view.dueNow.toLocaleString()}</p>
          <p className="text-ink-soft">{view.dueNow === 1 ? "Review due now" : "Reviews due now"}</p>
          {view.dueNow > 0 ? (
            <Link href="/review" className="mt-5 block rounded-xl bg-accent py-3 text-center font-semibold text-on-accent hover:brightness-110">
              Start Reviews
            </Link>
          ) : (
            suggestion && (
              <Link href={suggestion.href} className="mt-5 block rounded-xl border border-line py-3 text-center font-semibold hover:bg-accent/5">
                Learn something new
              </Link>
            )
          )}
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4">
            <div>
              <dt className="text-sm text-ink-soft">Due today</dt>
              <dd className="text-2xl font-semibold">{view.dueToday.toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-soft">Streak</dt>
              <dd className="text-2xl font-semibold">
                {view.streak} <span className="text-base font-normal text-ink-soft">{view.streak === 1 ? "Study Day" : "Study Days"}</span>
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-ink-soft">
            {view.streak > 0 && !view.studiedToday
              ? "Do a Review or Lesson before 4am to keep your Streak."
              : "A Study Day ends at 4am your time."}
          </p>
          {suggestion && (
            <div className="mt-6 border-t border-line pt-4 lg:mt-auto">
              <p className="text-sm text-ink-soft">Suggested next</p>
              <p className="mt-1 text-sm">{suggestion.text}</p>
              <Link href={suggestion.href} className="mt-2 inline-block text-sm font-semibold text-accent underline-offset-4 hover:underline">
                Go there →
              </Link>
            </div>
          )}
        </section>

        <section aria-labelledby="forecast" className={`${card} lg:col-span-2`}>
          <h2 id="forecast" className={heading}>
            Reviews due this week
          </h2>
          <ReviewForecast days={view.forecast} />
        </section>

        <section aria-labelledby="levels" className={`${card} lg:col-span-2`}>
          <h2 id="levels" className={heading}>
            Progress by JLPT Level
          </h2>
          <LevelProgress rows={view.levels} />
        </section>
      </div>
    );
  }

  return (
    <>
      <section aria-label="Your study" className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
        {body}
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h2 className={heading}>Recommended Path</h2>
        <p className="mt-2 text-ink-soft">
          {suggestion && !changing ? (
            <>
              Your Starting Point: <strong className="text-ink">{startingPoints.find((p) => p.id === point)?.label}</strong>.{" "}
              {suggestion.text}{" "}
              <button type="button" onClick={() => setChanging(true)} className="underline">
                Change
              </button>
            </>
          ) : (
            "A suggested order. Every Section is open, so start wherever suits you."
          )}
        </p>
        <RecommendedPath suggested={changing ? null : (suggestion?.section ?? null)} />
        {view?.started && !point && !changing && (
          <button type="button" onClick={() => setChanging(true)} className="mt-4 text-sm text-ink-soft underline">
            Get a suggestion for where to go next
          </button>
        )}
      </section>
    </>
  );
}
