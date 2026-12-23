import type { ReactNode } from "react";
import { Hanko } from "./Hanko";
import { ImageCredit, ThemeImage } from "./ThemeImage";
import { themes, type ThemeId } from "./themes";

/**
 * The travel-poster header for Home and the Section landing pages: big Latin
 * title with the kanji title, spaced small capitals between thin rules, a
 * vertical tagline beside the image, and a hanko stamp. Study screens use the
 * plain PageHeader instead.
 */
export function PosterHeader({
  theme,
  eyebrow,
  footnote,
  children,
}: {
  theme: ThemeId;
  /** Spaced small capitals above the title, e.g. "Section 01 · N5". */
  eyebrow: string;
  /** Small capitals under the summary, e.g. "N5 → N1 · best after Kana". */
  footnote?: string;
  children?: ReactNode;
}) {
  const t = themes[theme];
  return (
    <header className="mx-auto grid max-w-5xl gap-10 px-4 pt-10 pb-12 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-14 md:pt-16 md:pb-16">
      <div className="@container flex flex-col">
        <p className="border-y border-ink/70 py-2 text-[11px] font-medium tracking-poster text-ink-soft uppercase">{eyebrow}</p>

        <h1 className="mt-8 flex flex-wrap items-end gap-x-5 gap-y-2">
          <span className="font-display text-poster font-semibold tracking-tight uppercase">{t.posterTitle ?? t.title}</span>
          <span lang="ja" className="font-jp pb-[0.35em] text-4xl font-medium text-accent sm:text-5xl">
            {t.titleJa}
          </span>
        </h1>

        {children && <div className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">{children}</div>}

        <div className="mt-auto flex items-end justify-between gap-6 pt-10">
          {footnote ? (
            <p className="border-t border-ink/70 pt-2 text-[11px] font-medium tracking-poster text-ink-soft uppercase">{footnote}</p>
          ) : (
            <span />
          )}
          <Hanko />
        </div>
      </div>

      <figure className="relative mx-auto w-full max-w-sm md:max-w-none">
        <div className="flex gap-3">
          <div className="aspect-[4/5] flex-1 overflow-hidden border border-ink/80 bg-paper-raised">
            <ThemeImage theme={theme} priority />
          </div>
          {t.tagline && (
            <p lang="ja" className="font-jp text-sm tracking-[0.5em] text-ink-soft [writing-mode:vertical-rl]">
              {t.tagline.ja}
              <span className="sr-only"> ({t.tagline.en})</span>
            </p>
          )}
        </div>
        <figcaption className="mt-2">
          <ImageCredit theme={theme} />
        </figcaption>
      </figure>
    </header>
  );
}
