"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { bind, unbind } from "wanakana";
import type { CardId, ExampleSentence } from "@/content/types";
import { canSpeak, speakJapanese } from "@/lib/speech";
import type { ReviewRecord } from "@/progress/types";
import { checkGrammar, checkKanjiReading, checkMeaning, checkReading } from "@/srs/answers";
import { afterReview, nextLearningAt, pickNext, remaining, startDeckSession, type DeckSession } from "@/srs/deckSession";
import { getScheduler, Rating, review, type Grade, type SrsState } from "@/srs/scheduler";
import { studyDayOf } from "@/srs/studyDay";
import { answerText, choiceOptions, grammarMode, pickExample, type GrammarMode } from "@/study/grammarCard";
import { isGrammar, isVocab, type LessonItem } from "@/study/lessons";
import { ThemeScope } from "@/themes/ThemeScope";
import { Furigana } from "./Furigana";
import { ExampleCredit, ExampleLine, GrammarDetails } from "./GrammarDetails";
import { headlineMeanings, KanjiDetails, mainReadingText, readingKindName, VocabDetails, wordMeanings } from "./ItemDetails";
import { ReportProblem } from "./ReportProblem";
import type { StudyData } from "./useStudyData";

type Scheduler = Awaited<ReturnType<typeof getScheduler>>;
type Facet = "meaning" | "reading" | "grammar";

interface SessionCard {
  id: CardId;
  facet: Facet;
  item: LessonItem;
  /** Grammar Cards: the Example Sentence shown, and how it's answered. */
  grammar?: { example: ExampleSentence; mode: GrammarMode; options: string[] };
}

type Phase =
  | { kind: "loading" }
  /** `retry`: the Learner typed a real reading of the wrong kind; the Card shakes and asks again. */
  | { kind: "question"; card: SessionCard; retry: string | null; attempt: number }
  | { kind: "marked"; card: SessionCard; record: ReviewRecord; previous: SrsState | null; note: string | null }
  | { kind: "done"; nextAt: Date | null };

export interface SessionSummary {
  reviewed: number;
  correct: number;
  /** When a Card still in its learning steps comes back, if any. */
  nextAt: Date | null;
}

/**
 * Reviews of Vocab, Kanji and Grammar Cards, shared by Lessons and the Review
 * Queue. A right answer is rated Good and a wrong one Again; the Learner can
 * Override a wrong mark. Cards in their learning steps come back in the session.
 * Vocab and Kanji answers are typed; Grammar Cards are multiple choice until
 * Familiar, then typed.
 */
