import { alignFurigana, readingVariants } from "../../src/content/furigana";
import { toHiragana } from "../../src/content/japanese";
import type { ReadingKind } from "../../src/content/types";

export interface BaseReading {
  kana: string;
  kind: ReadingKind;
}

/** A kanji's readings as they appear inside words: hiragana, no okurigana or affix marks. */
export function baseReadings(on: string[], kun: string[]): BaseReading[] {
  const out: BaseReading[] = [];
  const add = (kana: string, kind: ReadingKind) => {
    if (kana && !out.some((r) => r.kana === kana)) out.push({ kana, kind });
  };
  for (const r of on) add(toHiragana(r.replace(/-/g, "")), "on");
  for (const r of kun) add(r.split(".")[0].replace(/-/g, ""), "kun");
  return out;
}

/**
 * The reading a kanji's reading Card tests: the one its JLPT words use most.
 * Ties go to the on'yomi, which KANJIDIC2 lists first. An override wins.
 */
export function chooseMainReading(
  literal: string,
  bases: BaseReading[],
  words: { word: string; reading: string }[],
  readingsOf: (kanji: string) => string[],
  override?: string,
): BaseReading {
  if (override) {
    const hit = bases.find((b) => b.kana === override);
    if (!hit) throw new Error(`Main reading override ${literal}=${override} is not a reading of ${literal}`);
    return hit;
  }
  const tally = new Map<string, number>();
  for (const { word, reading } of words) {
    if (!word.includes(literal)) continue;
    const segments = alignFurigana(word, reading, readingsOf);
    for (const s of segments ?? []) {
      if (s.text !== literal || !s.reading) continue;
      const base = bases.find((b) => readingVariants(b.kana).includes(s.reading!));
      if (base) tally.set(base.kana, (tally.get(base.kana) ?? 0) + 1);
    }
  }
  let best = bases[0];
  for (const b of bases) if ((tally.get(b.kana) ?? 0) > (tally.get(best.kana) ?? 0)) best = b;
  if (!best) throw new Error(`${literal} has no readings`);
  return best;
}
