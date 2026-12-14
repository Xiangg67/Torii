/**
 * The Starting Point (GLOSSARY.md): what a Learner says they already know,
 * asked on their first visit. It only highlights a suggestion on the
 * Recommended Path: it marks no Cards as known, and every Section stays open.
 */
import type { JlptLevel } from "@/content/types";
import type { SectionId } from "@/themes/themes";

export type StartingPoint = "beginner" | "kana" | "N5" | "N4" | "N3" | "N2" | "N1";

export const startingPoints: { id: StartingPoint; label: string; detail: string }[] = [
  { id: "beginner", label: "Complete beginner", detail: "I can't read Japanese yet" },
  { id: "kana", label: "I can read kana", detail: "Hiragana and katakana, but few words" },
  { id: "N5", label: "About N5", detail: "Basic words, a few kanji, simple sentences" },
  { id: "N4", label: "About N4", detail: "Everyday words and about 300 kanji" },
  { id: "N3", label: "About N3", detail: "I read simple texts with a dictionary" },
  { id: "N2", label: "About N2", detail: "I read most everyday Japanese" },
  { id: "N1", label: "About N1", detail: "I'm polishing advanced Japanese" },
];

export function isStartingPoint(value: unknown): value is StartingPoint {
  return startingPoints.some((p) => p.id === value);
}

export interface Suggestion {
  section: SectionId;
  level: JlptLevel | null;
  /** e.g. "Start with the Hiragana Deck." */
  text: string;
  href: string;
}

const next: Record<JlptLevel, JlptLevel> = { N5: "N4", N4: "N3", N3: "N2", N2: "N1", N1: "N1" };

/** Where on the Recommended Path to suggest a Learner begins. */
export function suggestionFor(point: StartingPoint): Suggestion {
  if (point === "beginner") return { section: "kana", level: null, text: "Start with the Hiragana Deck.", href: "/kana/hiragana" };
  if (point === "kana") {
    return { section: "vocab", level: "N5", text: "Start with N5 Vocab. Kana Decks stay open for practice.", href: "/vocab/lessons/n5" };
  }
  const level = next[point];
  const text =
    point === "N1"
      ? "Keep going with N1 Vocab and Kanji."
      : `Start with ${level} Vocab and Kanji. Earlier Levels stay open if you want to check them.`;
  return { section: "vocab", level, text, href: `/vocab/lessons/${level.toLowerCase()}` };
}
