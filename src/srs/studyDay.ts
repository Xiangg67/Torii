/**
 * A Study Day ends at 4am in the Learner's own time zone (GLOSSARY.md), so
 * late-night study counts toward the day before. Streak, the Daily New Limit
 * and "due today" all use it. Uses the runtime's local time zone.
 */

export const STUDY_DAY_ENDS_AT_HOUR = 4;

/** A Study Day as "YYYY-MM-DD", named after the calendar day it starts on. */
export type StudyDay = string;

const pad = (n: number) => String(n).padStart(2, "0");

export function studyDayOf(at: Date): StudyDay {
  const d = new Date(at);
  if (d.getHours() < STUDY_DAY_ENDS_AT_HOUR) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** When the Study Day that contains `at` ends (the next local 4am). */
export function studyDayEnd(at: Date): Date {
  const [y, m, d] = studyDayOf(at).split("-").map(Number);
  return new Date(y, m - 1, d + 1, STUDY_DAY_ENDS_AT_HOUR, 0, 0, 0);
}

/** The Study Day before the given one. */
export function previousStudyDay(day: StudyDay): StudyDay {
  const [y, m, d] = day.split("-").map(Number);
  const prev = new Date(y, m - 1, d - 1, 12);
  return `${prev.getFullYear()}-${pad(prev.getMonth() + 1)}-${pad(prev.getDate())}`;
}

/**
 * The Streak: consecutive Study Days with at least one Review or Lesson,
 * ending today, or yesterday if the Learner hasn't studied yet today.
 */
export function streak(studiedDays: Iterable<StudyDay>, now: Date): number {
  const days = new Set(studiedDays);
  let day = studyDayOf(now);
  if (!days.has(day)) day = previousStudyDay(day);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = previousStudyDay(day);
  }
  return count;
}
