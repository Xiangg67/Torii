import type { Sense } from "../../src/content/types";
import { all, allWithAttrs, blocks, first } from "./xml";

export interface JmdictForm {
  text: string;
  /** Priority tags such as news1, ichi1, nf12. */
  pri: string[];
  /** Info tags such as rK (rarely used kanji form), ik (irregular kana). */
  inf: string[];
}

export interface JmdictEntry {
  id: number;
  kanji: JmdictForm[];
  readings: JmdictForm[];
  senses: Sense[];
}

/** Parses JMdict_e, keeping only the entries whose IDs are wanted. */
export function parseJmdict(xml: string, wanted: Set<number>): Map<number, JmdictEntry> {
  const out = new Map<number, JmdictEntry>();
  let from = 0;
  for (;;) {
    const start = xml.indexOf("<entry>", from);
    if (start < 0) break;
    const end = xml.indexOf("</entry>", start);
    from = end + 8;
    const seqStart = xml.indexOf("<ent_seq>", start) + 9;
    const id = Number(xml.slice(seqStart, xml.indexOf("</ent_seq>", seqStart)));
    if (!wanted.has(id)) continue;
    out.set(id, parseEntry(xml.slice(start, end)));
  }
  return out;
}

export function parseEntry(entry: string): JmdictEntry {
  const id = Number(first(entry, "ent_seq"));
  const kanji = blocks(entry, "k_ele").map((b) => ({ text: first(b, "keb")!, pri: all(b, "ke_pri"), inf: all(b, "ke_inf") }));
  const readings = blocks(entry, "r_ele").map((b) => ({ text: first(b, "reb")!, pri: all(b, "re_pri"), inf: all(b, "re_inf") }));
  const senses: Sense[] = [];
  let pos: string[] = [];
  for (const b of blocks(entry, "sense")) {
    const own = all(b, "pos");
    // In JMdict a sense with no <pos> takes the previous sense's.
    if (own.length) pos = own;
    const glosses = allWithAttrs(b, "gloss")
      .filter((g) => !g.attrs["xml:lang"] || g.attrs["xml:lang"] === "eng")
      .map((g) => g.text);
    senses.push({ pos, misc: all(b, "misc"), glosses: { en: glosses } });
  }
  return { id, kanji, readings, senses };
}

/**
 * Frequency score for a form: lower is more common.
 * nfXX ranks the top 24,000 words in bands of 500; the other tags are coarser.
 */
export function frequencyScore(pri: string[]): number {
  const nf = pri.find((p) => p.startsWith("nf"));
  if (nf) return Number(nf.slice(2));
  if (pri.some((p) => /^(news1|ichi1|spec1|gai1)$/.test(p))) return 30;
  if (pri.some((p) => /^(news2|ichi2|spec2|gai2)$/.test(p))) return 45;
  return 60;
}

/**
 * Every common written form in JMdict (one with a priority tag) with its common
 * reading: about 20,000 pairs, used to see which reading of a kanji is used most.
 */
export function commonWordPairs(xml: string): { word: string; reading: string }[] {
  const out: { word: string; reading: string }[] = [];
  let from = 0;
  for (;;) {
    const start = xml.indexOf("<entry>", from);
    if (start < 0) break;
    const end = xml.indexOf("</entry>", start);
    from = end + 8;
    const block = xml.slice(start, end);
    if (!block.includes("<ke_pri>")) continue;
    const e = parseEntry(block);
    const reading = e.readings.find((r) => r.pri.length > 0 && !r.inf.length) ?? e.readings[0];
    for (const k of e.kanji) if (k.pri.length && !k.inf.length) out.push({ word: k.text, reading: reading.text });
  }
  return out;
}
