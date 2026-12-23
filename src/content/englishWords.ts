/**
 * Every English word used in a meaning (public/content/english-words.json, made
 * by the content build). An answer made of real words isn't a typo: "mother"
 * is one word away from 父, not one slip away from "father" (src/srs/answers.ts).
 */
export function englishWordsIn(glosses: Iterable<string>): string[] {
  const out = new Set<string>();
  for (const g of glosses) for (const word of g.toLowerCase().replace(/['’]/g, "").match(/[a-z]{3,}/g) ?? []) out.add(word);
  return [...out].sort();
}
