import type { ReactNode } from "react";
import { pathLabel, pathStep, recommendedPath } from "@/domain/recommendedPath";
import { PosterHeader } from "@/themes/PosterHeader";
import type { SectionId } from "@/themes/themes";

/** The poster header for a Section's landing page. */
export function SectionPoster({ section, children }: { section: SectionId; children?: ReactNode }) {
  const step = pathStep(section);
  const n = recommendedPath.indexOf(step) + 1;
  return (
    <PosterHeader
      theme={section}
      eyebrow={`Torii · Section ${String(n).padStart(2, "0")} of 04 · ${step.levels}`}
      footnote={pathLabel(step)}
    >
      {children ?? <p>{step.summary}</p>}
    </PosterHeader>
  );
}
