import Link from "next/link";
import { pathLabel, recommendedPath } from "@/domain/recommendedPath";
import { PosterHeader } from "@/themes/PosterHeader";
import { ThemeScope } from "@/themes/ThemeScope";
import { themes } from "@/themes/themes";

export default function HomePage() {
  return (
    <ThemeScope theme="home">
      <PosterHeader theme="home" eyebrow="Learn Japanese · Kana to JLPT N1" footnote="Free · No sign-up needed">
        <p>From your first kana to JLPT N1: vocabulary, kanji and grammar, each scheduled so you review it just before you&rsquo;d forget.</p>
      </PosterHeader>

      <section className="mx-auto max-w-5xl border-t border-line px-4 py-10 sm:px-6">
        <h2 className="text-[11px] font-medium tracking-poster text-ink-soft uppercase">Recommended Path</h2>
        <p className="mt-2 text-ink-soft">A suggested order. Every Section is open, so start wherever suits you.</p>

        <ol className="mt-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {recommendedPath.map((step, i) => {
            const t = themes[step.section];
            return (
              <li key={step.section} className="bg-paper-raised">
                <ThemeScope theme={step.section} className="h-full">
                  <Link
                    href={`/${step.section}`}
                    className="group flex h-full flex-col p-5 transition-colors hover:bg-accent/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="text-[11px] font-medium tracking-poster text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <span className="mt-3 flex items-baseline gap-2">
                      <span className="text-xl font-semibold tracking-wide uppercase">{t.title}</span>
                      <span lang="ja" className="font-jp text-lg text-accent">
                        {t.titleJa}
                      </span>
                    </span>
                    <span className="mt-1 text-xs text-ink-soft">{pathLabel(step)}</span>
                    <span className="mt-3 text-sm text-ink-soft">{step.summary}</span>
                  </Link>
                </ThemeScope>
              </li>
            );
          })}
        </ol>
      </section>
    </ThemeScope>
  );
}
