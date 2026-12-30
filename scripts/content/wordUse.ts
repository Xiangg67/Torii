/**
 * Finding the vocab words in Japanese sentences, to count how often each one is
 * used and to pick its Example Sentence. Counts come from Tatoeba: JMdict's own
 * frequency tags come from newspapers, which put 外国人 near the top and これ,
 * 食べる and 私 near the bottom: the wrong order to learn in.
 */
import { hasKanji } from "../../src/content/japanese";
import type { Tok } from "./grammarEngine";

export interface UsedWord {
  id: number;
  word: string;
  reading: string;
  otherReadings: string[];
  otherForms: string[];
}

/** Where a word stands in a split sentence. */
export interface WordSpot<W> {
  start: number;
  /** How many kuromoji words it covers. */
  length: number;
  /** The words it could be: more than one when they're spelled the same (the two いる). */
  words: W[];
}

export type FindWords<W> = (toks: Tok[]) => WordSpot<W>[];

/** Longest run of kuromoji words looked up as one entry (お母さん, 一つ, 映画館). */
const MAX_SPAN = 5;

/** Grammar, not vocabulary: particles, auxiliaries, and the いる of 〜ている. */
function isFunctionWord(t: Tok): boolean {
  if (t.pos === "助詞" || t.pos === "助動詞" || t.pos === "記号") return true;
  return t.d1 === "非自立" && (t.pos === "動詞" || t.pos === "形容詞");
}

/** Prepares a search for these words. Each stretch of a sentence is matched once, longest word first. */
export function wordFinder<W extends UsedWord>(words: W[]): FindWords<W> {
  const byForm = new Map<string, W[]>();
  for (const w of words) for (const form of new Set([w.word, ...w.otherForms])) byForm.set(form, [...(byForm.get(form) ?? []), w]);

  /** The words these tokens could be, going by spelling and then reading. */
  function matches(toks: Tok[]): W[] {
    const last = toks[toks.length - 1];
    const single = toks.length === 1;
    // A listed form of another word: ください, from くださる.
    if (single && last.s.length > 1 && last.s !== last.base && last.pos === "動詞") {
      const itself = byForm.get(last.s)?.filter((w) => !hasKanji(w.word) && w.word === last.s);
      if (itself?.length) return itself;
    }
    if (single && isFunctionWord(last)) return [];
    const start = toks.slice(0, -1).map((t) => t.s).join("");
    const base = last.base && last.base !== "*" ? last.base : last.s;
    const form = start + base;
    const found = byForm.get(form);
    if (!found || !hasKanji(form)) return found ?? [];
    const read = toks.map((t) => t.reading).join("");
    // A conjugated word's reading only shares its beginning with the dictionary form's.
    const same = found.filter((w) =>
      [w.reading, ...w.otherReadings].some((r) => (last.s === base ? r === read : r[0] === read[0])),
    );
    if (same.length) return same;
    // One candidate read some other way (来た for 来る, 五日 as ごにち), but not a suffix (the じん of
    // 日本人 isn't ひと) or a phrase with a particle (今日 + は isn't こんにちは).
    if (found.length > 1 || (single ? last.d1 === "接尾" : toks.some(isFunctionWord))) return [];
    return found;
  }

  return (toks) => {
    const spots: WordSpot<W>[] = [];
    for (let i = 0; i < toks.length; ) {
      let step = 1;
      for (let n = Math.min(MAX_SPAN, toks.length - i); n >= 1; n--) {
        const found = matches(toks.slice(i, i + n));
        if (!found.length) continue;
        spots.push({ start: i, length: n, words: found });
        step = n;
        break;
      }
      i += step;
    }
    return spots;
  };
}

/** Times each word appears in the sentences, by its ID. Words that never appear are left out. */
export function countWordUse(words: UsedWord[], sentences: Iterable<Tok[]>): Map<number, number> {
  const find = wordFinder(words);
  const counts = new Map<number, number>();
  for (const toks of sentences) for (const { words: found } of find(toks)) for (const w of found) counts.set(w.id, (counts.get(w.id) ?? 0) + 1);
  return counts;
}
