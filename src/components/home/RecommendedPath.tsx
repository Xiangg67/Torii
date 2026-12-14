import Link from "next/link";
import { pathLabel, recommendedPath } from "@/domain/recommendedPath";
import { ThemeScope } from "@/themes/ThemeScope";
import { themes, type SectionId } from "@/themes/themes";

/** The Recommended Path, with the Learner's suggested step (from their Starting Point) marked. */
export function RecommendedPath({ suggested = null }: { suggested?: SectionId | null }) {
  return (
    <ol className="mt-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {recommendedPath.map((step, i) => {
        const t = themes[step.section];
        const here = step.section === suggested;
        return (
          <li key={step.section} className="bg-paper-raised">
            <ThemeScope theme={step.section} className="h-full">
              <Link
                href={`/${step.section}`}
                aria-current={here ? "step" : undefined}
                className={`group relative flex h-full flex-col p-5 transition-colors hover:bg-accent/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${here ? "bg-accent/5 shadow-[inset_0_3px_0_var(--accent)]" : ""}`}
              >
                <span className="flex items-center justify-between text-[11px] font-medium tracking-poster text-accent">
                  {String(i + 1).padStart(2, "0")}
                  {here && <span className="rounded-full bg-accent px-2 py-0.5 tracking-normal text-on-accent">Suggested for you</span>}
                </span>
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
  );
}
