/**
 * Export and Import of a Learner's progress, as one JSON file. Guests need it
 * to carry progress to a new address (ADR 0004); anyone can keep a copy.
 * Importing merges like a sync: every Review is kept, and for each Card the
 * most recently reviewed copy wins.
 */
import { cardSection } from "@/content/cardIds";
import { isStartingPoint } from "@/domain/startingPoint";
import type { SettingsChange } from "./indexedDbStore";
import type { CardProgress, ReviewRecord, Settings } from "./types";

export const EXPORT_FORMAT = "torii-progress";
export const EXPORT_VERSION = 1;
/** Bigger than years of daily study; protects the tab from a wrong file. */
export const MAX_IMPORT_BYTES = 100 * 1024 * 1024;

export interface ProgressExport {
  format: typeof EXPORT_FORMAT;
  version: typeof EXPORT_VERSION;
  exportedAt: string;
  cards: CardProgress[];
  reviews: ReviewRecord[];
  settings: SettingsChange | null;
}

export class ImportError extends Error {}

/** e.g. torii-progress-2026-12-15.json, by the Learner's own calendar date. */
export function exportFileName(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `torii-progress-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isTime = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function isCardId(v: unknown): v is string {
  if (typeof v !== "string") return false;
  try {
    cardSection(v);
    return true;
  } catch {
    return false;
  }
}

function isSrs(v: unknown): boolean {
  return (
    isObject(v) &&
    isNum(v.stability) &&
    isNum(v.difficulty) &&
    isNum(v.state) &&
    isNum(v.reps) &&
    isNum(v.lapses) &&
    isTime(v.dueAt) &&
    (v.lastReviewAt === null || isTime(v.lastReviewAt))
  );
}

function isCard(v: unknown): v is CardProgress {
  return isObject(v) && isCardId(v.cardId) && isTime(v.reviewedAt) && isSrs(v.srs);
}

const modes = new Set(["typed", "flip", "choice"]);

function isReview(v: unknown): v is ReviewRecord {
  return (
    isObject(v) &&
    typeof v.id === "string" &&
    /^[0-9a-f-]{36}$/i.test(v.id) &&
    isCardId(v.cardId) &&
    isTime(v.reviewedAt) &&
    typeof v.studyDay === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(v.studyDay) &&
    [1, 2, 3, 4].includes(v.grade as number) &&
    modes.has(v.mode as string) &&
    typeof v.wasNew === "boolean" &&
    isObject(v.srs)
  );
}

/** Keeps only settings Torii knows, with the right types. */
function cleanSettings(v: unknown): Partial<Settings> {
  if (!isObject(v)) return {};
  const out: Partial<Settings> = {};
  if (isNum(v.dailyNewLimit) && v.dailyNewLimit >= 0 && v.dailyNewLimit <= 100) out.dailyNewLimit = Math.round(v.dailyNewLimit);
  if (isNum(v.deckNewPerDay) && v.deckNewPerDay >= 0 && v.deckNewPerDay <= 100) out.deckNewPerDay = Math.round(v.deckNewPerDay);
  if (v.kanaAnswerMode === "typed" || v.kanaAnswerMode === "flip") out.kanaAnswerMode = v.kanaAnswerMode;
  if (typeof v.autoPlayAudio === "boolean") out.autoPlayAudio = v.autoPlayAudio;
  if (isStartingPoint(v.startingPoint)) out.startingPoint = v.startingPoint;
  return out;
}

/** Reads an export file. Throws ImportError, with a message for the Learner, if it isn't one. */
export function parseProgressExport(text: string): ProgressExport {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ImportError("This file isn't a Torii progress file.");
  }
  if (!isObject(data) || data.format !== EXPORT_FORMAT) throw new ImportError("This file isn't a Torii progress file.");
  if (data.version !== EXPORT_VERSION) throw new ImportError("This progress file comes from a newer Torii. Reload the page and try again.");
  if (!Array.isArray(data.cards) || !Array.isArray(data.reviews)) throw new ImportError("This progress file is damaged.");
  const badCard = data.cards.findIndex((c) => !isCard(c));
  const badReview = data.reviews.findIndex((r) => !isReview(r));
  if (badCard >= 0 || badReview >= 0) throw new ImportError("This progress file is damaged, so nothing was imported.");
  const settings =
    isObject(data.settings) && isTime(data.settings.changedAt)
      ? { settings: cleanSettings(data.settings.settings), changedAt: data.settings.changedAt }
      : null;
  return {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exportedAt: isTime(data.exportedAt) ? data.exportedAt : new Date(0).toISOString(),
    cards: data.cards as CardProgress[],
    reviews: data.reviews as ReviewRecord[],
    settings,
  };
}
