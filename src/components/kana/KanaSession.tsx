"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KanaCard, KanaDeck } from "@/content/types";
import { canSpeak, speakJapanese } from "@/lib/speech";
import type { ReviewRecord, Settings } from "@/progress/types";
import { useGuestStore } from "@/progress/useGuestStore";
import { checkRomaji } from "@/srs/answers";
import { afterReview, cardsToMeet, nextLearningAt, pickNext, remaining, startDeckSession, type DeckSession } from "@/srs/deckSession";
import { formatInterval } from "@/srs/format";
import { getScheduler, Rating, review, type Grade, type SrsState } from "@/srs/scheduler";
import { studyDayOf } from "@/srs/studyDay";
import { deckProgress } from "./deckProgress";

type Scheduler = Awaited<ReturnType<typeof getScheduler>>;

type Phase =
  | { kind: "loading" }
  /** New kana the Learner meets, one by one, before being asked them. */
  | { kind: "meet"; cards: KanaCard[]; at: number }
  | { kind: "question"; card: KanaCard }
  /** Flip mode: answer shown, waiting for the Learner's rating. */
  | { kind: "revealed"; card: KanaCard; intervals: Record<Grade, string> }
  /** Typed mode: Torii has marked the answer. */
  | { kind: "marked"; card: KanaCard; record: ReviewRecord; previous: SrsState | null }
  | { kind: "done"; nextAt: Date | null; unseen: number };

const MORE_NEW = 5;

const gradeButtons: { grade: Grade; label: string; key: string }[] = [
  { grade: Rating.Again as Grade, label: "Again", key: "1" },
  { grade: Rating.Hard as Grade, label: "Hard", key: "2" },
  { grade: Rating.Good as Grade, label: "Good", key: "3" },
  { grade: Rating.Easy as Grade, label: "Easy", key: "4" },
];

