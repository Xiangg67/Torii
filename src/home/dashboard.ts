/** The numbers on Home (GLOSSARY.md): Reviews due, the forecast, and progress per JLPT Level. */
import { grammarCardId, kanjiCardId, vocabCardId } from "@/content/cardIds";
import { jlptLevels, type CardId, type CardIndex, type JlptLevel } from "@/content/types";
import type { SrsState } from "@/srs/scheduler";
import { stageOf } from "@/srs/stage";
import { studyDayEnd, studyDayOf, type StudyDay } from "@/srs/studyDay";
import { inReviewQueue } from "@/study/reviewQueue";

export interface ForecastDay {
  day: StudyDay;
  /** Review Queue Cards falling due during this Study Day (today also counts the ones already due). */
  count: number;
}

/** Review Queue Cards due on each of the next `days` Study Days, starting today. */
export function reviewForecast(states: ReadonlyMap<CardId, SrsState>, now: Date, days = 7): ForecastDay[] {
  const ends: number[] = [];
  const out: ForecastDay[] = [];
  let end = studyDayEnd(now);
  for (let i = 0; i < days; i++) {
    out.push({ day: studyDayOf(new Date(end.getTime() - 1)), count: 0 });
    ends.push(end.getTime());
    end = studyDayEnd(end);
  }
  for (const [id, s] of states) {
    if (!inReviewQueue(id)) continue;
    const due = Date.parse(s.dueAt);
    const i = ends.findIndex((e) => due < e);
    if (i >= 0) out[i].count++;
  }
  return out;
}

export interface LevelProgress {
  level: JlptLevel | "Kana";
  total: number;
  /** Cards in Learning. */
  learning: number;
  /** Cards Familiar or Mastered. */
  known: number;
}

function tally(level: LevelProgress["level"], ids: CardId[], states: ReadonlyMap<CardId, SrsState>): LevelProgress {
  const row: LevelProgress = { level, total: ids.length, learning: 0, known: 0 };
  for (const id of ids) {
    const stage = stageOf(states.get(id));
    if (stage === "Learning") row.learning++;
    else if (stage === "Familiar" || stage === "Mastered") row.known++;
  }
  return row;
}

/** Every Vocab, Kanji and Grammar Card of a JLPT Level. */
export function levelCardIds(index: CardIndex, level: JlptLevel): CardId[] {
  const kanaWords = new Set(index.kanaWords);
  const ids: CardId[] = [];
  for (const id of index.vocab[level]) {
    ids.push(vocabCardId(id, "meaning"));
    if (!kanaWords.has(id)) ids.push(vocabCardId(id, "reading"));
  }
  for (const ch of index.kanji[level]) ids.push(kanjiCardId(ch, "meaning"), kanjiCardId(ch, "reading"));
  for (const slug of index.grammar[level]) ids.push(grammarCardId(slug));
  return ids;
}

/** Kana first, then each JLPT Level from N5. */
export function progressByLevel(index: CardIndex, kanaIds: CardId[], states: ReadonlyMap<CardId, SrsState>): LevelProgress[] {
  return [tally("Kana", kanaIds, states), ...jlptLevels.map((level) => tally(level, levelCardIds(index, level), states))];
}

/** True once the Learner has studied anything at all. */
export const hasProgress = (states: ReadonlyMap<CardId, SrsState>) => states.size > 0;
