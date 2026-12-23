/** Every Grammar Point, by JLPT Level, in teaching order. */
import type { JlptLevel } from "../../src/content/types";
import { n1Grammar } from "./n1";
import { n2Grammar } from "./n2";
import { n3Grammar } from "./n3";
import { n4Grammar } from "./n4";
import { n5Grammar } from "./n5";
import type { GrammarSource } from "./source";

export const grammarSources: Record<JlptLevel, GrammarSource[]> = {
  N5: n5Grammar,
  N4: n4Grammar,
  N3: n3Grammar,
  N2: n2Grammar,
  N1: n1Grammar,
};

// A slug is a Card ID, so it can appear only once across all JLPT Levels.
const slugs = Object.values(grammarSources).flatMap((list) => list.map((g) => g.slug));
const repeated = slugs.filter((slug, i) => slugs.indexOf(slug) !== i);
if (repeated.length) throw new Error(`Duplicate Grammar Point slugs: ${repeated.join(", ")}`);
