"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CardId } from "@/content/types";
import { canSpeak, speakJapanese } from "@/lib/speech";
import { dailyNewLeft, isGrammar, isVocab, itemCards, itemsToIntroduce, lessonStatus, type Lesson, type LessonItem } from "@/study/lessons";
import { spreadSiblings } from "@/study/reviewQueue";
import { ThemeScope } from "@/themes/ThemeScope";
import { CardSession } from "./CardSession";
import { GrammarDetails } from "./GrammarDetails";
import { KanjiDetails, VocabDetails } from "./ItemDetails";
import { StudySettings } from "./StudySettings";
import { knownKanjiOf, LoadingProgress, useStudyData } from "./useStudyData";

const button = "rounded-xl px-5 py-3 font-semibold";
const primary = `${button} bg-accent text-on-accent hover:brightness-110`;
const secondary = `${button} border border-line font-medium hover:bg-accent/10`;

/**
 * A Lesson: meet each new word or kanji, then a first Review of each of its
 * Cards. Wrong answers come back until they stick. Afterwards the Cards are in
 * the Review Queue.
 */
export function LessonSession({
  lesson,
  levelHref,
  nextHref,
  kanjiPages: kanjiPageList,
}: {
  lesson: Lesson;
  levelHref: string;
  nextHref: string | null;
  kanjiPages: string[];
}) {
  const { data, error, updateSettings } = useStudyData();
  const [step, setStep] = useState<"intro" | "quiz">("intro");
  const [i, setI] = useState(0);
  const kanjiPages = useMemo(() => new Set(kanjiPageList), [kanjiPageList]);

  // What this visit introduces, decided once progress has loaded.
  const plan = useMemo(() => {
    if (!data) return null;
    const left = dailyNewLeft(data.settings, data.reviewsToday, data.today);
    const items = itemsToIntroduce(lesson, data.states, left);
    const cards = spreadSiblings(items.flatMap((item) => itemCards(item).filter((id) => !data.states.has(id))));
    return { items, cards, itemsById: new Map<CardId, LessonItem>(items.flatMap((item) => itemCards(item).map((id) => [id, item]))) };
  }, [data, lesson]);
  const known = useMemo(() => (data ? knownKanjiOf(data.states) : new Set<string>()), [data]);

  const item = plan?.items[i];
  const autoPlay = data?.settings.autoPlayAudio;
  useEffect(() => {
    if (step === "intro" && item && isVocab(item) && autoPlay) speakJapanese(item.reading);
  }, [step, item, autoPlay]);

  useEffect(() => {
    if (step !== "intro" || !plan?.items.length) return;
    const last = plan.items.length - 1;
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return;
      if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        if (i < last) setI(i + 1);
        else setStep("quiz");
      } else if (e.key === "ArrowLeft" && i > 0) setI(i - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, plan, i]);

  if (!data || !plan) return <LoadingProgress error={error} />;

  const section = lesson.section;
  const noun = { vocab: "word", kanji: "kanji", grammar: "Grammar Point" }[section];

  if (step === "intro" && plan.items.length === 0) {
    const done = lessonStatus(lesson, data.states) === "done";
    return (
      <div className="mx-auto max-w-xl px-4 py-6 sm:px-0">
        {done ? (
          <>
            <p className="text-ink-soft">You&apos;ve learned this Lesson. Its Cards come back in the Review Queue when they&apos;re due.</p>
            <ul className="mt-6 space-y-4">
              {lesson.items.map((it) => (
                <li key={it.id} className="rounded-2xl border border-line bg-paper-raised p-5">
                  <ItemView item={it} known={known} kanjiPages={kanjiPages} examples={1} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="rounded-2xl border border-line bg-paper-raised p-6">
            <h2 className="text-xl font-semibold">You&apos;ve met today&apos;s Daily New Limit</h2>
            <p className="mt-2 text-ink-soft">
              You&apos;ve started {data.settings.dailyNewLimit} new Cards today. New Lessons open again after 4am. Reviews are never limited.
            </p>
            <div className="mt-4">
              <StudySettings settings={data.settings} onChange={updateSettings} />
            </div>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/review" className={primary}>
            Review Queue
          </Link>
          {done && nextHref && (
            <Link href={nextHref} className={secondary}>
              Next Lesson
            </Link>
          )}
          <Link href={levelHref} className={secondary}>
            All Lessons
          </Link>
        </div>
      </div>
    );
  }

  if (step === "quiz") {
    return (
      <CardSession
        data={data}
        cardIds={plan.cards}
        items={plan.itemsById}
        newAllowance={plan.cards.length}
        exitHref={levelHref}
        known={known}
        kanjiPages={kanjiPages}
        renderDone={(summary) => {
          const finished = lessonStatus(lesson, data.states) === "done";
          return (
            <div className="mx-auto max-w-md px-4 py-10 text-center">
              <p lang="ja" className="font-kana text-5xl text-accent">
                おつかれさま
              </p>
              <h2 className="mt-3 text-2xl font-semibold">Lesson {finished ? "complete" : "paused"}</h2>
              <p className="mt-2 text-ink-soft">
                {plan.cards.length} new Cards are now in your Review Queue
                {summary.reviewed > 0 && `, after ${summary.reviewed} answers (${Math.round((summary.correct / summary.reviewed) * 100)}% right)`}.
              </p>
              {!finished && <p className="mt-2 text-sm text-ink-soft">The rest of this Lesson waits for more room in your Daily New Limit.</p>}
              {summary.nextAt && (
                <p className="mt-2 text-sm text-ink-soft">
                  Some Cards are still in their learning steps; they come back at{" "}
                  {summary.nextAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.
                </p>
              )}
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {finished && nextHref && (
                  <Link href={nextHref} className={primary}>
                    Next Lesson
                  </Link>
                )}
                <Link href={levelHref} className={secondary}>
                  All Lessons
                </Link>
              </div>
            </div>
          );
        }}
      />
    );
  }

  const last = plan.items.length - 1;
  const current = plan.items[i];
  return (
    <ThemeScope theme={section} className="mx-auto max-w-xl px-4 pt-2 pb-10 sm:px-0">
      <div className="flex items-center justify-between text-sm text-ink-soft">
        <span>
          New {noun} {i + 1} of {plan.items.length}
        </span>
        <ol className="flex gap-1.5" aria-hidden>
          {plan.items.map((it, n) => (
            <li key={it.id} className={`h-1.5 w-6 rounded-full ${n <= i ? "bg-accent" : "bg-line"}`} />
          ))}
        </ol>
      </div>
      <article className="mt-3 rounded-3xl border border-line bg-paper-raised p-6 shadow-sm sm:p-8">
        <ItemView item={current} known={known} kanjiPages={kanjiPages} examples={3} />
      </article>
      <div className="mt-5 flex gap-2">
        <button type="button" onClick={() => setI(i - 1)} disabled={i === 0} className={`${secondary} disabled:opacity-40`}>
          Back
        </button>
        {isVocab(current) && canSpeak() && (
          <button
            type="button"
            onClick={() => speakJapanese(current.reading)}
            className={`${secondary} text-ink-soft`}
            aria-label="Play the word again"
          >
            ▶
          </button>
        )}
        <button type="button" onClick={() => (i < last ? setI(i + 1) : setStep("quiz"))} className={`flex-1 ${primary}`}>
          {i < last ? "Next" : "Start the quiz"} <span className="text-sm font-normal opacity-80">(Enter)</span>
        </button>
      </div>
    </ThemeScope>
  );
}

function ItemView({
  item,
  known,
  kanjiPages,
  examples,
}: {
  item: LessonItem;
  known: ReadonlySet<string>;
  kanjiPages: ReadonlySet<string>;
  /** Example Sentences to show for a Grammar Point. */
  examples: number;
}) {
  if (isVocab(item)) return <VocabDetails word={item} known={known} kanjiPages={kanjiPages} />;
  if (isGrammar(item)) return <GrammarDetails point={item} known={known} examples={examples} pageLink />;
  return <KanjiDetails kanji={item} known={known} kanjiPages={kanjiPages} pageLink />;
}
