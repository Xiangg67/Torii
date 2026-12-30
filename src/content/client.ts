/** Fetching the static content files in the browser, each once per page load. */
import { isVocab, type LessonItem } from "@/study/lessons";
import { itemOf } from "@/study/reviewQueue";
import {
  exampleLevels,
  type CardId,
  type CardIndex,
  type GrammarPoint,
  type JlptLevel,
  type KanjiEntry,
  type VocabWord,
  type WordExample,
  type WordExamples,
} from "./types";

const cache = new Map<string, Promise<unknown>>();

function getJson<T>(url: string): Promise<T> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p as Promise<T>;
}

export const fetchCardIndex = () => getJson<CardIndex>("/content/card-index.json");
export const fetchVocab = (level: JlptLevel) => getJson<VocabWord[]>(`/content/vocab/${level.toLowerCase()}.json`);
export const fetchKanji = (level: JlptLevel) => getJson<KanjiEntry[]>(`/content/kanji/${level.toLowerCase()}.json`);
/** Real English words, so a typed one isn't taken for a typo of another. Marking still works without them. */
export const fetchEnglishWords = (): Promise<ReadonlySet<string>> =>
  getJson<string[]>("/content/english-words.json").then(
    (words) => new Set(words),
    () => new Set(),
  );
export const fetchGrammar = (level: JlptLevel) => getJson<GrammarPoint[]>(`/content/grammar/${level.toLowerCase()}.json`);

export type ExampleSection = "vocab" | "kanji";

/** The Example Sentence of a word (by JMdict ID) or kanji. Null if it has none or can't be loaded: studying goes on without it. */
export async function fetchExample(section: ExampleSection, level: JlptLevel, key: string): Promise<WordExample | null> {
  if (!exampleLevels.includes(level)) return null;
  try {
    return (await getJson<WordExamples>(`/content/examples/${section}/${level.toLowerCase()}.json`))[key] ?? null;
  } catch {
    return null;
  }
}

/** The word, kanji or Grammar Point behind each Card, fetching only the JLPT Levels needed. */
export async function fetchItemsForCards(ids: CardId[]): Promise<Map<CardId, LessonItem>> {
  const index = await fetchCardIndex();
  const vocabIds = new Set<number>();
  const kanji = new Set<string>();
  const grammar = new Set<string>();
  for (const id of ids) {
    const [section, key] = id.split(":");
    if (section === "vocab") vocabIds.add(Number(key));
    else if (section === "kanji") kanji.add(key);
    else if (section === "grammar") grammar.add(key);
  }
  const levels = Object.keys(index.vocab) as JlptLevel[];
  const files: Promise<LessonItem[]>[] = [];
  for (const level of levels) {
    if (index.vocab[level].some((id) => vocabIds.has(id))) files.push(fetchVocab(level));
    if ([...index.kanji[level]].some((ch) => kanji.has(ch))) files.push(fetchKanji(level));
    if (index.grammar[level].some((slug) => grammar.has(slug))) files.push(fetchGrammar(level));
  }
  const byItem = new Map<string, LessonItem>();
  for (const items of await Promise.all(files)) for (const item of items) byItem.set(item.id, item);
  const out = new Map<CardId, LessonItem>();
  for (const id of ids) {
    const item = byItem.get(itemOf(id));
    if (item) out.set(id, item);
  }
  return out;
}

export { isVocab };
