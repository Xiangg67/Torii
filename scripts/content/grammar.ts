/**
 * Grammar Points with Example Sentences from Tatoeba (CC BY 2.0 FR).
 * The explanations live in content/grammar; this file finds each point's
 * sentences and turns them into published content.
 */
import { grammarSources } from "../../content/grammar";
import type { GrammarSource } from "../../content/grammar/source";
import { grammarCardId } from "../../src/content/cardIds";
import { isKanji } from "../../src/content/japanese";
import { jlptLevels, type ExampleSentence, type GrammarPoint, type JlptLevel } from "../../src/content/types";
import { pickExamples, sentenceFinder, type Candidate, type Tok, type Tokenize } from "./grammarEngine";
import { levelLimits, suitsLevel } from "./grammarLevels";
import { sha256, sources } from "./sources";
import { loadBz2Text, nativeSpeakers, parseLinks, parseSentences } from "./tatoeba";

/** Examples kept per Grammar Point: one per review, cycling. */
const EXAMPLES_PER_POINT = 8;

export type KanjiByLevel = Record<JlptLevel, ReadonlySet<string>>;

const titleKanji = (list: GrammarSource[]) => list.flatMap((g) => [...g.title].filter(isKanji));

export interface Corpus {
  /** Every Japanese sentence, split into words. */
  sentences: Tok[][];
  /** Those with an English translation. */
  candidates: Candidate[];
}

/** Tatoeba, read and split into words once for the whole build. */
export async function loadCandidates(tokenize: Tokenize, hashes: Record<string, string> = {}): Promise<Corpus> {
  const text = async (s: (typeof sources.tatoeba)[keyof typeof sources.tatoeba]) => {
    const t = await loadBz2Text(s);
    hashes[s.file] = sha256(t);
    return t;
  };
  const jpn = parseSentences(await text(sources.tatoeba.jpn));
  const eng = parseSentences(await text(sources.tatoeba.eng));
  const links = parseLinks(await text(sources.tatoeba.links));
  const natives = nativeSpeakers(await text(sources.tatoeba.userLanguages), "jpn");

  const sentences: Tok[][] = [];
  const candidates: Candidate[] = [];
  for (const s of jpn.values()) {
    const toks = tokenize(s.text);
    sentences.push(toks);
    const translations = (links.get(s.id) ?? []).map((id) => eng.get(id)).filter((e) => e !== undefined);
    if (!translations.length) continue;
    // The plainest translation: shortest, then oldest.
    const en = translations.sort((a, b) => a.text.length - b.text.length || a.id - b.id)[0];
    candidates.push({ id: s.id, text: s.text, author: s.author, native: natives.has(s.author), toks, en });
  }
  return { sentences, candidates };
}

/** The sentences one JLPT Level's Grammar Points choose from. */
export function levelCandidates(level: JlptLevel, list: GrammarSource[], candidates: Candidate[], kanji: KanjiByLevel) {
  const limits = levelLimits[level];
  const taught = new Set(limits.kanji.flatMap((l) => [...kanji[l]]));
  // A point's own kanji (一番, 前に) are fair game even when they're taught later.
  const withTitles = new Set([...taught, ...titleKanji(list)]);
  return { taught, candidates: candidates.filter((c) => suitsLevel(c.text, limits, withTitles)) };
}

export function examplesFor(level: JlptLevel, g: GrammarSource, candidates: Candidate[], taught: ReadonlySet<string>): ExampleSentence[] {
  const { idealLength, longEnglish, harderKanji } = levelLimits[level];
  return pickExamples(g, candidates, new Set([...taught, ...titleKanji([g])]), { count: EXAMPLES_PER_POINT, idealLength, longEnglish, harderKanji });
}

export function buildGrammar(kanji: KanjiByLevel, corpus: Corpus, note: (line: string) => void): GrammarPoint[] {
  const points: GrammarPoint[] = [];
  const empty: string[] = [];
  for (const level of jlptLevels) {
    const list = grammarSources[level];
    const { taught, candidates } = levelCandidates(level, list, corpus.candidates, kanji);
    const { maxLength, kanji: from, harderKanji } = levelLimits[level];
    const range = from.length > 1 ? `${from[0]}–${from[from.length - 1]}` : from[0];
    note(`${level}: ${candidates.length} of ${corpus.sentences.length} Tatoeba sentences are at most ${maxLength} characters and use ${range} kanji${harderKanji ? ` (and at most ${harderKanji} harder)` : ""}`);
    const find = sentenceFinder(candidates);
    list.forEach((g, rank) => {
      const examples = examplesFor(level, g, find(g), taught);
      if (examples.length === 0) empty.push(g.slug);
      else if (examples.length < 3) note(`${level}: ${g.slug} has only ${examples.length} Example Sentence${examples.length === 1 ? "" : "s"}`);
      const id = grammarCardId(g.slug);
      points.push({
        id,
        slug: g.slug,
        level,
        rank,
        title: g.title,
        meaning: g.meaning,
        formation: g.formation,
        explanation: g.explanation,
        notes: g.notes ?? [],
        status: "draft",
        examples,
        cards: { grammar: id },
      });
    });
  }
  // A Grammar Card is an Example Sentence, so a point without one can't be studied.
  if (empty.length) throw new Error(`Grammar Points without any Example Sentence: ${empty.join(", ")}`);
  return points;
}
