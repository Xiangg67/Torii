import type { Metadata } from "next";
import { SectionPlaceholder } from "@/components/SectionPlaceholder";

export const metadata: Metadata = { title: "Vocab" };

export default function VocabPage() {
  return <SectionPlaceholder section="vocab" />;
}
