import Link from "next/link";
import type { GrammarPoint, WordExample } from "@/content/types";
import { Furigana } from "./Furigana";
import { ReportProblem } from "./ReportProblem";

export const grammarHref = (point: Pick<GrammarPoint, "slug">) => `/grammar/${point.slug}`;

export const tatoebaHref = (id: number) => `https://tatoeba.org/en/sentences/show/${id}`;

/** Draft: written by Torii and not yet checked by a qualified reviewer (ADR 0006). */
export function DraftBadge() {
  return (
    <span
      className="inline-flex items-center rounded-full border border-accent/50 px-2 py-0.5 text-[11px] font-medium tracking-poster text-accent uppercase"
      title="Not yet checked by a qualified reviewer. If something looks wrong, please report it."
    >
      Draft
    </span>
  );
}

/**
 * An Example Sentence. The Grammar Point, word or kanji it shows is highlighted, or shown as a blank
 * (`blank`), or filled with what the Learner chose (`filled`).
 */
export function ExampleLine({
  example,
  known,
  blank,
  filled,
}: {
  example: Pick<WordExample, "before" | "answer" | "after">;
  known?: ReadonlySet<string>;
  blank?: boolean;
  filled?: { text: string; correct: boolean };
}) {
  return (
    <span lang="ja" className="font-jp">
      <Furigana word="" segments={example.before} known={known} />
      {blank ? (
        <span className="mx-1 inline-block min-w-16 border-b-2 border-accent align-baseline" aria-label="blank">
          &nbsp;
        </span>
      ) : filled ? (
        <mark className={`rounded px-0.5 ${filled.correct ? "bg-good/15 text-good" : "bg-bad/15 text-bad"}`}>{filled.text}</mark>
      ) : (
        <mark className="rounded bg-accent/15 px-0.5 text-ink">
          <Furigana word="" segments={example.answer} known={known} />
        </mark>
      )}
      <Furigana word="" segments={example.after} known={known} />
    </span>
  );
}

/** Credit Tatoeba asks for (CC BY 2.0 FR): each sentence links to its page and names its contributors. */
export function ExampleCredit({ example }: { example: Pick<WordExample, "id" | "author" | "enAuthor"> }) {
  const by = example.author ? ` by ${example.author}` : "";
  const enBy = example.enAuthor ? `, translation by ${example.enAuthor}` : "";
  return (
    <a href={tatoebaHref(example.id)} className="text-xs text-ink-soft hover:text-ink hover:underline" target="_blank" rel="noreferrer">
      Tatoeba #{example.id}
      {by}
      {enBy}
    </a>
  );
}

export function GrammarDetails({
  point,
  known,
  headingLevel = 2,
  examples = 4,
  pageLink = false,
}: {
  point: GrammarPoint;
  known?: ReadonlySet<string>;
  headingLevel?: 1 | 2 | 3;
  /** How many Example Sentences to show. */
  examples?: number;
  pageLink?: boolean;
}) {
  const H = `h${headingLevel}` as "h1" | "h2" | "h3";
  const Sub = `h${Math.min(headingLevel + 1, 4)}` as "h2" | "h3" | "h4";
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <H lang="ja" className="font-jp text-3xl font-semibold sm:text-4xl">
          {point.title}
        </H>
        {point.status === "draft" && <DraftBadge />}
      </div>
      <p className="mt-2 text-lg text-ink-soft">{point.meaning}</p>

      <Sub className="mt-5 text-[11px] font-medium tracking-poster text-ink-soft uppercase">How it&apos;s built</Sub>
      <ul className="mt-1.5 space-y-1">
        {point.formation.map((f) => (
          <li key={f} lang="ja" className="font-jp">
            {f}
          </li>
        ))}
      </ul>

      <div className="mt-5 space-y-3 leading-relaxed">
        {point.explanation.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {point.notes.map((n) => (
          <p key={n} className="rounded-xl bg-accent/5 px-4 py-3 text-sm">
            {n}
          </p>
        ))}
      </div>

      {examples > 0 && point.examples.length > 0 && (
        <>
          <Sub className="mt-6 text-[11px] font-medium tracking-poster text-ink-soft uppercase">Example Sentences</Sub>
          <ul className="mt-2 space-y-4">
            {point.examples.slice(0, examples).map((e) => (
              <li key={e.id}>
                <p className="text-xl leading-loose">
                  <ExampleLine example={e} known={known} />
                </p>
                <p className="text-ink-soft">{e.en}</p>
                <ExampleCredit example={e} />
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
        {pageLink && (
          <Link href={grammarHref(point)} className="text-sm font-medium text-accent hover:underline">
            All about {point.title} →
          </Link>
        )}
        <ReportProblem cardId={point.id} />
      </div>
    </div>
  );
}
