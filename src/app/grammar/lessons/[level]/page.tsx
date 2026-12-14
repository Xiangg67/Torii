import { LevelPage, levelMetadata, levelParams } from "@/components/study/pages";

type Params = Promise<{ level: string }>;

export function generateStaticParams() {
  return levelParams("grammar");
}

export function generateMetadata({ params }: { params: Params }) {
  return levelMetadata("grammar", params);
}

export default function GrammarLevelPage({ params }: { params: Params }) {
  return <LevelPage section="grammar" params={params} />;
}
