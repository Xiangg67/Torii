import type { Metadata } from "next";
import { DeckList } from "@/components/kana/DeckList";
import { SectionPoster } from "@/components/SectionPoster";
import { kanaDecks } from "@/content/kana";
import { ThemeScope } from "@/themes/ThemeScope";

export const metadata: Metadata = { title: "Kana" };

export default function KanaPage() {
  return (
    <ThemeScope theme="kana">
      <SectionPoster section="kana" />
      <div className="mx-auto max-w-5xl border-t border-line px-4 py-8 sm:px-6">
        <DeckList decks={kanaDecks} />
      </div>
    </ThemeScope>
  );
}
