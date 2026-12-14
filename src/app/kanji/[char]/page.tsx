import { KanjiPage, kanjiMetadata, kanjiParams } from "@/components/study/pages";

type Params = Promise<{ char: string }>;

export function generateStaticParams() {
  return kanjiParams();
}

export function generateMetadata({ params }: { params: Params }) {
  return kanjiMetadata(params);
}

export default function KanjiInfoPage({ params }: { params: Params }) {
  return <KanjiPage params={params} />;
}
