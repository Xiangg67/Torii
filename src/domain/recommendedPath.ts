import type { SectionId } from "@/themes/themes";

/**
 * The Recommended Path: Kana → Vocab → Kanji → Grammar.
 * Advice only; every Section is open to every Learner (see GLOSSARY.md).
 */
export interface PathStep {
  section: SectionId;
  /** JLPT Levels the Section covers in v1. */
  levels: string;
  /** Suggested background, shown as "best after …". Null for the first step. */
  bestAfter: string | null;
  summary: string;
}

export const recommendedPath: PathStep[] = [
  {
    section: "kana",
    levels: "N5",
    bestAfter: null,
    summary: "Learn to read hiragana and katakana with four Decks you can study any time.",
  },
  {
    section: "vocab",
    levels: "N5 → N1",
    bestAfter: "Hiragana and Katakana",
    summary: "Words in Lessons of a few at a time, each tested on its meaning and its reading.",
  },
  {
    section: "kanji",
    levels: "N5 → N1",
    bestAfter: "some Vocab",
    summary: "Each kanji's meaning and main reading, with stroke order and all its readings.",
  },
  {
    section: "grammar",
    levels: "N5 → N1",
    bestAfter: "Kana and some Vocab",
    summary: "Grammar Points explained, then practised in real Example Sentences.",
  },
];

export function pathStep(section: SectionId): PathStep {
  return recommendedPath.find((s) => s.section === section)!;
}

/** e.g. "N5 → N1 · best after Hiragana and Katakana" */
export function pathLabel(step: PathStep): string {
  return step.bestAfter ? `${step.levels} · best after ${step.bestAfter}` : `${step.levels} · start here`;
}
