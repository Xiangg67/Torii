import type { Metadata } from "next";
import { Suspense } from "react";
import { LessonFromUrl } from "@/components/study/LessonFromUrl";
import { ThemeScope } from "@/themes/ThemeScope";

export const metadata: Metadata = { title: "Kanji Lesson" };

export default function KanjiLessonPage() {
  return (
    <ThemeScope theme="kanji">
      <Suspense fallback={null}>
        <LessonFromUrl section="kanji" />
      </Suspense>
    </ThemeScope>
  );
}
