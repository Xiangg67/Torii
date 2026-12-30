/** Server-rendered pages shared by the Vocab, Kanji and Grammar Sections. */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { SectionPoster } from "@/components/SectionPoster";
import { cardIndex, grammarList, grammarPoint, grammarSlugs, kanjiPage, kanjiWithPages, levelLabels } from "@/content/server";
import { jlptLevels, type JlptLevel } from "@/content/types";
import { pathLabel, pathStep } from "@/domain/recommendedPath";
import { lessonHref, parseLevel } from "@/study/lessonIndex";
import { itemsPerLesson, type LessonSection } from "@/study/lessons";
import { ThemeScope } from "@/themes/ThemeScope";
import { themes } from "@/themes/themes";
import { CardStages } from "./CardStages";
import { Furigana } from "./Furigana";
import { GrammarDetails, grammarHref } from "./GrammarDetails";
import { headlineMeanings, KanjiDetails } from "./ItemDetails";
import { LessonList } from "./LessonList";
import { SectionOverview } from "./SectionOverview";
import { StrokeDiagram, StrokePaths, StrokeSteps } from "./StrokeOrder";

const itemCount = (section: LessonSection, level: JlptLevel) =>
  section === "vocab"
    ? cardIndex.vocab[level].length
    : section === "grammar"
      ? cardIndex.grammar[level].length
      : [...cardIndex.kanji[level]].length;
const lessonCount = (section: LessonSection, level: JlptLevel) => Math.ceil(itemCount(section, level) / itemsPerLesson(section));
const sectionNoun = { vocab: "words", kanji: "kanji", grammar: "Grammar Points" } as const;
const orderNote = { vocab: "most common first", kanji: "most common first", grammar: "in teaching order" } as const;


// ---------- Section landing ----------

export function SectionLanding({ section }: { section: LessonSection }) {
  // Levels without content aren't listed.
  const levels = jlptLevels
    .map((level) => ({ level, items: itemCount(section, level), lessons: lessonCount(section, level) }))
    .filter((l) => l.items > 0);
  return (
    <ThemeScope theme={section}>
      <SectionPoster section={section} />
      <div className="mx-auto max-w-5xl border-t border-line px-4 py-8 sm:px-6">
        <SectionOverview section={section} levels={levels} />
        {section === "grammar" && (
          <Suspense fallback={null}>
            <GrammarIndex />
          </Suspense>
        )}
      </div>
    </ThemeScope>
  );
}

/** Every Grammar Point, one JLPT Level at a time: there are too many for one open list. */
async function GrammarIndex() {
  const points = await grammarList();
  const byLevel = jlptLevels.map((level) => ({ level, points: points.filter((g) => g.level === level) })).filter((l) => l.points.length > 0);
  return (
    <section aria-labelledby="all-grammar" className="mt-10">
      <h2 id="all-grammar" className="text-[11px] font-medium tracking-poster text-ink-soft uppercase">
        Every Grammar Point
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        All {points.length} are Drafts: written by Torii and not yet checked by a qualified reviewer. Spot a mistake? Each page has a
        &ldquo;Report a problem&rdquo; button.
      </p>
      {byLevel.map(({ level, points }, i) => (
        <details key={level} open={i === 0} className="mt-3 border-t border-line pt-3">
          <summary className="cursor-pointer font-medium">
            {level} <span className="text-sm font-normal text-ink-soft">· {points.length} Grammar Points</span>
          </summary>
          <ol className="mt-1 grid gap-x-6 sm:grid-cols-2">
            {points.map((g) => (
              <li key={g.slug} className="border-b border-line">
                <Link href={grammarHref(g)} className="flex items-baseline gap-3 py-2.5 hover:text-accent">
                  <span lang="ja" className="shrink-0 font-jp text-lg">
                    {g.title}
                  </span>
                  <span className="truncate text-sm text-ink-soft">{g.meaning}</span>
                </Link>
              </li>
            ))}
          </ol>
        </details>
      ))}
    </section>
  );
}

// ---------- One JLPT Level's Lessons ----------

export function levelParams(section: LessonSection) {
  return jlptLevels.filter((l) => itemCount(section, l) > 0).map((l) => ({ level: l.toLowerCase() }));
}

export async function levelMetadata(section: LessonSection, params: Promise<{ level: string }>): Promise<Metadata> {
  const level = parseLevel((await params).level);
  return level ? { title: `${level} ${themes[section].title} Lessons` } : {};
}

export function LevelPage({ section, params }: { section: LessonSection; params: Promise<{ level: string }> }) {
  return (
    <ThemeScope theme={section}>
      <Suspense fallback={null}>
        <LevelContent section={section} params={params} />
      </Suspense>
    </ThemeScope>
  );
}

async function LevelContent({ section, params }: { section: LessonSection; params: Promise<{ level: string }> }) {
  const level = parseLevel((await params).level);
  if (!level) notFound();
  const labels = await levelLabels(section, level);
  if (!labels.length) notFound();
  const size = itemsPerLesson(section);
  const lessons = Array.from({ length: Math.ceil(labels.length / size) }, (_, n) => ({
    number: n + 1,
    labels: labels.slice(n * size, (n + 1) * size),
  }));
  const t = themes[section];
  const step = pathStep(section);
  return (
    <>
      <PageHeader
        theme={section}
        width="max-w-5xl"
        eyebrow={
          <>
            <Link href={`/${section}`} className="hover:text-ink">
              {t.title} <span lang="ja">{t.titleJa}</span>
            </Link>{" "}
            · {pathLabel({ ...step, levels: level })}
          </>
        }
        title={`${level} ${t.title}`}
      >
        <p className="mt-1 text-ink-soft">
          {labels.length.toLocaleString()} {sectionNoun[section]} in {lessons.length} Lessons, {orderNote[section]}.
        </p>
      </PageHeader>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 xl:px-0">
        <LessonList
          section={section}
          level={level}
          lessons={lessons}
        />
      </div>
    </>
  );
}

