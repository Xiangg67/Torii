import type { Metadata } from "next";
import { Suspense } from "react";
import { LessonFromUrl } from "@/components/study/LessonFromUrl";
import { ThemeScope } from "@/themes/ThemeScope";

export const metadata: Metadata = { title: "Vocab Lesson" };

export default function VocabLessonPage() {
  return (
    <ThemeScope theme="vocab">
      <Suspense fallback={null}>
        <LessonFromUrl section="vocab" />
      </Suspense>
    </ThemeScope>
  );
}
