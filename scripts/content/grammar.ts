/**
 * Grammar Points with Example Sentences from Tatoeba (CC BY 2.0 FR).
 * The explanations live in content/grammar/<level>.ts; this file finds each
 * point's sentences and turns them into published content.
 */
import { n5Grammar, type GrammarSource } from "../../content/grammar/n5";
import { grammarCardId } from "../../src/content/cardIds";
import { isKanji } from "../../src/content/japanese";
import type { GrammarPoint, JlptLevel } from "../../src/content/types";
import { loadTokenizer, pickExamples, type Candidate } from "./grammarEngine";
import { sha256, sources } from "./sources";
import { loadBz2Text, nativeSpeakers, parseLinks, parseSentences } from "./tatoeba";

export const grammarSources: Partial<Record<JlptLevel, GrammarSource[]>> = { N5: n5Grammar };

/** Examples kept per Grammar Point: one per review, cycling. */
const EXAMPLES_PER_POINT = 8;
/** Longer sentences make a Card about reading, not grammar. */
const MAX_LENGTH = 24;

export async function buildGrammar(
  knownKanji: ReadonlySet<string>,
  hashes: Record<string, string>,
  note: (line: string) => void,
): Promise<GrammarPoint[]> {
  const text = async (s: (typeof sources.tatoeba)[keyof typeof sources.tatoeba]) => {
    const t = await loadBz2Text(s);
    hashes[s.file] = sha256(t);
    return t;
  };
  const jpn = parseSentences(await text(sources.tatoeba.jpn));
  const eng = parseSentences(await text(sources.tatoeba.eng));
  const links = parseLinks(await text(sources.tatoeba.links));
  const natives = nativeSpeakers(await text(sources.tatoeba.userLanguages), "jpn");

  // Sentences short enough, in kanji a beginner is likely to know, with an English translation.
  const tokenize = await loadTokenizer();
  const grammarKanji = new Set(
    Object.values(grammarSources).flatMap((list) => list.flatMap((g) => [...g.title].filter(isKanji))),
  );
  const candidates: Candidate[] = [];
  for (const s of jpn.values()) {
    const chars = [...s.text];
    if (chars.length > MAX_LENGTH || chars.length < 4) continue;
    if (chars.some((ch) => isKanji(ch) && !knownKanji.has(ch) && !grammarKanji.has(ch))) continue;
    if (/[A-Za-zＡ-Ｚａ-ｚ0-9０-９「」『』（）()]/.test(s.text)) continue;
    const translations = (links.get(s.id) ?? []).map((id) => eng.get(id)).filter((e) => e !== undefined);
    if (!translations.length) continue;
    // The plainest translation: shortest, then oldest.
    const en = translations.sort((a, b) => a.text.length - b.text.length || a.id - b.id)[0];
    candidates.push({ id: s.id, text: s.text, author: s.author, native: natives.has(s.author), toks: tokenize(s.text), en });
  }
  note(`${candidates.length} of ${jpn.size} Tatoeba sentences are short enough and use N5–N4 kanji`);

  const points: GrammarPoint[] = [];
  for (const [level, list] of Object.entries(grammarSources) as [JlptLevel, GrammarSource[]][]) {
    list.forEach((g, rank) => {
      // A point's own kanji (一番, 前に) are fair game even when they're taught later.
      const known = new Set([...knownKanji, ...[...g.title].filter(isKanji)]);
      const examples = pickExamples(g, candidates, known, EXAMPLES_PER_POINT);
      if (examples.length < 3) note(`${g.slug} has only ${examples.length} Example Sentences`);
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
  return points;
}
