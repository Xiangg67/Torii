/**
 * Grammar Cards (GLOSSARY.md): an Example Sentence with the Grammar Point
 * blanked out, and its English translation. Multiple choice while the Card is
 * New or Learning; typed once it's Familiar.
 */
import type { ExampleSentence, GrammarPoint } from "@/content/types";
import type { SrsState } from "@/srs/scheduler";
import { stageOf } from "@/srs/stage";
import { shuffle } from "./reviewQueue";

export type GrammarMode = "choice" | "typed";

export function grammarMode(state: SrsState | null | undefined): GrammarMode {
  const stage = stageOf(state);
  return stage === "New" || stage === "Learning" ? "choice" : "typed";
}

export const segmentsText = (segments: { text: string }[]) => segments.map((s) => s.text).join("");

/** The blanked words as written in the sentence. */
export const answerText = (example: ExampleSentence) => segmentsText(example.answer);

/**
 * Which Example Sentence to show: the next one in turn, by Review count. A
 * point with more than one never shows the same sentence twice running, so the
 * Learner learns the pattern and not one sentence.
 */
export function pickExample(point: GrammarPoint, state: SrsState | null | undefined): ExampleSentence {
  return point.examples[(state?.reps ?? 0) % point.examples.length];
}

/** The options for multiple choice: the answer and its wrong options, shuffled. */
export function choiceOptions(example: ExampleSentence, random = Math.random): string[] {
  const answer = answerText(example);
  return shuffle([answer, ...example.choices.filter((c) => c !== answer)], random);
}