// ---------- A kanji's page ----------

export function kanjiParams() {
  return [...kanjiWithPages].map((char) => ({ char }));
}

function parseChar(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function kanjiMetadata(params: Promise<{ char: string }>): Promise<Metadata> {
  const page = await kanjiPage(parseChar((await params).char));
  if (!page) return {};
  const { kanji } = page;
  const meanings = (kanji.meanings.en ?? []).slice(0, 3).join(", ");
  return {
    title: `${kanji.literal} (${meanings}) · Kanji`,
    description: `${kanji.literal}: ${meanings}. ${kanji.level} kanji with ${kanji.strokes} strokes: stroke order, on'yomi and kun'yomi readings, parts and common words.`,
  };
}

export function KanjiPage({ params }: { params: Promise<{ char: string }> }) {
  return (
    <ThemeScope theme="kanji">
      <Suspense fallback={null}>
        <KanjiContent params={params} />
      </Suspense>
    </ThemeScope>
  );
}

async function KanjiContent({ params }: { params: Promise<{ char: string }> }) {
  const page = await kanjiPage(parseChar((await params).char));
  if (!page) notFound();
  const { kanji, example, strokes, words } = page;
  const lesson = { section: "kanji" as const, level: kanji.level, number: Math.floor(kanji.rank / itemsPerLesson("kanji")) + 1 };
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <p className="border-b border-line pb-2 text-[11px] font-medium tracking-poster text-ink-soft uppercase">
        <Link href="/kanji" className="hover:text-ink">
          Kanji <span lang="ja">漢字</span>
        </Link>{" "}
        ·{" "}
        <Link href={lessonHref(lesson)} className="hover:text-ink">
          {kanji.level} · Lesson {lesson.number}
        </Link>
      </p>
      <div className="mt-6 grid gap-10 md:grid-cols-[1fr_20rem]">
        <div>
          <KanjiDetails kanji={kanji} kanjiPages={kanjiWithPages} headingLevel={1} example={example} />
          <div className="mt-5">
            <CardStages
              cards={[
                { label: "Meaning", id: kanji.cards.meaning },
                { label: "Reading", id: kanji.cards.reading },
              ]}
            />
          </div>
          {words.length > 0 && (
            <section aria-labelledby="words" className="mt-10">
              <h2 id="words" className="text-[11px] font-medium tracking-poster text-ink-soft uppercase">
                Words with {kanji.literal}
              </h2>
              <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-paper-raised">
                {words.map((w) => (
                  <li key={w.id} className="flex items-baseline gap-4 px-5 py-3">
                    <span lang="ja" className="min-w-24 font-jp text-xl">
                      <Furigana word={w.word} segments={w.furigana} />
                    </span>
                    <span className="flex-1 text-sm">{headlineMeanings(w).join("; ")}</span>
                    <span className="text-xs text-ink-soft">{w.level}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <aside>
          <h2 className="text-[11px] font-medium tracking-poster text-ink-soft uppercase">Stroke order</h2>
          {strokes ? (
            <>
              <StrokePaths literal={kanji.literal} strokes={strokes} />
              <div className="mt-3 rounded-2xl border border-line bg-paper-raised p-4">
                <StrokeDiagram literal={kanji.literal} strokes={strokes} className="w-full" />
              </div>
              <div className="mt-3">
                <StrokeSteps literal={kanji.literal} strokes={strokes} />
              </div>
              <p className="mt-3 text-xs text-ink-soft">
                Stroke order from{" "}
                <a href="https://kanjivg.tagaini.net" className="underline hover:text-ink">
                  KanjiVG
                </a>{" "}
                (CC BY-SA 3.0).
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">No stroke order for this kanji yet.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

// ---------- A Grammar Point's page ----------

export function grammarParams() {
  return grammarSlugs.map((slug) => ({ slug }));
}

export async function grammarMetadata(params: Promise<{ slug: string }>): Promise<Metadata> {
  const point = await grammarPoint((await params).slug);
  if (!point) return {};
  return {
    title: `${point.title} (${point.meaning}) · Grammar`,
    description: `${point.title}: ${point.meaning}. ${point.level} Japanese grammar: how it's built, what it means, and example sentences with translations.`,
  };
}

export function GrammarPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <ThemeScope theme="grammar">
      <Suspense fallback={null}>
        <GrammarContent params={params} />
      </Suspense>
    </ThemeScope>
  );
}

async function GrammarContent({ params }: { params: Promise<{ slug: string }> }) {
  const point = await grammarPoint((await params).slug);
  if (!point) notFound();
  const lesson = { section: "grammar" as const, level: point.level, number: Math.floor(point.rank / itemsPerLesson("grammar")) + 1 };
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <p className="border-b border-line pb-2 text-[11px] font-medium tracking-poster text-ink-soft uppercase">
        <Link href="/grammar" className="hover:text-ink">
          Grammar <span lang="ja">{themes.grammar.titleJa}</span>
        </Link>{" "}
        ·{" "}
        <Link href={lessonHref(lesson)} className="hover:text-ink">
          {point.level} · Lesson {lesson.number}
        </Link>
      </p>
      <div className="mt-6">
        <GrammarDetails point={point} headingLevel={1} examples={point.examples.length} />
        <div className="mt-6">
          <CardStages cards={[{ label: "Grammar Card", id: point.cards.grammar }]} />
        </div>
      </div>
    </div>
  );
}
