/**
 * Finding Example Sentences for Grammar Points. Sentences are split into
 * words with kuromoji (IPADIC), so a point can say exactly which words it
 * blanks out: the topic particle は, not the は inside はな.
 */
import { counterReading } from "./counterReadings";
import path from "node:path";
import kuromoji from "kuromoji";
import type { FuriganaSegment } from "../../src/content/furigana";
import { hasKanji, isKanji, toHiragana } from "../../src/content/japanese";
import type { ExampleSentence, GrammarAnswer } from "../../src/content/types";
import { root } from "./sources";

export interface Tok {
  /** As written in the sentence. */
  s: string;
  pos: string;
  /** First part-of-speech detail, e.g. 係助詞. */
  d1: string;
  /** Second detail, e.g. 引用 for a quoting と. */
  d2: string;
  /** Dictionary form. */
  base: string;
  /** Reading in hiragana ("" when unknown). */
  reading: string;
  /** Conjugated form, e.g. 連用形. */
  form: string;
  /** The reading was corrected by hand for this sentence, so no general correction applies. */
  fixed?: boolean;
}

export type Tokenize = (text: string) => Tok[];

export async function loadTokenizer(): Promise<Tokenize> {
  const tokenizer = await new Promise<kuromoji.Tokenizer<kuromoji.IpadicFeatures>>((resolve, reject) =>
    kuromoji.builder({ dicPath: path.join(root, "node_modules/kuromoji/dict") }).build((err, t) => (err ? reject(err) : resolve(t))),
  );
  return (text) =>
    tokenizer.tokenize(text).map((t) => ({
      s: t.surface_form,
      pos: t.pos,
      d1: t.pos_detail_1,
      d2: t.pos_detail_2,
      base: t.basic_form,
      reading: t.reading && t.reading !== "*" ? toHiragana(t.reading) : "",
      form: t.conjugated_form,
    }));
}

// ---------- Describing a Grammar Point's words ----------

export type Pred = (t: Tok) => boolean;

/** A particle, optionally of one kind (e.g. 係助詞). */
export const particle = (s: string, kind?: string): Pred => (t) => t.pos === "助詞" && t.s === s && (!kind || t.d1.includes(kind));
/** An auxiliary (助動詞) by dictionary form, optionally as written. */
export const aux = (base: string, s?: string): Pred => (t) => t.pos === "助動詞" && t.base === base && (!s || t.s === s);
export const word = (...surfaces: string[]): Pred => (t) => surfaces.includes(t.s);
export const base = (...forms: string[]): Pred => (t) => forms.includes(t.base);
export const pos = (p: string, d1?: string): Pred => (t) => t.pos === p && (!d1 || t.d1 === d1);
export const any = (...preds: Pred[]): Pred => (t) => preds.some((p) => p(t));
export const all = (...preds: Pred[]): Pred => (t) => preds.every((p) => p(t));
export const not = (p: Pred): Pred => (t) => !p(t);
export const noun: Pred = (t) => t.pos === "名詞" && t.d1 !== "接尾" && t.d1 !== "非自立";
export const verb: Pred = (t) => t.pos === "動詞";
/** Sentence-final punctuation, or the end of the sentence. */
export const END = "END";

export interface Match {
  /** Words that must come right before the blank. */
  before?: Pred[];
  /** The words that are blanked out. */
  blank: (Pred | Pred[])[];
  /** Words that must come right after (END: only punctuation follows). */
  after?: (Pred | typeof END)[];
}

/** Where the blank starts and how many words it covers, for every place the pattern fits. */
export function findMatches(toks: Tok[], m: Match): { start: number; length: number }[] {
  const out: { start: number; length: number }[] = [];
  const before = m.before ?? [];
  for (let start = before.length; start < toks.length; start++) {
    if (!before.every((p, k) => p(toks[start - before.length + k]))) continue;
    let i = start;
    let ok = true;
    for (const step of m.blank) {
      // An array is a choice: the first that fits.
      const p = Array.isArray(step) ? step.find((q) => toks[i] && q(toks[i])) : step;
      if (!p || !toks[i] || !p(toks[i])) {
        ok = false;
        break;
      }
      i++;
    }
    if (!ok) continue;
    const after = m.after ?? [];
    let j = i;
    for (const p of after) {
      if (p === END) {
        if (toks.slice(j).some((t) => t.pos !== "記号")) ok = false;
        break;
      }
      if (!toks[j] || !p(toks[j])) {
        ok = false;
        break;
      }
      j++;
    }
    if (ok) out.push({ start, length: i - start });
  }
  return out;
}

// ---------- Furigana ----------

