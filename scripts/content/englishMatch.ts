/**
 * Whether an English translation uses a word's meaning, going by its JMdict
 * glosses. It tells apart words spelled the same (いる "to be" and いる "to
 * need") and a word's first meaning from its others.
 */

/** Forms of irregular words that the endings below don't cover, dictionary form first. */
const irregular = `be am is are was were been being|have has had having|do does did done|go goes went gone|come came|see saw seen
eat ate eaten|drink drank drunk|get got gotten|take took taken|give gave given|make made|buy bought|bring brought|think thought
teach taught|catch caught|fight fought|say said|tell told|sell sold|hear heard|know knew known|grow grew grown|throw threw thrown
blow blew blown|fly flew flown|draw drew drawn|wear wore worn|tear tore torn|break broke broken|speak spoke spoken|wake woke woken
choose chose chosen|write wrote written|ride rode ridden|drive drove driven|rise rose risen|hide hid hidden|begin began begun
sing sang sung|swim swam swum|ring rang rung|run ran|sit sat|stand stood|understand understood|sleep slept|keep kept|leave left
feel felt|meet met|send sent|spend spent|lend lent|build built|lose lost|win won|find found|hold held|read|put|cut|shut|hit
pay paid|lay laid|lie lay lain|fall fell fallen|forget forgot forgotten|shine shone|stick stuck|dig dug|bite bit bitten
steal stole stolen|show shown|become became|child children|man men|woman women|person people|foot feet|tooth teeth|wife wives
life lives|knife knives|leaf leaves|good better best|bad worse worst|far farther further|i me my mine|you your yours|he him his
she her hers|we us our ours|they them their theirs|this these|that those|can could|will would|not don't doesn't didn't isn't can't`;

const lemmas = new Map<string, string>();
for (const line of irregular.split(/[|\n]/)) for (const form of line.split(" ")) if (!lemmas.has(form)) lemmas.set(form, line.split(" ")[0]);

function stem(word: string): string {
  const known = lemmas.get(word);
  if (known) return known;
  let w = word.replace(/'s$/, "");
  if (w.length > 4) w = w.replace(/ies$|ied$/, "y").replace(/(ss|sh|ch|x|z)es$/, "$1");
  if (w.length > 3) w = w.replace(/([^s])s$/, "$1");
  if (w.length > 5) w = w.replace(/ing$/, "");
  if (w.length > 4) w = w.replace(/ed$/, "").replace(/(ly|er|est)$/, "");
  // Doubled and dropped letters: stopped → stop, making → mak ← make.
  return w.replace(/([^aeiousl])\1$/, "$1").replace(/e$/, "").replace(/i$/, "y");
}

const wordsIn = (text: string) =>
  text
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/\([^)]*\)/g, " ")
    .split(/[^a-z']+/)
    .filter(Boolean);

/** Small words a gloss can have that its translation may not. */
const fillers = new Set(["to", "a", "an", "the", "of", "one's", "something", "someone"]);

/** Whether the translation has every word of one of these glosses, in any form. */
export function usesGloss(translation: string, glosses: string[]): boolean {
  const said = new Set(wordsIn(translation).map(stem));
  return glosses.some((g) => {
    const all = wordsIn(g);
    const content = all.filter((w) => !fillers.has(w));
    const wanted = content.length ? content : all;
    return wanted.length > 0 && wanted.every((w) => said.has(stem(w)));
  });
}
