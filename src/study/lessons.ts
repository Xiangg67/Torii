/**
 * Lessons (GLOSSARY.md): a few words, kanji or Grammar Points of one JLPT
 * Level, in the content's order (frequency, or teaching order for grammar).
 * Each word or kanji brings up to two Cards, so a Lesson of 5 introduces up
 * to 10 new Cards: one day's Daily New Limit by default. A Grammar Point has
 * one Card but more to read, so grammar Lessons hold 3.
 *
 * Lessons are cut from the content order, so a rebuild may move a word to
 * another Lesson. That's harmless: progress belongs to Cards, not Lessons.
 */
import { cardSection } from "@/content/cardIds";
import type { CardId, GrammarPoint, JlptLevel, KanjiEntry, VocabWord } from "@/content/types";
import type { ReviewRecord, Settings } from "@/progress/types";
import type { SrsState } from "@/srs/scheduler";
import { stageOf } from "@/srs/stage";
import type { StudyDay } from "@/srs/studyDay";

export type LessonSection = "vocab" | "kanji" | "grammar";

export function itemsPerLesson(section: LessonSection): number {
  return section === "grammar" ? 3 : 5;
}

export type LessonItem = VocabWord | KanjiEntry | GrammarPoint;
/** Anything with Cards: a word, a kanji, a Grammar Point, or a light reference to one. */
export interface HasCards {
  cards: { meaning: CardId; reading?: CardId } | { grammar: CardId };
}

export function isVocab(item: LessonItem): item is VocabWord {
  return "jmdictId" in item;
}

export function isGrammar(item: LessonItem): item is GrammarPoint {
  return "examples" in item;
}

export interface Lesson<T extends HasCards = LessonItem> {
  /** e.g. "vocab-n5-3" */
  id: string;
  section: LessonSection;
  level: JlptLevel;
  /** 1-based within its JLPT Level. */
  number: number;
  items: T[];
}

export function lessonId(section: LessonSection, level: JlptLevel, number: number): string {
  return `${section}-${level.toLowerCase()}-${number}`;
}

export function parseLessonId(id: string): { section: LessonSection; level: JlptLevel; number: number } | null {
  const m = /^(vocab|kanji|grammar)-(n[1-5])-(\d+)$/.exec(id);
  if (!m) return null;
  return { section: m[1] as LessonSection, level: m[2].toUpperCase() as JlptLevel, number: Number(m[3]) };
}

/** Cuts one JLPT Level's items (already in content order) into Lessons. */
export function lessonsFor<T extends HasCards>(section: LessonSection, level: JlptLevel, items: T[]): Lesson<T>[] {
  const out: Lesson<T>[] = [];
  const size = itemsPerLesson(section);
  for (let i = 0; i < items.length; i += size) {
    const number = out.length + 1;
    out.push({ id: lessonId(section, level, number), section, level, number, items: items.slice(i, i + size) });
  }
  return out;
}

export function itemCards(item: HasCards): CardId[] {
  const c = item.cards;
  if ("grammar" in c) return [c.grammar];
  return c.reading ? [c.meaning, c.reading] : [c.meaning];
}

export function lessonCards(lesson: Lesson<HasCards>): CardId[] {
  return lesson.items.flatMap(itemCards);
}

export type LessonStatus = "new" | "started" | "done";

/** done: every Card has been introduced. started: some have. */
export function lessonStatus(lesson: Lesson<HasCards>, states: ReadonlyMap<CardId, SrsState>): LessonStatus {
  const cards = lessonCards(lesson);
  const seen = cards.filter((id) => states.has(id)).length;
  return seen === 0 ? "new" : seen === cards.length ? "done" : "started";
}

/** Cards in a Lesson the Learner hasn't been introduced to yet. */
export function unseenLessonCards(lesson: Lesson<HasCards>, states: ReadonlyMap<CardId, SrsState>): CardId[] {
  return lessonCards(lesson).filter((id) => !states.has(id));
}

/**
 * The items a Lesson introduces now: whole items, in order, while they fit in
 * what's left of today's Daily New Limit. At least one item when any is left,
 * so a word's two Cards are never split across days.
 */
export function itemsToIntroduce<T extends HasCards>(lesson: Lesson<T>, states: ReadonlyMap<CardId, SrsState>, left: number): T[] {
  const out: T[] = [];
  let cards = 0;
  for (const item of lesson.items) {
    const unseen = itemCards(item).filter((id) => !states.has(id)).length;
    if (!unseen) continue;
    if (left <= 0 || (out.length && cards + unseen > left)) break;
    out.push(item);
    cards += unseen;
  }
  return out;
}

/** Cards that count toward the Daily New Limit: everything but kana. */
export function countsTowardDailyLimit(id: CardId): boolean {
  return cardSection(id) !== "kana";
}

/** New Cards the Learner may still start this Study Day through Lessons. */
export function dailyNewLeft(settings: Settings, reviews: ReviewRecord[], today: StudyDay): number {
  const introduced = reviews.filter((r) => r.studyDay === today && r.wasNew && countsTowardDailyLimit(r.cardId)).length;
  return Math.max(0, settings.dailyNewLimit - introduced);
}

/** The first Lesson in a list that isn't done, to suggest next. */
export function nextLesson<T extends HasCards>(lessons: Lesson<T>[], states: ReadonlyMap<CardId, SrsState>): Lesson<T> | null {
  return lessons.find((l) => lessonStatus(l, states) !== "done") ?? null;
}

/**
 * Furigana is dropped over a kanji once the Learner has learned it:
 * its reading Card has reached Familiar.
 */
export function knowsKanji(literal: string, states: ReadonlyMap<CardId, SrsState>): boolean {
  const stage = stageOf(states.get(`kanji:${literal}:reading`));
  return stage === "Familiar" || stage === "Mastered";
}
