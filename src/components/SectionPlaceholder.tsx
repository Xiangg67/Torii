import { ThemeScope } from "@/themes/ThemeScope";
import type { SectionId } from "@/themes/themes";
import { SectionPoster } from "./SectionPoster";

/** Shown for Sections that are not built yet. */
export function SectionPlaceholder({ section }: { section: SectionId }) {
  return (
    <ThemeScope theme={section}>
      <SectionPoster section={section} />
      <div className="mx-auto max-w-5xl border-t border-line px-4 py-8 sm:px-6">
        <p className="text-ink-soft">This Section is on its way.</p>
      </div>
    </ThemeScope>
  );
}
