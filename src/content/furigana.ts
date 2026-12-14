/**
 * Splits a written word into pieces, each kanji paired with the part of the
 * reading it carries, e.g. 勝つ/かつ → [勝|か][つ]. Used for furigana and to
 * find which reading of a kanji is used most.
 */
import { isKanji, toHiragana } from "./japanese";

export interface FuriganaSegment {
  text: string;
  /** Reading in hiragana; absent for kana segments. */
  reading?: string;
}

/** Readings a kanji can take inside a word: the base form plus sound changes. */
export function readingVariants(base: string): string[] {
  const out = new Set([base]);
  const voiced: Record<string, string[]> = {
    か: ["が"], き: ["ぎ"], く: ["ぐ"], け: ["げ"], こ: ["ご"],
    さ: ["ざ"], し: ["じ"], す: ["ず"], せ: ["ぜ"], そ: ["ぞ"],
    た: ["だ"], ち: ["ぢ", "じ"], つ: ["づ", "ず"], て: ["で"], と: ["ど"],
    は: ["ば", "ぱ"], ひ: ["び", "ぴ"], ふ: ["ぶ", "ぷ"], へ: ["べ", "ぺ"], ほ: ["ぼ", "ぽ"],
  };
  const first = base[0];
  for (const v of voiced[first] ?? []) out.add(v + base.slice(1));
  // Gemination: 学(がく) + 校 → がっこう
  if (base.length > 1 && "つくちき".includes(base.at(-1)!)) {
    for (const r of [...out]) out.add(r.slice(0, -1) + "っ");
  }
  return [...out];
}

type Token = { kind: "kanji"; char: string } | { kind: "kana"; text: string };

function tokenize(word: string): Token[] {
  const tokens: Token[] = [];
  for (const char of word) {
    if (isKanji(char)) tokens.push({ kind: "kanji", char });
    else {
      const last = tokens.at(-1);
      if (last?.kind === "kana") last.text += char;
      else tokens.push({ kind: "kana", text: char });
    }
  }
  return tokens;
}

/**
 * @param readingsOf base readings (hiragana, no okurigana) for each kanji
 * @returns segments, or null if the reading can't be split kanji by kanji
 *   (e.g. 今日/きょう, whose reading belongs to the whole word)
 */
export function alignFurigana(
  word: string,
  reading: string,
  readingsOf: (kanji: string) => string[],
): FuriganaSegment[] | null {
  const tokens = tokenize(word);
  const target = toHiragana(reading);

  const candidates = (i: number): string[] => {
    const t = tokens[i] as { kind: "kanji"; char: string };
    // 々 repeats the previous kanji.
    const char = t.char === "々" && i > 0 && tokens[i - 1].kind === "kanji" ? (tokens[i - 1] as { char: string }).char : t.char;
    const bases = t.char === "ヶ" ? ["か", "が", "こ"] : readingsOf(char);
    const all = [...new Set(bases.flatMap(readingVariants))];
    return all.sort((a, b) => b.length - a.length);
  };

  const solve = (i: number, pos: number): FuriganaSegment[] | null => {
    if (i === tokens.length) return pos === target.length ? [] : null;
    const t = tokens[i];
    if (t.kind === "kana") {
      const text = toHiragana(t.text);
      // ー and other marks in the word that the reading spells out are skipped over.
      if (!target.startsWith(text, pos)) return null;
      const rest = solve(i + 1, pos + text.length);
      return rest && [{ text: t.text }, ...rest];
    }
    for (const r of candidates(i)) {
      if (!target.startsWith(r, pos)) continue;
      const rest = solve(i + 1, pos + r.length);
      if (rest) return [{ text: t.char, reading: r }, ...rest];
    }
    return null;
  };

  return solve(0, 0);
}
