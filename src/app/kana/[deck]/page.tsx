import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { KanaSession } from "@/components/kana/KanaSession";
import { PageHeader } from "@/components/PageHeader";
import { kanaDeck, kanaDecks } from "@/content/kana";
import { ThemeScope } from "@/themes/ThemeScope";

type Params = Promise<{ deck: string }>;

export function generateStaticParams() {
  return kanaDecks.map((d) => ({ deck: d.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const deck = kanaDeck((await params).deck);
  return { title: deck ? `${deck.name} · Kana` : "Kana" };
}

/** A calm study screen: no poster, just the Section's accent. The Deck streams in. */
export default function KanaDeckPage({ params }: { params: Params }) {
  return (
    <ThemeScope theme="kana">
      <div className="px-4 sm:px-6">
        <Suspense fallback={<p className="py-16 text-center text-ink-soft">Loading the Deck…</p>}>
          <DeckStudy params={params} />
        </Suspense>
      </div>
    </ThemeScope>
  );
}

async function DeckStudy({ params }: { params: Params }) {
  const deck = kanaDeck((await params).deck);
  if (!deck) notFound();
  return (
    <>
      <PageHeader theme="kana" title={deck.name} titleJa={deck.nameJa} />
      <KanaSession deck={deck} />
    </>
  );
}
