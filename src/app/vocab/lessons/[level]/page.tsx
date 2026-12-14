import { LevelPage, levelMetadata, levelParams } from "@/components/study/pages";

type Params = Promise<{ level: string }>;

export function generateStaticParams() {
  return levelParams("vocab");
}

export function generateMetadata({ params }: { params: Params }) {
  return levelMetadata("vocab", params);
}

export default function VocabLevelPage({ params }: { params: Params }) {
  return <LevelPage section="vocab" params={params} />;
}
