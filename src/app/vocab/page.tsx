import type { Metadata } from "next";
import { SectionLanding } from "@/components/study/pages";

export const metadata: Metadata = { title: "Vocab" };

export default function VocabPage() {
  return <SectionLanding section="vocab" />;
}
