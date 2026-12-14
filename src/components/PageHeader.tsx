import type { ReactNode } from "react";
import { themes, type ThemeId } from "@/themes/themes";

/** A calm, image-free header for study screens. */
export function PageHeader({
  theme,
  title,
  titleJa,
  eyebrow,
  width = "max-w-lg",
  children,
}: {
  theme: ThemeId;
  title: string;
  titleJa?: string;
  /** Replaces the Theme's name above the title, e.g. "Vocab 語彙 · N5". */
  eyebrow?: ReactNode;
  width?: string;
  children?: ReactNode;
}) {
  const t = themes[theme];
  return (
    // A wide header only loses its side padding once the window is wider than it.
    <header className={`mx-auto ${width} px-4 pt-6 ${width === "max-w-5xl" ? "sm:px-6 xl:px-0" : "sm:px-0"}`}>
      <p className="border-b border-line pb-2 text-[11px] font-medium tracking-poster text-ink-soft uppercase">
        {eyebrow ?? (
          <>
            {t.title} <span lang="ja">{t.titleJa}</span>
          </>
        )}
      </p>
      <h1 className="mt-3 text-2xl font-semibold">
        {title}{" "}
        {titleJa && (
          <span lang="ja" className="font-jp text-lg font-normal text-ink-soft">
            {titleJa}
          </span>
        )}
      </h1>
      {children}
    </header>
  );
}