/** IPADIC prefers some readings Japanese learners rarely meet first, and a few wrong ones. */
const readingFixes: Record<string, string> = {
  日本: "にほん", 日本人: "にほんじん", 日本語: "にほんご",
  夜中: "よなか", この間: "このあいだ", その間: "そのあいだ", 茶葉: "ちゃば", 罰: "ばつ",
};

const isNumber = (t: Tok | undefined) => t?.d1 === "数";

/** Readings that depend on the neighbouring words, by position. */
function contextReadings(toks: Tok[]): (string | undefined)[] {
  const out: (string | undefined)[] = [];
  toks.forEach((t, i) => {
    const previous = toks[i - 1];
    const next = toks[i + 1];
    const after = next?.s ?? "";
    // 何 is なん before a t, d or n sound (何と, 何でも, 何の), except before に.
    if (t.s === "何" && !isNumber(t) && next && /^[たちつてとだぢづでどなぬねの]/.test(next.reading || after)) out[i] = "なん";
    // On its own 他 is ほか; た is for compounds.
    if (t.s === "他" && /^(の|に|は|な|なら|を|でも)$/.test(after)) out[i] = "ほか";
    // 金 is money (かね) unless something is made of it (金の指輪).
    if (t.s === "金" && t.d1 !== "接尾" && (/^[がをはも]$/.test(after) || (after === "の" && /^(ない|無い|ため)$/.test(toks[i + 2]?.s ?? "")))) out[i] = "かね";
    // 間 as "while" or "between" is あいだ; あっという間 and 知らぬ間 keep ま.
    if (t.s === "間" && t.reading === "ま" && previous && previous.base !== "いう" && previous.s !== "ぬ" && (/^(動詞|助動詞|形容詞)$/.test(previous.pos) || /^(の|この|その|て)$/.test(previous.s))) out[i] = "あいだ";
    // 今 before an activity (今仕事中) is いま; こん belongs to 今学期.
    if (t.s === "今" && t.pos === "接頭詞" && next?.d1 === "サ変接続") out[i] = "いま";
    // 年に二回 is ねんに.
    if (t.s === "年" && after === "に" && isNumber(toks[i + 2])) out[i] = "ねん";
    if (t.s === "怒り" && after === "っぽい") out[i] = "おこり";
    if (t.s === "辺" && previous?.pos === "連体詞") out[i] = "へん";
    if (t.s === "方" && previous?.s === "婦人") out[i] = "がた";
    if (t.s === "淹" && /^れ/.test(after)) out[i] = "い";
    if (t.s === "小屋" && previous?.pos === "名詞") out[i] = "ごや";
    if (t.s === "中" && t.d1 === "接尾" && previous?.s === "日") out[i] = "じゅう";
    if (t.s === "十分" && /^(間|後|前)$/.test(after)) out[i] = "じゅっぷん";

    if (!previous || !isNumber(previous) || !(t.d1 === "接尾" || /^[百千]$/.test(t.s))) return;
    let first = i - 1;
    while (first > 0 && isNumber(toks[first - 1])) first--;
    const number = toks.slice(first, i).map((x) => x.s).join("");
    const afterMonth = first > 0 && toks[first - 1].s.endsWith("月");
    const fixed = counterReading(number, t.s, t.reading, afterMonth);
    if (fixed.number && previous.reading) out[i - 1] = fixed.number;
    if (fixed.counter) out[i] = fixed.counter;
    if (fixed.beforeNumber && i - 2 >= first) out[i - 2] = fixed.beforeNumber;
  });
  return out;
}

/** The words with their readings corrected in context. `fixes`: corrections for this sentence, by word. */
export function withReadings(toks: Tok[], fixes: Record<string, string> = {}): Tok[] {
  const context = contextReadings(toks);
  return toks.map((t, i) => {
    const reading = fixes[t.s] ?? context[i] ?? readingFixes[t.s];
    return reading ? { ...t, reading, ...(fixes[t.s] ? { fixed: true } : {}) } : t;
  });
}

