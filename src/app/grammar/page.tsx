import type { Metadata } from "next";
import { SectionPlaceholder } from "@/components/SectionPlaceholder";

export const metadata: Metadata = { title: "Grammar" };

export default function GrammarPage() {
  return <SectionPlaceholder section="grammar" />;
}
