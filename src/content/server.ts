/**
 * Reading the static content files while pages are prerendered. Cached, so
 * each file is parsed once per build worker.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import cardIndexJson from "../../public/content/card-index.json";
import {
  exampleLevels,
  jlptLevels,
  type CardIndex,
  type GrammarPoint,
  type JlptLevel,
  type KanjiEntry,
  type StrokeOrder,
  type VocabWord,
  type WordExample,
  type WordExamples,
} from "./types";

/** Which words and kanji exist, bundled so unknown pages 404 without touching the disk. */
export const cardIndex = cardIndexJson as CardIndex;

export const kanjiWithPages: ReadonlySet<string> = new Set(jlptLevels.flatMap((l) => [...cardIndex.kanji[l]]));

export const grammarSlugs: readonly string[] = jlptLevels.flatMap((l) => cardIndex.grammar[l]);

/**
 * Each file is parsed once per build worker. Only the small per-page results
 * below are "use cache"d: caching whole files would re-serialise megabytes per page.
 */
const files = new Map<string, Promise<unknown>>();
function readContent<T>(file: string): Promise<T> {
  let p = files.get(file);
  if (!p) {
    p = readFile(path.join(process.cwd(), "public/content", file), "utf8").then((text) => JSON.parse(text));
    files.set(file, p);
  }
  return p as Promise<T>;
}

const vocabLevel = (level: JlptLevel) => readContent<VocabWord[]>(`vocab/${level.toLowerCase()}.json`);
const kanjiLevel = (level: JlptLevel) => readContent<KanjiEntry[]>(`kanji/${level.toLowerCase()}.json`);
const grammarLevel = (level: JlptLevel) =>
  cardIndex.grammar[level].length ? readContent<GrammarPoint[]>(`grammar/${level.toLowerCase()}.json`) : Promise.resolve([]);
const strokesLevel = (level: JlptLevel) => readContent<Record<string, StrokeOrder>>(`strokes/${level.toLowerCase()}.json`);
const kanjiExamplesLevel = (level: JlptLevel) => readContent<WordExamples>(`examples/kanji/${level.toLowerCase()}.json`);

export function kanjiLevelOf(literal: string): JlptLevel | null {
  return jlptLevels.find((l) => cardIndex.kanji[l].includes(literal)) ?? null;
}

/** The words, kanji or Grammar Points of one JLPT Level as Lesson previews: labels only. */
export async function levelLabels(section: "vocab" | "kanji" | "grammar", level: JlptLevel): Promise<string[]> {
  "use cache";
  if (section === "grammar") return (await grammarLevel(level)).map((g) => g.title);
  return section === "vocab" ? (await vocabLevel(level)).map((w) => w.word) : (await kanjiLevel(level)).map((k) => k.literal);
}

/** Every Grammar Point's title and meaning, for the Section's index. */
export async function grammarList(): Promise<Pick<GrammarPoint, "slug" | "title" | "meaning" | "level">[]> {
  "use cache";
  const out = [];
  for (const level of jlptLevels) for (const g of await grammarLevel(level)) out.push({ slug: g.slug, title: g.title, meaning: g.meaning, level });
  return out;
}

export async function grammarPoint(slug: string): Promise<GrammarPoint | null> {
  "use cache";
  const level = jlptLevels.find((l) => cardIndex.grammar[l].includes(slug));
  if (!level) return null;
  return (await grammarLevel(level)).find((g) => g.slug === slug) ?? null;
}

export interface KanjiPageData {
  kanji: KanjiEntry;
  example: WordExample | null;
  strokes: StrokeOrder | null;
  /** Common words written with it, easiest JLPT Level first. */
  words: VocabWord[];
}

export async function kanjiPage(literal: string): Promise<KanjiPageData | null> {
  "use cache";
  const level = kanjiLevelOf(literal);
  if (!level) return null;
  const kanji = (await kanjiLevel(level)).find((k) => k.literal === literal);
  if (!kanji) return null;
  const example = exampleLevels.includes(level) ? ((await kanjiExamplesLevel(level))[literal] ?? null) : null;
  const strokes = (await strokesLevel(level))[literal] ?? null;
  const words: VocabWord[] = [];
  for (const l of jlptLevels) {
    for (const w of await vocabLevel(l)) {
      if (w.word.includes(literal)) words.push(w);
      if (words.length >= 12) break;
    }
    if (words.length >= 12) break;
  }
  return { kanji, example, strokes, words };
}
