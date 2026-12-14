import type { Metadata } from "next";
import { Suspense } from "react";
import { LessonFromUrl } from "@/components/study/LessonFromUrl";
import { ThemeScope } from "@/themes/ThemeScope";

export const metadata: Metadata = { title: "Grammar Lesson" };

export default function GrammarLessonPage() {
  return (
    <ThemeScope theme="grammar">
      <Suspense fallback={null}>
        <LessonFromUrl section="grammar" />
      </Suspense>
    </ThemeScope>
  );
}
