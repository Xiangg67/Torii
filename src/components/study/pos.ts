/** Plain-English names for JMdict part-of-speech codes. */
const labels: [RegExp, string][] = [
  [/^n$/, "noun"],
  [/^pn$/, "pronoun"],
  [/^v5/, "godan verb"],
  [/^v1/, "ichidan verb"],
  [/^vk$/, "kuru verb"],
  [/^vs/, "suru verb"],
  [/^adj-ix?$/, "い-adjective"],
  [/^adj-na$/, "な-adjective"],
  [/^adj-no$/, "の-adjective"],
  [/^adj-pn$/, "pre-noun adjectival"],
  [/^adv/, "adverb"],
  [/^exp$/, "expression"],
  [/^int$/, "interjection"],
  [/^conj$/, "conjunction"],
  [/^prt$/, "particle"],
  [/^ctr$/, "counter"],
  [/^num$/, "number"],
  [/^pref$/, "prefix"],
  [/^suf$/, "suffix"],
  [/^aux/, "auxiliary"],
  [/^cop/, "copula"],
];

export function posLabel(codes: string[]): string {
  const out = new Set<string>();
  for (const code of codes) {
    const hit = labels.find(([re]) => re.test(code));
    if (hit) out.add(hit[1]);
  }
  return [...out].join(", ");
}
