/** N3 Grammar Points in teaching order. */
import { points as part1 } from "./part-1";
import { points as part2 } from "./part-2";
import { points as part3 } from "./part-3";
import { points as part4 } from "./part-4";
import { points as part5 } from "./part-5";
import { points as part6 } from "./part-6";
import type { GrammarSource } from "../source";

export const n3Grammar: GrammarSource[] = [...part1, ...part2, ...part3, ...part4, ...part5, ...part6];
