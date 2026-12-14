import type { Metadata } from "next";
import { SectionLanding } from "@/components/study/pages";

export const metadata: Metadata = { title: "Grammar" };

export default function GrammarPage() {
  return <SectionLanding section="grammar" />;
}
