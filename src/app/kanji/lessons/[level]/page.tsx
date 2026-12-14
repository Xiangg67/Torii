import { LevelPage, levelMetadata, levelParams } from "@/components/study/pages";

type Params = Promise<{ level: string }>;

export function generateStaticParams() {
  return levelParams("kanji");
}

export function generateMetadata({ params }: { params: Params }) {
  return levelMetadata("kanji", params);
}

export default function KanjiLevelPage({ params }: { params: Params }) {
  return <LevelPage section="kanji" params={params} />;
}
