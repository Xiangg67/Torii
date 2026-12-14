import type { Metadata } from "next";
import { SectionPlaceholder } from "@/components/SectionPlaceholder";

export const metadata: Metadata = { title: "Kanji" };

export default function KanjiPage() {
  return <SectionPlaceholder section="kanji" />;
}
