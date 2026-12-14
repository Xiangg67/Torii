/**
 * Lessons worked out from public/content/card-index.json, so pages can show
 * progress without downloading every word. Cut exactly like the content files.
 */
import { grammarCardId, kanjiCardId, vocabCardId } from "@/content/cardIds";
import { jlptLevels, type CardIndex, type CardId, type JlptLevel } from "@/content/types";
import type { SrsState } from "@/srs/scheduler";
import { lessonStatus, lessonsFor, type HasCards, type Lesson, type LessonSection } from "./lessons";

export interface ItemRef extends HasCards {
  /** JMdict ID, kanji character or Grammar Point slug. */
  key: string;
}

export function indexItems(index: CardIndex, section: LessonSection, level: JlptLevel): ItemRef[] {
  if (section === "vocab") {
    const kana = new Set(index.kanaWords);
    return index.vocab[level].map((id) => ({
      key: String(id),
      cards: kana.has(id)
        ? { meaning: vocabCardId(id, "meaning") }
        : { meaning: vocabCardId(id, "meaning"), reading: vocabCardId(id, "reading") },
    }));
  }
  if (section === "grammar") return index.grammar[level].map((slug) => ({ key: slug, cards: { grammar: grammarCardId(slug) } }));
  return [...index.kanji[level]].map((ch) => ({
    key: ch,
    cards: { meaning: kanjiCardId(ch, "meaning"), reading: kanjiCardId(ch, "reading") },
  }));
}

export function indexLessons(index: CardIndex, section: LessonSection, level: JlptLevel): Lesson<ItemRef>[] {
  return lessonsFor(section, level, indexItems(index, section, level));
}

/** The first Lesson not yet done, from N5 up. */
export function nextLessonInSection(
  index: CardIndex,
  section: LessonSection,
  states: ReadonlyMap<CardId, SrsState>,
): Lesson<ItemRef> | null {
  for (const level of jlptLevels) {
    const next = indexLessons(index, section, level).find((l) => lessonStatus(l, states) !== "done");
    if (next) return next;
  }
  return null;
}

export function levelHref(section: LessonSection, level: JlptLevel): string {
  return `/${section}/lessons/${level.toLowerCase()}`;
}

/** One static page per Section serves every Lesson; the Lesson is in the query (keeps the build small). */
export function lessonHref(lesson: { section: LessonSection; level: JlptLevel; number: number }): string {
  return `/${lesson.section}/lesson?level=${lesson.level.toLowerCase()}&n=${lesson.number}`;
}

/** The Lesson after this one: the next in its JLPT Level, or the first of the next Level. */
export function nextLessonRef(index: CardIndex, section: LessonSection, level: JlptLevel, number: number) {
  if (number < indexLessons(index, section, level).length) return { section, level, number: number + 1 };
  const nextLevel = jlptLevels[jlptLevels.indexOf(level) + 1];
  return nextLevel && indexLessons(index, section, nextLevel).length ? { section, level: nextLevel, number: 1 } : null;
}

export function parseLevel(value: string): JlptLevel | null {
  const level = value.toUpperCase() as JlptLevel;
  return jlptLevels.includes(level) ? level : null;
}
