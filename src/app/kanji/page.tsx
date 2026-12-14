import type { Metadata } from "next";
import { SectionLanding } from "@/components/study/pages";

export const metadata: Metadata = { title: "Kanji" };

export default function KanjiPage() {
  return <SectionLanding section="kanji" />;
}