/** One word as furigana segments: kana around the kanji is split off, e.g. 飲ん/のん → [飲|の][ん]. */
export function tokenSegments(t: Tok): FuriganaSegment[] {
  if (![...t.s].some(isKanji) || !t.reading) return [{ text: t.s }];
  const reading = t.s === "後" && t.d1 === "非自立" ? "あと" : ((t.fixed ? undefined : readingFixes[t.s]) ?? t.reading);
  const text = [...t.s];
  const read = [...reading];
  let head = 0;
  while (head < text.length && !isKanji(text[head]) && toHiragana(text[head]) === read[head]) head++;
  let tail = 0;
  while (
    tail < text.length - head &&
    !isKanji(text[text.length - 1 - tail]) &&
    toHiragana(text[text.length - 1 - tail]) === read[read.length - 1 - tail]
  )
    tail++;
  const out: FuriganaSegment[] = [];
  if (head) out.push({ text: text.slice(0, head).join("") });
  out.push({ text: text.slice(head, text.length - tail).join(""), reading: read.slice(head, read.length - tail).join("") });
  if (tail) out.push({ text: text.slice(text.length - tail).join("") });
  return out;
}

export function segmentsOf(toks: Tok[]): FuriganaSegment[] {
  // Merge neighbouring kana so the data stays small.
  const out: FuriganaSegment[] = [];
  for (const seg of toks.flatMap(tokenSegments)) {
    const last = out[out.length - 1];
    if (last && !last.reading && !seg.reading) last.text += seg.text;
    else out.push({ ...seg });
  }
  return out;
}

// ---------- Picking sentences ----------

export interface Candidate {
  id: number;
  text: string;
  author: string;
  native: boolean;
  toks: Tok[];
  en: { id: number; text: string; author: string };
}

/** Finds the sentences a point could use without trying its pattern on every one. */
export type SentenceFinder = (point: PointSource) => Candidate[];

/**
 * Lists the sentences each different word appears in. A pattern can only fit a sentence
 * holding a word that suits its first blank, and there are far fewer words than sentences.
 */
export function sentenceFinder(candidates: Candidate[]): SentenceFinder {
  const words = new Map<string, { tok: Tok; at: number[] }>();
  candidates.forEach((c, n) => {
    for (const tok of c.toks) {
      const key = Object.values(tok).join("\t");
      const word = words.get(key);
      if (!word) words.set(key, { tok, at: [n] });
      else if (word.at[word.at.length - 1] !== n) word.at.push(n);
    }
  });
  return (point) => {
    const found = new Set<number>();
    for (const { blank } of Array.isArray(point.match) ? point.match : [point.match]) {
      const first = Array.isArray(blank[0]) ? blank[0] : [blank[0]];
      for (const { tok, at } of words.values()) if (first.some((p) => p(tok))) for (const n of at) found.add(n);
    }
    return [...found].map((n) => candidates[n]);
  };
}

export interface PointSource {
  /** One pattern, or several alternatives (e.g. じゃありません and ではありません). */
  match: Match | Match[];
  /** Anything else the whole sentence must have. */
  require?: (toks: Tok[]) => boolean;
  /** The pattern may fit more than once (〜たり〜たり); blank the first. */
  firstMatch?: boolean;
  /** Wrong options (the first three that differ from the answer). "{te}" becomes て or で to agree with the answer. */
  choices: string[] | ((answer: Tok[], sentence: Tok[]) => string[]);
  /**
   * Other answers a Learner may type that are just as right, by the answer they
   * replace: { しかない: ["ほかない"] }. A Tatoeba sentence ID in place of the
   * answer gives that sentence its own list ([]: only its own words fit). Give
   * kanji their reading: "契機[けいき]に". Never list a wrong option.
   */
  accept?: Record<string | number, string[]>;
  /** The English translation must match, e.g. /\b(too|also)\b/i for も. */
  en?: RegExp;
  /**
   * Tatoeba sentence IDs chosen by hand, best first. The pattern must still
   * find the blank, but `en` and `require` don't apply. Others fill any gap.
   */
  prefer?: number[];
  /** Corrects a wrong reading (furigana) in one sentence: { 143522: { 行っ: "おこなっ" } }, by word as split. */
  readings?: Record<number, Record<string, string>>;
  /** Tatoeba sentence IDs never to use: a lookalike, a poor translation or wrong furigana. */
  skip?: number[];
}

/** "契機[けいき]に" → 契機に, read けいきに. */
export function parseAnswer(text: string): GrammarAnswer {
  const kana = toHiragana(text.replace(/([\p{Script=Han}々]+)\[([^\]]+)\]/gu, "$2"));
  if (/[[\]]/.test(kana) || hasKanji(kana)) throw new Error(`Accepted answer ${text} needs a reading for its kanji, e.g. 契機[けいき]に`);
  return { written: text.replace(/\[[^\]]*\]/g, ""), kana };
}

/** The other answers a point accepts in one sentence. */
export const acceptedFor = (point: Pick<PointSource, "accept">, id: number, answer: string): GrammarAnswer[] =>
  (point.accept?.[id] ?? point.accept?.[answer] ?? []).map(parseAnswer);