export function KanaSession({ deck }: { deck: KanaDeck }) {
  const store = useGuestStore();
  const scheduler = useRef<Scheduler | null>(null);
  const states = useRef(new Map<string, SrsState>());
  const session = useRef<DeckSession>({ queue: [], learning: [] });
  /** New kana already introduced in this session. */
  const met = useRef(new Set<string>());
  const [settings, setSettings] = useState<Settings | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [input, setInput] = useState("");
  const [stats, setStats] = useState({ reviewed: 0, correct: 0 });
  const [extraNew, setExtraNew] = useState(0);
  const [left, setLeft] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);

  const cardById = useCallback((id: string) => deck.cards.find((c) => c.id === id)!, [deck]);

  const advance = useCallback(() => {
    const now = new Date();
    const next = pickNext(session.current, now);
    setLeft(remaining(session.current));
    setInput("");
    const meet = next ? cardsToMeet(session.current, next, states.current, met.current) : [];
    if (meet.length) return setPhase({ kind: "meet", cards: meet.map(cardById), at: 0 });
    setPhase(
      next
        ? { kind: "question", card: cardById(next) }
        : {
            kind: "done",
            nextAt: nextLearningAt(session.current),
            unseen: deck.cards.filter((c) => !states.current.has(c.id)).length,
          },
    );
  }, [cardById, deck]);

  /** On to the next new kana, or to the questions once they've all been met. */
  const meetNext = useCallback(() => {
    if (phase.kind !== "meet") return;
    if (phase.at < phase.cards.length - 1) return setPhase({ ...phase, at: phase.at + 1 });
    for (const c of phase.cards) met.current.add(c.id);
    advance();
  }, [phase, advance]);

  /** "I know these": straight to the questions for every new kana in this session. */
  function skipMeeting() {
    for (const c of deck.cards) met.current.add(c.id);
    advance();
  }

  const meeting = phase.kind === "meet" ? phase.cards[phase.at] : null;
  const autoPlay = settings?.autoPlayAudio;
  useEffect(() => {
    if (meeting && autoPlay) speakJapanese(meeting.kana);
  }, [meeting, autoPlay]);

  /** Flip mode: show the answer, with how long each rating would put the Card away. */
  const reveal = useCallback(
    (card: KanaCard) => {
      const now = new Date();
      const previous = states.current.get(card.id) ?? null;
      const intervals = Object.fromEntries(
        gradeButtons.map(({ grade }) => [
          grade,
          formatInterval(Date.parse(review(scheduler.current!, previous, grade, now).state.dueAt) - now.getTime()),
        ]),
      ) as Record<Grade, string>;
      setPhase({ kind: "revealed", card, intervals });
      if (settings?.autoPlayAudio) speakJapanese(card.kana);
    },
    [settings],
  );

  // Start (or restart, after "Learn more") the session once progress has loaded.
  useEffect(() => {
    if (!store) return;
    let live = true;
    (async () => {
      const now = new Date();
      const today = studyDayOf(now);
      const [sched, s, saved, reviewsToday] = await Promise.all([
        getScheduler(),
        store.getSettings(),
        store.getCardStates(deck.cards.map((c) => c.id)),
        store.getReviews({ since: today }),
      ]);
      if (!live) return;
      scheduler.current = sched;
      states.current = saved;
      setSettings(s);
      const { newLeftToday } = deckProgress(deck, saved, reviewsToday, today, s, now);
      session.current = startDeckSession(
        deck.cards.map((c) => c.id),
        saved,
        now,
        newLeftToday + extraNew,
      );
      advance();
    })();
    return () => {
      live = false;
    };
  }, [store, deck, extraNew, advance]);

  /** Schedules and saves one Review. */
  const record = useCallback(
    async (card: KanaCard, grade: Grade, extra: Partial<ReviewRecord>, at = new Date(), id = crypto.randomUUID()) => {
      const previous = states.current.get(card.id) ?? null;
      const result = review(scheduler.current!, previous, grade, at);
      const rec: ReviewRecord = {
        id,
        cardId: card.id,
        reviewedAt: at.toISOString(),
        studyDay: studyDayOf(at),
        grade,
        mode: settings?.kanaAnswerMode ?? "typed",
        wasNew: previous === null,
        srs: result.log,
        ...extra,
      };
      await store!.saveReview(rec, result.state);
      states.current.set(card.id, result.state);
      session.current = afterReview(session.current, card.id, result.state);
      return { rec, previous };
    },
    [settings, store],
  );

  const speak = useCallback(
    (card: KanaCard) => {
      if (settings?.autoPlayAudio) speakJapanese(card.kana);
    },
    [settings],
  );

  async function submitTyped(card: KanaCard) {
    if (!input.trim()) return;
    const correct = checkRomaji(input, card.romaji);
    const grade = (correct ? Rating.Good : Rating.Again) as Grade;
    const { rec, previous } = await record(card, grade, { mode: "typed", answer: input, markedCorrect: correct });
    setStats((s) => ({ reviewed: s.reviewed + 1, correct: s.correct + (correct ? 1 : 0) }));
    setPhase({ kind: "marked", card, record: rec, previous });
    speak(card);
  }

  /** "I was right": the Review counts as correct, and the Override is recorded. */
  async function override() {
    if (phase.kind !== "marked" || phase.record.markedCorrect) return;
    // Put the Card back as it was before the wrong mark, then review it again as Good.
    if (phase.previous) states.current.set(phase.card.id, phase.previous);
    else states.current.delete(phase.card.id);
    const { rec } = await record(
      phase.card,
      Rating.Good as Grade,
      { mode: "typed", answer: phase.record.answer, markedCorrect: false, override: true, wasNew: phase.record.wasNew },
      new Date(phase.record.reviewedAt),
      phase.record.id,
    );
    setStats((s) => ({ ...s, correct: s.correct + 1 }));
    setPhase({ ...phase, record: rec });
  }

  async function rate(card: KanaCard, grade: Grade) {
    await record(card, grade, { mode: "flip" });
    setStats((s) => ({ reviewed: s.reviewed + 1, correct: s.correct + (grade === Rating.Again ? 0 : 1) }));
    advance();
  }

  // Keyboard: Enter continues; in flip mode Space/Enter shows the answer and 1–4 rate it.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement) return;
      if (phase.kind === "meet" && e.key === "Enter") {
        // On a focused button or link, Enter does what that control says.
        if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return;
        e.preventDefault();
        meetNext();
      } else if (phase.kind === "marked" && e.key === "Enter") {
        e.preventDefault();
        advance();
      } else if (phase.kind === "question" && settings?.kanaAnswerMode === "flip" && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        reveal(phase.card);
      } else if (phase.kind === "revealed") {
        const b = gradeButtons.find((g) => g.key === e.key);
        if (b) rate(phase.card, b.grade);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (phase.kind === "question") inputRef.current?.focus();
    if (phase.kind === "marked" || phase.kind === "meet") continueRef.current?.focus();
  }, [phase]);

  if (phase.kind === "loading" || !settings) {
    return <p className="py-16 text-center text-ink-soft">Loading your progress…</p>;
  }

  if (phase.kind === "done") {
    const { unseen } = phase;
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <p lang="ja" className="font-kana text-5xl text-accent">
          おつかれさま
        </p>
        <h2 className="mt-3 text-2xl font-semibold">{stats.reviewed ? "Session complete" : "Nothing due right now"}</h2>
        {stats.reviewed > 0 && (
          <p className="mt-2 text-ink-soft">
            {stats.reviewed} Reviews, {Math.round((stats.correct / stats.reviewed) * 100)}% correct.
          </p>
        )}
        {phase.nextAt && (
          <p className="mt-2 text-sm text-ink-soft">
            Kana in their learning steps come back at {phase.nextAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {unseen > 0 && (
            <button
              type="button"
              onClick={() => setExtraNew((n) => n + MORE_NEW)}
              className="rounded-full bg-accent px-5 py-2 font-semibold text-on-accent shadow-sm hover:brightness-110"
            >
              Learn {Math.min(MORE_NEW, unseen)} more
            </button>
          )}
          <Link href="/kana" className="rounded-full border border-line px-5 py-2 font-medium hover:bg-accent/10">
            Back to Decks
          </Link>
        </div>
      </div>
    );
  }

  if (phase.kind === "meet") {
    const { cards, at } = phase;
    const c = cards[at];
    return (
      <div className="mx-auto max-w-lg pt-2 pb-8">
        <div className="flex items-center justify-between text-sm text-ink-soft">
          <span aria-live="polite">
            New kana {at + 1} of {cards.length}
          </span>
          <Link href="/kana" className="hover:text-ink">
            End session
          </Link>
        </div>
        <div className="mt-3 flex flex-col items-center rounded-3xl border border-line bg-paper-raised px-6 py-10 shadow-sm">
          <p lang="ja" className="font-kana text-8xl leading-none sm:text-9xl">
            {c.kana}
          </p>
          <p className="mt-6 text-3xl font-semibold tracking-wide">{c.romaji[0]}</p>
          {canSpeak() && (
            <button
              type="button"
              onClick={() => speakJapanese(c.kana)}
              className="mt-4 rounded-full border border-line px-2.5 py-1 text-sm text-ink-soft hover:text-ink"
              aria-label="Play the sound again"
            >
              ▶ Replay
            </button>
          )}
        </div>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={skipMeeting} className="rounded-xl border border-line px-4 py-3 font-medium text-ink-soft hover:text-ink">
            I know these
          </button>
          <button
            ref={continueRef}
            type="button"
            onClick={meetNext}
            className="flex-1 rounded-xl bg-accent py-3 text-lg font-semibold text-on-accent hover:brightness-110"
          >
            {at < cards.length - 1 ? "Next" : "Start the quiz"} <span className="text-sm font-normal opacity-80">(Enter)</span>
          </button>
        </div>
      </div>
    );
  }

  const card = phase.card;
  const typed = settings.kanaAnswerMode === "typed";
  const showAnswer = phase.kind === "revealed" || phase.kind === "marked";
  const marked = phase.kind === "marked" ? phase.record : null;
  const correct = marked ? marked.markedCorrect || marked.override : null;

  return (
    <div className="mx-auto max-w-lg pt-2 pb-8">
      <div className="flex items-center justify-between text-sm text-ink-soft">
        <span aria-live="polite">{left} left</span>
        <Link href="/kana" className="hover:text-ink">
          End session
        </Link>
      </div>

      <div
        className={`mt-3 flex flex-col items-center rounded-3xl border bg-paper-raised px-6 py-10 shadow-sm transition-colors ${
          correct === true ? "border-good" : correct === false ? "border-bad" : "border-line"
        }`}
      >
        <p lang="ja" className="font-kana text-8xl leading-none sm:text-9xl" aria-label={`Kana: ${card.kana}`}>
          {card.kana}
        </p>

        {showAnswer && (
          <div className="mt-6 flex items-center gap-3">
            <p className="text-3xl font-semibold tracking-wide">{card.romaji[0]}</p>
            {card.romaji.length > 1 && <p className="text-sm text-ink-soft">also {card.romaji.slice(1).join(", ")}</p>}
            {canSpeak() && (
              <button
                type="button"
                onClick={() => speakJapanese(card.kana)}
                className="rounded-full border border-line px-2.5 py-1 text-sm text-ink-soft hover:text-ink"
                aria-label="Play the sound again"
              >
                ▶ Replay
              </button>
            )}
          </div>
        )}

        {marked && (
          <p className={`mt-3 font-medium ${correct ? "text-good" : "text-bad"}`} role="status">
            {marked.override
              ? "Counted as correct (Override recorded)"
              : correct
                ? "Correct"
                : `Not quite: you typed “${marked.answer}”`}
          </p>
        )}
      </div>

      <div className="mt-5">
        {phase.kind === "question" && typed && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitTyped(card);
            }}
            className="flex gap-2"
          >
            <label htmlFor="romaji" className="sr-only">
              Romaji for this kana
            </label>
            <input
              id="romaji"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              placeholder="Type the romaji"
              className="min-w-0 flex-1 rounded-xl border border-line bg-paper-raised px-4 py-3 text-center text-xl focus:border-accent focus:outline-none"
            />
            <button type="submit" className="rounded-xl bg-accent px-5 font-semibold text-on-accent hover:brightness-110">
              Check
            </button>
          </form>
        )}

        {phase.kind === "question" && !typed && (
          <button
            type="button"
            onClick={() => reveal(card)}
            className="w-full rounded-xl bg-accent py-3 text-lg font-semibold text-on-accent hover:brightness-110"
          >
            Show answer <span className="text-sm font-normal opacity-80">(Space)</span>
          </button>
        )}

        {phase.kind === "revealed" && (
          <div className="grid grid-cols-4 gap-2">
            {gradeButtons.map(({ grade, label, key }) => {
              return (
                <button
                  key={grade}
                  type="button"
                  onClick={() => rate(card, grade)}
                  className={`flex flex-col items-center rounded-xl border px-2 py-2.5 font-semibold transition hover:brightness-110 ${
                    grade === Rating.Again ? "border-bad/40 text-bad" : grade === Rating.Good ? "border-accent bg-accent text-on-accent" : "border-line"
                  }`}
                >
                  {label}
                  <span className="text-xs font-normal opacity-80">
                    {phase.intervals[grade]} · {key}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {phase.kind === "marked" && (
          <div className="flex gap-2">
            {!correct && (
              <button
                type="button"
                onClick={override}
                className="rounded-xl border border-line px-4 py-3 font-medium text-ink-soft hover:text-ink"
              >
                I was right
              </button>
            )}
            <button
              ref={continueRef}
              type="button"
              onClick={advance}
              className="flex-1 rounded-xl bg-accent py-3 text-lg font-semibold text-on-accent hover:brightness-110"
            >
              Continue <span className="text-sm font-normal opacity-80">(Enter)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
