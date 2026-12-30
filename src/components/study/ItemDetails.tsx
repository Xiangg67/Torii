import Link from "next/link";
import { toKatakana } from "wanakana";
import { isKanji } from "@/content/japanese";
import type { KanjiEntry, VocabWord, WordExample } from "@/content/types";
import { Furigana } from "./Furigana";
import { ItemExample, ItemExampleView } from "./ItemExample";
import { posLabel } from "./pos";

/** A kanji's main reading as it's usually written: on'yomi in katakana. */
export function mainReadingText(kanji: Pick<KanjiEntry, "mainReading">): string {
  return kanji.mainReading.kind === "on" ? toKatakana(kanji.mainReading.kana) : kanji.mainReading.kana;
}

export const readingKindName = { on: "on'yomi", kun: "kun'yomi" } as const;

/** KANJIDIC2 kun'yomi "か.つ" shown as "か(つ)", with the okurigana in brackets. */
export function kunText(kun: string): string {
  return kun.replace(/\.(.+)$/, "($1)");
}

export function wordMeanings(word: VocabWord): string[] {
  return word.senses.flatMap((s) => s.glosses.en ?? []);
}

/** A short answer line: the first gloss of each of the first few senses. */
export function headlineMeanings(word: VocabWord, senses = 3): string[] {
  return [...new Set(word.senses.slice(0, senses).flatMap((s) => s.glosses.en?.slice(0, 1) ?? []))];
}

/** Everything about a word, its Example Sentence included, so never show it before the Learner answers. */
export function VocabDetails({
  word,
  known,
  kanjiPages,
  headingLevel = 2,
}: {
  word: VocabWord;
  known?: ReadonlySet<string>;
  kanjiPages?: ReadonlySet<string>;
  headingLevel?: 2 | 3;
}) {
  const H = `h${headingLevel}` as "h2" | "h3";
  const kanji = [...new Set([...word.word].filter((c) => isKanji(c) && kanjiPages?.has(c)))];
  return (
    <div>
      <H lang="ja" className="font-jp text-5xl leading-snug">
        <Furigana word={word.word} segments={word.furigana} known={known} />
      </H>
      <p lang="ja" className="mt-1 font-jp text-xl text-ink-soft">
        {word.reading}
        {word.otherReadings.length > 0 && <span className="text-base"> · {word.otherReadings.join("・")}</span>}
      </p>
      {word.otherForms.length > 0 && (
        <p className="mt-1 text-sm text-ink-soft">
          {word.usuallyKana ? "Usually written in kana; also " : "Also written "}
          <span lang="ja" className="font-jp">
            {word.otherForms.join("・")}
          </span>
        </p>
      )}
      <ol className="mt-4 space-y-2">
        {word.senses.slice(0, 6).map((s, i) => (
          <li key={i} className="flex gap-2">
            <span className="w-5 shrink-0 text-right text-sm text-ink-soft">{i + 1}.</span>
            <span>
              {posLabel(s.pos) && <span className="mr-2 text-xs tracking-wide text-ink-soft uppercase">{posLabel(s.pos)}</span>}
              {(s.glosses.en ?? []).join("; ")}
            </span>
          </li>
        ))}
      </ol>
      <ItemExample section="vocab" level={word.level} itemKey={String(word.jmdictId)} known={known} />
      {kanji.length > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          Kanji:
          {kanji.map((k) => (
            <Link key={k} href={`/kanji/${k}`} lang="ja" className="rounded-md border border-line px-2 py-0.5 font-jp text-lg text-ink hover:border-accent">
              {k}
            </Link>
          ))}
        </p>
      )}
    </div>
  );
}

/** Everything about a kanji, its Example Sentence included, so never show it before the Learner answers. */
export function KanjiDetails({
  kanji,
  known,
  kanjiPages,
  headingLevel = 2,
  pageLink = false,
  example,
}: {
  kanji: KanjiEntry;
  known?: ReadonlySet<string>;
  kanjiPages?: ReadonlySet<string>;
  headingLevel?: 1 | 2 | 3;
  /** Link to the kanji's own page (stroke order and words). */
  pageLink?: boolean;
  /** The Example Sentence, or null for none, when the page already has it. Otherwise it is loaded in the browser. */
  example?: WordExample | null;
}) {
  const H = `h${headingLevel}` as "h1" | "h2" | "h3";
  return (
    <div>
      <div className="flex items-end gap-5">
        <H lang="ja" className="font-jp text-7xl leading-none">
          {kanji.literal}
        </H>
        <p className="pb-1 text-lg">{(kanji.meanings.en ?? []).join(", ")}</p>
      </div>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        <dt className="text-ink-soft">Main reading</dt>
        <dd>
          <span lang="ja" className="font-jp text-lg text-accent">
            {mainReadingText(kanji)}
          </span>{" "}
          <span className="text-ink-soft">({readingKindName[kanji.mainReading.kind]})</span>
        </dd>
        {kanji.on.length > 0 && (
          <>
            <dt className="text-ink-soft">On&apos;yomi</dt>
            <dd lang="ja" className="font-jp">
              {kanji.on.join("、")}
            </dd>
          </>
        )}
        {kanji.kun.length > 0 && (
          <>
            <dt className="text-ink-soft">Kun&apos;yomi</dt>
            <dd lang="ja" className="font-jp">
              {kanji.kun.map(kunText).join("、")}
            </dd>
          </>
        )}
        <dt className="text-ink-soft">Strokes</dt>
        <dd>{kanji.strokes}</dd>
        {kanji.components.length > 0 && (
          <>
            <dt className="text-ink-soft">Parts</dt>
            <dd lang="ja" className="flex flex-wrap gap-1.5 font-jp">
              {kanji.components.map((c) =>
                kanjiPages?.has(c) ? (
                  <Link key={c} href={`/kanji/${c}`} className="rounded border border-line px-1.5 hover:border-accent">
                    {c}
                  </Link>
                ) : (
                  <span key={c} className="rounded border border-transparent px-1.5">
                    {c}
                  </span>
                ),
              )}
            </dd>
          </>
        )}
      </dl>
      {example === undefined ? (
        <ItemExample section="kanji" level={kanji.level} itemKey={kanji.literal} known={known} />
      ) : (
        example && <ItemExampleView example={example} known={known} />
      )}
      {pageLink && kanjiPages?.has(kanji.literal) && (
        <p className="mt-4 text-sm">
          <Link href={`/kanji/${kanji.literal}`} className="font-medium text-accent hover:underline">
            Stroke order and words with {kanji.literal} →
          </Link>
        </p>
      )}
    </div>
  );
}