export function exampleFrom(
  c: Candidate,
  start: number,
  length: number,
  choices: string[],
  { readings, accept }: Pick<PointSource, "readings" | "accept"> = {},
): ExampleSentence {
  const toks = withReadings(c.toks, readings?.[c.id]);
  const answerToks = toks.slice(start, start + length);
  const accepted = acceptedFor({ accept }, c.id, answerToks.map((t) => t.s).join(""));
  return {
    id: c.id,
    before: segmentsOf(toks.slice(0, start)),
    answer: segmentsOf(answerToks),
    after: segmentsOf(toks.slice(start + length)),
    answerKana: segmentsOf(answerToks).map((seg) => seg.reading ?? toHiragana(seg.text)).join(""),
    ...(accepted.length ? { accept: accepted } : {}),
    choices,
    en: c.en.text,
    enId: c.en.id,
    author: c.author,
    enAuthor: c.en.author,
    native: c.native,
  };
}

export function choicesFor(point: PointSource, answer: Tok[], sentence: Tok[] = answer): string[] {
  const answerText = answer.map((t) => t.s).join("");
  const te = answerText.startsWith("で") ? "で" : "て";
  const raw = typeof point.choices === "function" ? point.choices(answer, sentence) : point.choices;
  return [...new Set(raw.map((c) => c.replaceAll("{te}", te)))].filter((c) => c !== answerText).slice(0, 3);
}

/** Topics a beginners' course has no need to drill. Tatoeba has a few. */
export const unsuitable =
  /\b(sex\w*|masturbat\w*|porn\w*|naked|nude|penis|vagina|breasts?|orgasm\w*|condoms?|fuck\w*|shit\w*|bitch\w*|bastard|kill(s|ed|ing)?|murder\w*|suicide|rape\w*|drugs?|cocaine|nazis?|gay|lesbian|whores?|slut)\b/i;

/** How many different kanji in a sentence aren't in a set. */
export const unknownKanji = (text: string, known: ReadonlySet<string>) =>
  new Set([...text].filter((ch) => isKanji(ch) && !known.has(ch))).size;

export interface PickOptions {
  count?: number;
  /** How many kanji outside `knownKanji` a sentence may have. Each one counts against it. */
  harderKanji?: number;
  /** The sentence length that suits the JLPT Level best, in characters. */
  idealLength?: number;
  /** A longer English translation counts against a sentence. */
  longEnglish?: number;
}

/**
 * The best sentences for a Grammar Point: the pattern fits exactly once, every
 * kanji (bar `harderKanji`) is one the Learner is likely to know. Hand-picked sentences come first,
 * then native speakers', then those nearest the ideal length.
 */
export function pickExamples(
  point: PointSource,
  candidates: Candidate[],
  knownKanji: ReadonlySet<string>,
  { count = 6, harderKanji = 0, idealLength = 14, longEnglish = 70 }: PickOptions = {},
): ExampleSentence[] {
  const scored: { c: Candidate; start: number; length: number; score: number }[] = [];
  const matches = Array.isArray(point.match) ? point.match : [point.match];
  for (const c of candidates) {
    if (point.skip?.includes(c.id)) continue;
    const chosen = point.prefer?.indexOf(c.id) ?? -1;
    // The pattern rules out nearly every sentence, so it goes before the slower checks.
    const hits = matches.flatMap((m) => findMatches(c.toks, m));
    if (hits.length === 0 || (hits.length > 1 && !point.firstMatch)) continue;
    if (chosen < 0 && point.en && !point.en.test(c.en.text)) continue;
    if (unsuitable.test(c.en.text)) continue;
    const harder = unknownKanji(c.text, knownKanji);
    if (harder > harderKanji) continue;
    if (chosen < 0 && point.require && !point.require(c.toks)) continue;
    hits.sort((a, b) => a.start - b.start);
    const len = [...c.text].length;
    const score =
      chosen >= 0
        ? chosen - 1000
        : (c.native ? 0 : 10) + Math.abs(len - idealLength) * 0.5 + (c.en.text.length > longEnglish ? 5 : 0) + harder * 4;
    scored.push({ c, ...hits[0], score });
  }
  scored.sort((a, b) => a.score - b.score || a.c.id - b.c.id);
  const seen = new Set<string>();
  const out: ExampleSentence[] = [];
  for (const { c, start, length } of scored) {
    if (seen.has(c.text)) continue;
    seen.add(c.text);
    out.push(exampleFrom(c, start, length, choicesFor(point, c.toks.slice(start, start + length), c.toks), point));
    if (out.length >= count) break;
  }
  return out;
}
