import { GrammarPage, grammarMetadata, grammarParams } from "@/components/study/pages";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return grammarParams();
}

export function generateMetadata({ params }: { params: Params }) {
  return grammarMetadata(params);
}

export default function GrammarPointPage({ params }: { params: Params }) {
  return <GrammarPage params={params} />;
}
