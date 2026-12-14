/**
 * Stages (GLOSSARY.md) are worked out from FSRS state, never stored (ADR 0003).
 * Stability is FSRS's estimate, in days, of how long until recall drops to 90%.
 */
import { State, type SrsState } from "./scheduler";

export type Stage = "New" | "Learning" | "Familiar" | "Mastered";
export const stages: Stage[] = ["New", "Learning", "Familiar", "Mastered"];

/** A Card is Familiar once FSRS expects it to be remembered for a week… */
export const FAMILIAR_STABILITY_DAYS = 7;
/** …and Mastered once that reaches two months. */
export const MASTERED_STABILITY_DAYS = 60;

export function stageOf(state: SrsState | null | undefined): Stage {
  if (!state || state.reps === 0 || state.state === State.New) return "New";
  if (state.state === State.Learning || state.state === State.Relearning) return "Learning";
  if (state.stability >= MASTERED_STABILITY_DAYS) return "Mastered";
  if (state.stability >= FAMILIAR_STABILITY_DAYS) return "Familiar";
  return "Learning";
}