export function CardSession({
  data,
  cardIds,
  items,
  newAllowance,
  keepOrder = false,
  exitHref,
  known,
  kanjiPages,
  renderDone,
}: {
  data: StudyData;
  /** In the order to show them; must not change during the session. */
  cardIds: CardId[];
  items: ReadonlyMap<CardId, LessonItem>;
  /** How many unseen Cards this session may introduce. */
  newAllowance: number;
  keepOrder?: boolean;
  exitHref: string;
  known: ReadonlySet<string>;
  kanjiPages: ReadonlySet<string>;
  renderDone: (summary: SessionSummary) => ReactNode;
}) {
  const { store, settings, states } = data;
  const scheduler = useRef<Scheduler | null>(null);
  const session = useRef<DeckSession>({ queue: [], learning: [] });
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [stats, setStats] = useState({ reviewed: 0, correct: 0 });
  const [left, setLeft] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);

  const toCard = useCallback(
    (id: CardId): SessionCard => {
      const item = items.get(id)!;
      if (isGrammar(item)) {
        const state = states.get(id);
        const example = pickExample(item, state);
        return { id, facet: "grammar", item, grammar: { example, mode: grammarMode(state), options: choiceOptions(example) } };
      }
      return { id, facet: id.endsWith(":reading") ? "reading" : "meaning", item };
    },
    [items, states],
  );

  const advance = useCallback(() => {
    const next = pickNext(session.current, new Date());
    setLeft(remaining(session.current));
    setPhase(next ? { kind: "question", card: toCard(next), retry: null, attempt: 0 } : { kind: "done", nextAt: nextLearningAt(session.current) });
  }, [toCard]);

  useEffect(() => {
    let live = true;
    (async () => {
      const sched = await getScheduler();
      if (!live) return;
      scheduler.current = sched;
      session.current = startDeckSession(
        cardIds.filter((id) => items.has(id)),
        states,
        new Date(),
        newAllowance,
        !keepOrder,
      );
      advance();
    })();
    return () => {
      live = false;
    };
  }, [cardIds, items, states, newAllowance, keepOrder, advance]);

  /** Schedules and saves one Review. */
  const record = useCallback(
    async (card: SessionCard, grade: Grade, extra: Partial<ReviewRecord>, at = new Date(), id = crypto.randomUUID()) => {
      const previous = states.get(card.id) ?? null;
      const result = review(scheduler.current!, previous, grade, at);
      const rec: ReviewRecord = {
        id,
        cardId: card.id,
        reviewedAt: at.toISOString(),
        studyDay: studyDayOf(at),
        grade,
        mode: card.grammar?.mode === "choice" ? "choice" : "typed",
        wasNew: previous === null,
        srs: result.log,
        ...extra,
      };
      await store.saveReview(rec, result.state);
      states.set(card.id, result.state);
      session.current = afterReview(session.current, card.id, result.state);
      return { rec, previous };
    },
    [states, store],
  );

  async function submit(chosen?: string) {
    if (phase.kind !== "question") return;
    const answer = chosen ?? inputRef.current?.value ?? "";
    if (!answer.trim()) return;
    const { card } = phase;
    const item = card.item;
    let correct: boolean;
    let note: string | null = null;
    if (card.grammar) {
      const { example } = card.grammar;
      const written = answerText(example);
      const r = checkGrammar(answer, { written, kana: example.answerKana }, example.accept);
      correct = r.result === "correct";
      if (r.result === "correct" && !r.exact) note = `“${answer.trim()}” is right too. This sentence uses “${written}”.`;
    } else if (isGrammar(item)) {
      return;
    } else if (card.facet === "meaning") {
      const r = checkMeaning(answer, isVocab(item) ? wordMeanings(item) : (item.meanings.en ?? []), data.englishWords);
      correct = r.result === "correct";
      if (r.result === "correct" && !r.exact) note = `Close enough: “${r.matched}”`;
    } else if (isVocab(item)) {
      correct = checkReading(answer, [item.reading, ...item.otherReadings]);
    } else {
      const r = checkKanjiReading(answer, item);
      if (r.result === "other-reading") {
        const wanted = readingKindName[item.mainReading.kind];
        const retry = r.sameKind
          ? `That's another ${wanted} of ${item.literal}. Try its main reading.`
          : `That's the ${readingKindName[r.kind]}. Try the ${wanted}.`;
        if (inputRef.current) inputRef.current.value = "";
        setPhase({ ...phase, retry, attempt: phase.attempt + 1 });
        return;
      }
      correct = r.result === "correct";
    }
    const grade = (correct ? Rating.Good : Rating.Again) as Grade;
    const { rec, previous } = await record(card, grade, { answer, markedCorrect: correct });
    setStats((s) => ({ reviewed: s.reviewed + 1, correct: s.correct + (correct ? 1 : 0) }));
    setPhase({ kind: "marked", card, record: rec, previous, note });
    if (isVocab(item) && settings.autoPlayAudio) speakJapanese(item.reading);
  }

  /** "I was right": the Review counts as correct, and the Override is recorded. */
  async function override() {
    if (phase.kind !== "marked" || phase.record.markedCorrect) return;
    // Put the Card back as it was before the wrong mark, then review it again as Good.
    if (phase.previous) states.set(phase.card.id, phase.previous);
    else states.delete(phase.card.id);
    const { rec } = await record(
      phase.card,
      Rating.Good as Grade,
      { answer: phase.record.answer, markedCorrect: false, override: true, wasNew: phase.record.wasNew },
      new Date(phase.record.reviewedAt),
      phase.record.id,
    );
    setStats((s) => ({ ...s, correct: s.correct + 1 }));
    setPhase({ ...phase, record: rec });
  }

  useEffect(() => {
    if (phase.kind === "question") inputRef.current?.focus();
    if (phase.kind === "marked") continueRef.current?.focus();
  }, [phase]);

  // Multiple choice: keys 1–4 pick an option.
  const options = phase.kind === "question" && phase.card.grammar?.mode === "choice" ? phase.card.grammar.options : null;
  useEffect(() => {
    if (!options) return;
    function onKey(e: KeyboardEvent) {
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= options!.length && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        choose(options![n - 1]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  function choose(option: string) {
    submit(option);
  }

  if (phase.kind === "loading") return null;
  if (phase.kind === "done") return <>{renderDone({ ...stats, nextAt: phase.nextAt })}</>;

  const { card } = phase;
  const item = card.item;
  const marked = phase.kind === "marked" ? phase.record : null;
  const correct = marked ? Boolean(marked.markedCorrect || marked.override) : null;
  const retry = phase.kind === "question" ? phase.retry : null;

  if (card.grammar && isGrammar(item)) {
    const { example, mode } = card.grammar;
    const answer = answerText(example);
    return (
      <ThemeScope theme="grammar" className="mx-auto max-w-xl px-4 pt-2 pb-10 sm:px-0">
        <SessionTop left={left} exitHref={exitHref} />
        <div
          className={`mt-3 rounded-3xl border bg-paper-raised px-6 py-8 text-center shadow-sm transition-colors ${
            correct === true ? "border-good" : correct === false ? "border-bad" : "border-line"
          }`}
        >
          <p className="text-[11px] font-medium tracking-poster text-accent uppercase">
            Grammar · {mode === "choice" ? "Choose" : "Type"} the missing words
          </p>
          <p className="mt-5 text-2xl leading-loose sm:text-3xl">
            <ExampleLine example={example} known={known} blank={!marked} />
          </p>
          <p className="mt-3 text-lg text-ink-soft">{example.en}</p>
          {marked && (
            <div className="mt-4">
              <p className="text-lg">
                <span className="text-ink-soft">Answer: </span>
                <span lang="ja" className="font-jp text-2xl font-semibold">
                  {answer}
                </span>{" "}
                <span className="text-ink-soft">· {item.title}</span>
              </p>
              <p className={`mt-2 font-medium ${correct ? "text-good" : "text-bad"}`} role="status">
                {marked.override
                  ? "Counted as correct (Override recorded)"
                  : correct
                    ? (phase.kind === "marked" && phase.note) || "Correct"
                    : `Not quite: you answered “${marked.answer}”`}
              </p>
            </div>
          )}
        </div>

        <div className="mt-5">
          {phase.kind === "question" &&
            (mode === "choice" ? (
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Options">
                {card.grammar.options.map((o, n) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => choose(o)}
                    className="flex items-center gap-3 rounded-xl border border-line bg-paper-raised px-4 py-3 text-left hover:border-accent hover:bg-accent/5"
                  >
                    <span className="text-xs text-ink-soft">{n + 1}</span>
                    <span lang="ja" className="font-jp text-xl">
                      {o}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
                className="flex gap-2"
              >
                <AnswerInput key={card.id} facet="grammar" inputRef={inputRef} />
                <button type="submit" className="rounded-xl bg-accent px-5 font-semibold text-on-accent hover:brightness-110">
                  Check
                </button>
              </form>
            ))}

          {phase.kind === "marked" && (
            <>
              <MarkedButtons correct={Boolean(correct)} onOverride={override} onContinue={advance} continueRef={continueRef} />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <ExampleCredit example={example} />
                <ReportProblem cardId={card.id} sentenceId={example.id} compact />
              </div>
              <details open={!correct} className="mt-4 rounded-2xl border border-line bg-paper-raised p-5">
                <summary className="cursor-pointer text-sm font-medium text-ink-soft">More about {item.title}</summary>
                <div className="mt-4">
                  <GrammarDetails point={item} known={known} headingLevel={3} examples={2} pageLink />
                </div>
              </details>
            </>
          )}
        </div>
      </ThemeScope>
    );
  }
  if (isGrammar(item)) return null;
  const vocab = isVocab(item);

  return (
    <ThemeScope theme={vocab ? "vocab" : "kanji"} className="mx-auto max-w-xl px-4 pt-2 pb-10 sm:px-0">
      <SessionTop left={left} exitHref={exitHref} />

      <div
        key={phase.kind === "question" ? phase.attempt : "marked"}
        className={`mt-3 flex flex-col items-center rounded-3xl border bg-paper-raised px-6 py-8 text-center shadow-sm transition-colors ${
          retry ? "animate-shake" : ""
        } ${correct === true ? "border-good" : correct === false ? "border-bad" : "border-line"}`}
      >
        <p className="text-[11px] font-medium tracking-poster text-accent uppercase">
          {vocab ? "Vocab" : "Kanji"} · {card.facet === "meaning" ? "Meaning" : "Reading"}
        </p>
        {vocab ? (
          <p lang="ja" className="mt-4 font-jp text-5xl leading-snug sm:text-6xl">
            <Furigana word={item.word} segments={item.furigana} known={known} plain={card.facet === "reading" && !marked} />
          </p>
        ) : (
          <p lang="ja" className="mt-3 font-jp text-8xl leading-none">
            {item.literal}
          </p>
        )}

        {marked && (
          <div className="mt-5">
            <p className="text-2xl font-semibold">
              {card.facet === "meaning" ? (
                (vocab ? headlineMeanings(item) : (item.meanings.en ?? [])).join(", ")
              ) : vocab ? (
                <span lang="ja" className="font-jp">
                  {item.reading}
                </span>
              ) : (
                <>
                  <span lang="ja" className="font-jp">
                    {mainReadingText(item)}
                  </span>{" "}
                  <span className="text-base font-normal text-ink-soft">({readingKindName[item.mainReading.kind]})</span>
                </>
              )}
            </p>
            <p className={`mt-2 font-medium ${correct ? "text-good" : "text-bad"}`} role="status">
              {marked.override
                ? "Counted as correct (Override recorded)"
                : correct
                  ? (phase.kind === "marked" && phase.note) || "Correct"
                  : `Not quite: you typed “${marked.answer}”`}
            </p>
          </div>
        )}
      </div>

      <div className="mt-5">
        {phase.kind === "question" && (
          <>
            {retry && (
              <p className="mb-3 text-center font-medium text-accent" role="alert">
                {retry}
              </p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
              className="flex gap-2"
            >
              <AnswerInput key={card.id} facet={card.facet} inputRef={inputRef} />
              <button type="submit" className="rounded-xl bg-accent px-5 font-semibold text-on-accent hover:brightness-110">
                Check
              </button>
            </form>
          </>
        )}

        {phase.kind === "marked" && (
          <>
            <MarkedButtons
              correct={Boolean(correct)}
              onOverride={override}
              onContinue={advance}
              continueRef={continueRef}
              onPlay={vocab && canSpeak() ? () => speakJapanese(item.reading) : undefined}
            />
            <details open={!correct} className="mt-5 rounded-2xl border border-line bg-paper-raised p-5">
              <summary className="cursor-pointer text-sm font-medium text-ink-soft">More about {vocab ? item.word : item.literal}</summary>
              <div className="mt-4">
                {vocab ? (
                  <VocabDetails word={item} known={known} kanjiPages={kanjiPages} headingLevel={3} />
                ) : (
                  <KanjiDetails kanji={item} known={known} kanjiPages={kanjiPages} headingLevel={3} pageLink />
                )}
              </div>
            </details>
          </>
        )}
      </div>
    </ThemeScope>
  );
}

function SessionTop({ left, exitHref }: { left: number; exitHref: string }) {
  return (
    <div className="flex items-center justify-between text-sm text-ink-soft">
      <span aria-live="polite">{left} left</span>
      <Link href={exitHref} className="hover:text-ink">
        End session
      </Link>
    </div>
  );
}

/** After marking: Override a wrong mark, replay audio, Continue. */
function MarkedButtons({
  correct,
  onOverride,
  onContinue,
  onPlay,
  continueRef,
}: {
  correct: boolean;
  onOverride: () => void;
  onContinue: () => void;
  onPlay?: () => void;
  continueRef: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <div className="flex gap-2">
      {!correct && (
        <button type="button" onClick={onOverride} className="rounded-xl border border-line px-4 py-3 font-medium text-ink-soft hover:text-ink">
          I was right
        </button>
      )}
      {onPlay && (
        <button
          type="button"
          onClick={onPlay}
          className="rounded-xl border border-line px-4 py-3 text-ink-soft hover:text-ink"
          aria-label="Play the word again"
        >
          ▶
        </button>
      )}
      <button
        ref={continueRef}
        type="button"
        onClick={onContinue}
        className="flex-1 rounded-xl bg-accent py-3 text-lg font-semibold text-on-accent hover:brightness-110"
      >
        Continue <span className="text-sm font-normal opacity-80">(Enter)</span>
      </button>
    </div>
  );
}

/** The answer box. For readings and grammar, romaji turns into hiragana as the Learner types. */
function AnswerInput({ facet, inputRef }: { facet: Facet; inputRef: RefObject<HTMLInputElement | null> }) {
  useEffect(() => {
    const el = inputRef.current;
    if (!el || facet === "meaning") return;
    bind(el, { IMEMode: "toHiragana" });
    return () => unbind(el);
  }, [facet, inputRef]);

  return (
    <>
      <label htmlFor="answer" className="sr-only">
        {facet === "meaning" ? "The meaning in English" : facet === "grammar" ? "The missing words in kana" : "The reading in kana"}
      </label>
      <input
        id="answer"
        ref={inputRef}
        lang={facet === "meaning" ? "en" : "ja"}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        placeholder={facet === "meaning" ? "Meaning in English" : facet === "grammar" ? "Missing words (type romaji)" : "Reading in kana (type romaji)"}
        className={`min-w-0 flex-1 rounded-xl border border-line bg-paper-raised px-4 py-3 text-center text-xl focus:border-accent focus:outline-none ${
          facet === "meaning" ? "" : "font-jp"
        }`}
      />
    </>
  );
}
