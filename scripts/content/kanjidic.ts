import { all, allWithAttrs, first } from "./xml";

export interface KanjidicEntry {
  literal: string;
  strokes: number;
  freq: number | null;
  radical: number;
  on: string[];
  kun: string[];
  meanings: string[];
}

/** Parses KANJIDIC2, keeping only the wanted characters. */
export function parseKanjidic(xml: string, wanted: Set<string>): Map<string, KanjidicEntry> {
  const out = new Map<string, KanjidicEntry>();
  let from = 0;
  for (;;) {
    const start = xml.indexOf("<character>", from);
    if (start < 0) break;
    const end = xml.indexOf("</character>", start);
    from = end + 12;
    const block = xml.slice(start, end);
    const literal = first(block, "literal")!;
    if (!wanted.has(literal)) continue;
    const readings = allWithAttrs(block, "reading");
    const freq = first(block, "freq");
    out.set(literal, {
      literal,
      strokes: Number(first(block, "stroke_count")),
      freq: freq ? Number(freq) : null,
      radical: Number(allWithAttrs(block, "rad_value").find((r) => r.attrs.rad_type === "classical")!.text),
      on: readings.filter((r) => r.attrs.r_type === "ja_on").map((r) => r.text),
      kun: readings.filter((r) => r.attrs.r_type === "ja_kun").map((r) => r.text),
      // English meanings have no m_lang attribute.
      meanings: allWithAttrs(block, "meaning").filter((m) => !m.attrs.m_lang).map((m) => m.text),
    });
  }
  return out;
}

export { all };
