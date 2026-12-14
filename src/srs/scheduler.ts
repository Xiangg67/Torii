/**
 * FSRS scheduling for every Card (ADR 0003), using ts-fsrs's FSRS-7 scheduler.
 * Saved state is ts-fsrs's own card format with dates as ISO strings, so it
 * survives JSON (IndexedDB, Supabase, export files).
 */
import { DefaultScheduler, Rating, State } from "ts-fsrs";

export { Rating, State };

/** The four answers a Learner (or Torii, for typed answers) can give. */
export type Grade = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy (ts-fsrs Rating values)

/** A Card's FSRS state as saved. */
export interface SrsState {
  /** ts-fsrs's own ID for its card record; not a Torii Card ID. */
  cardId: string;
  stability: number;
  stabilityFast: number;
  difficulty: number;
  state: State;
  scheduleStatus: string;
  dueAt: string;
  lastReviewAt: string | null;
  reps: number;
  lapses: number;
  scheduledDays: number;
  learningStep: number;
}

/** FSRS's view of one Review, saved alongside Torii's own Review record. */
export type SrsLog = Omit<SrsState, "dueAt" | "lastReviewAt"> & {
  dueAt: string;
  lastReviewAt: string | null;
  reviewTime: string;
  rating: Grade;
};

export const schedulerConfig = {
  version: "FSRS-7",
  desiredRetention: 0.9,
  enableShortTerm: true,
  // Anki's defaults: see a new Card again after 1 and 10 minutes before it graduates.
  learningSteps: ["1m", "10m"],
  relearningSteps: ["10m"],
  // Keep the configured learning steps even where the model would skip them.
  allowModelOverride: false,
  enableFuzz: true,
  maximumInterval: 36_500,
} as const;

type Scheduler = Awaited<ReturnType<typeof DefaultScheduler>>;
let schedulerPromise: Promise<Scheduler> | null = null;

/** The shared scheduler, created once. */
export function getScheduler(): Promise<Scheduler> {
  schedulerPromise ??= DefaultScheduler({ ...schedulerConfig, learningSteps: [...schedulerConfig.learningSteps], relearningSteps: [...schedulerConfig.relearningSteps] });
  return schedulerPromise;
}

type Dated = { dueAt: Date | string; lastReviewAt: Date | string | null };

function toSaved<T extends Dated>(card: T): Omit<T, "dueAt" | "lastReviewAt"> & { dueAt: string; lastReviewAt: string | null } {
  return {
    ...card,
    dueAt: new Date(card.dueAt).toISOString(),
    lastReviewAt: card.lastReviewAt ? new Date(card.lastReviewAt).toISOString() : null,
  };
}

function fromSaved(state: SrsState) {
  return { ...state, dueAt: new Date(state.dueAt), lastReviewAt: state.lastReviewAt ? new Date(state.lastReviewAt) : null };
}

/**
 * Schedules one Review.
 * @param state the Card's saved state, or null for a new Card
 */
export function review(
  scheduler: Scheduler,
  state: SrsState | null,
  grade: Grade,
  now: Date,
): { state: SrsState; log: SrsLog } {
  const card = state ? fromSaved(state) : scheduler.newCard({ now });
  const result = scheduler.review({ card: card as never, grade, now });
  const log = result.revlog as unknown as Dated & { reviewTime: Date | string };
  return {
    state: toSaved(result.card as unknown as SrsState & Dated) as SrsState,
    log: { ...(toSaved(log) as unknown as SrsLog), reviewTime: new Date(log.reviewTime).toISOString(), rating: grade },
  };
}

export function isDue(state: SrsState | null | undefined, at: Date): boolean {
  return !!state && new Date(state.dueAt) <= at;
}
