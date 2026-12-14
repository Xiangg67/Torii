/** Component radicals (KRADFILE) and stroke order (KanjiVG) for kanji pages. */
import { unzipSync } from "fflate";

/** KRADFILE lines look like "亜 : ｜ 一 口"; # starts a comment. */
export function parseKradfile(text: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const [kanji, parts] = line.split(" : ");
    if (kanji && parts) out.set(kanji.trim(), parts.trim().split(/\s+/));
  }
  return out;
}

export function readKradzip(zip: Uint8Array): Map<string, string[]> {
  const files = unzipSync(zip, { filter: (f) => f.name === "kradfile" || f.name === "kradfile2" });
  const decoder = new TextDecoder("euc-jp");
  const out = new Map<string, string[]>();
  for (const name of ["kradfile", "kradfile2"]) {
    for (const [k, v] of parseKradfile(decoder.decode(files[name]))) if (!out.has(k)) out.set(k, v);
  }
  return out;
}

import type { StrokeOrder } from "../../src/content/types";

/** Reads one KanjiVG file. */
export function parseKanjiVg(svg: string): StrokeOrder {
  const strokes = [...svg.matchAll(/<path id="kvg:[0-9a-f]+-s(\d+)"[^>]*\sd="([^"]+)"/g)]
    .map((m) => ({ n: Number(m[1]), d: m[2] }))
    .sort((a, b) => a.n - b.n);
  const numbers = [...svg.matchAll(/<text transform="matrix\(1 0 0 1 ([\d.]+) ([\d.]+)\)">(\d+)<\/text>/g)]
    .sort((a, b) => Number(a[3]) - Number(b[3]))
    .map((m) => [Number(m[1]), Number(m[2])] as [number, number]);
  return { paths: strokes.map((s) => s.d), numbers };
}

/** Stroke order for the wanted kanji (the main form, not Kaisho or other variants). */
export function readKanjiVg(zip: Uint8Array, wanted: Set<string>): Map<string, StrokeOrder> {
  const names = new Map([...wanted].map((k) => [`kanji/${k.codePointAt(0)!.toString(16).padStart(5, "0")}.svg`, k]));
  const files = unzipSync(zip, { filter: (f) => names.has(f.name) });
  const out = new Map<string, StrokeOrder>();
  const decoder = new TextDecoder();
  for (const [name, bytes] of Object.entries(files)) out.set(names.get(name)!, parseKanjiVg(decoder.decode(bytes)));
  return out;
}
