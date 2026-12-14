import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ReviewSession } from "@/components/study/ReviewSession";
import { ThemeScope } from "@/themes/ThemeScope";

export const metadata: Metadata = { title: "Review Queue" };

export default function ReviewPage() {
  return (
    <ThemeScope theme="home">
      <PageHeader theme="home" width="max-w-xl" eyebrow="Review Queue · Vocab, Kanji and Grammar" title="Reviews" />
      <ReviewSession />
    </ThemeScope>
  );
}
