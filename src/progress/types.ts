/**
 * A Learner's progress: one FSRS state per Card plus every Review ever made.
 * Guests keep it in the browser (ADR 0002); Accounts will also keep it in
 * Supabase. Both sides implement ProgressStore so the app doesn't care which.
 */
import type { CardId } from "@/content/types";
import type { Grade, SrsLog, SrsState } from "@/srs/scheduler";
import type { StartingPoint } from "@/domain/startingPoint";
import type { StudyDay } from "@/srs/studyDay";

export interface CardProgress {
  cardId: CardId;
  srs: SrsState;
  /** When the Card was last reviewed; the Guest → Account merge keeps the most recent copy. */
  reviewedAt: string;
}

export interface ReviewRecord {
  /** Random UUID, so Reviews from two devices never collide when merged. */
  id: string;
  cardId: CardId;
  reviewedAt: string;
  studyDay: StudyDay;
  /** The rating FSRS was given. */
  grade: Grade;
  /** typed: Torii marked a typed answer. flip: the Learner rated themselves. choice: multiple choice. */
  mode: "typed" | "flip" | "choice";
  /** What the Learner typed. */
  answer?: string;
  /** Torii's mark for a typed answer, before any Override. */
  markedCorrect?: boolean;
  /** The Learner said "I was right" about a wrong mark; the Review counts as correct. */
  override?: boolean;
  /** This was the Card's first Review, i.e. it counted toward a new-Card limit. */
  wasNew: boolean;
  srs: SrsLog;
}

export type KanaAnswerMode = "typed" | "flip";

export interface Settings {
  /** Most new Cards per Study Day from Lessons, across Sections. */
  dailyNewLimit: number;
  /** New kana a Deck introduces per Study Day. Kana does not count toward dailyNewLimit. */
  deckNewPerDay: number;
  kanaAnswerMode: KanaAnswerMode;
  /** Speak a word or kana after its answer is shown. */
  autoPlayAudio: boolean;
  /** What the Learner said they already know on their first visit; null until asked. */
  startingPoint: StartingPoint | null;
}

export const defaultSettings: Settings = {
  dailyNewLimit: 10,
  deckNewPerDay: 10,
  kanaAnswerMode: "typed",
  autoPlayAudio: true,
  startingPoint: null,
};

export interface ProgressStore {
  /** Saved FSRS state for the given Cards (all Cards if omitted). */
  getCardStates(ids?: CardId[]): Promise<Map<CardId, SrsState>>;
  /**
   * Saves a Review and the Card's new state together. Saving a Review with an
   * existing id replaces it (used when the Learner makes an Override).
   */
  saveReview(review: ReviewRecord, state: SrsState): Promise<void>;
  getReviews(options?: { since?: StudyDay }): Promise<ReviewRecord[]>;
  /** Every Study Day with at least one Review. */
  studiedDays(): Promise<StudyDay[]>;
  getSettings(): Promise<Settings>;
  updateSettings(patch: Partial<Settings>): Promise<Settings>;
}
