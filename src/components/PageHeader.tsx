import type { ReactNode } from "react";
import { themes, type ThemeId } from "@/themes/themes";

/** A calm, image-free header for study screens. */
export function PageHeader({ theme, title, titleJa, children }: { theme: ThemeId; title: string; titleJa?: string; children?: ReactNode }) {
  const t = themes[theme];
  return (
    <header className="mx-auto max-w-lg px-4 pt-6 sm:px-0">
      <p className="border-b border-line pb-2 text-[11px] font-medium tracking-poster text-ink-soft uppercase">
        {t.title} <span lang="ja">{t.titleJa}</span>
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
