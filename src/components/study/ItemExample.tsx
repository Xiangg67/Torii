"use client";

import { useEffect, useState } from "react";
import { fetchExample, type ExampleSection } from "@/content/client";
import type { JlptLevel, WordExample } from "@/content/types";
import { ExampleCredit, ExampleLine } from "./GrammarDetails";

/** One Example Sentence under a word's or kanji's definition. */
export function ItemExampleView({ example, known }: { example: WordExample; known?: ReadonlySet<string> }) {
  return (
    <div className="mt-5 border-t border-line pt-4">
      <p className="text-[11px] font-medium tracking-poster text-ink-soft uppercase">Example Sentence</p>
      <p className="mt-1 text-xl leading-loose">
        <ExampleLine example={example} known={known} />
      </p>
      <p className="text-ink-soft">{example.en}</p>
      <ExampleCredit example={example} />
    </div>
  );
}

/**
 * Loads the Example Sentence once it's on the page. It can give a Card's
 * answer away, so only render this where the answer is already showing. Shows
 * nothing while loading, if there's no sentence, or if it can't be loaded.
 */
export function ItemExample({
  section,
  level,
  itemKey,
  known,
}: {
  section: ExampleSection;
  level: JlptLevel;
  /** JMdict ID or kanji. */
  itemKey: string;
  known?: ReadonlySet<string>;
}) {
  const [loaded, setLoaded] = useState<{ itemKey: string; example: WordExample | null } | null>(null);
  useEffect(() => {
    let live = true;
    fetchExample(section, level, itemKey).then((example) => live && setLoaded({ itemKey, example }));
    return () => {
      live = false;
    };
  }, [section, level, itemKey]);

  if (loaded?.itemKey !== itemKey || !loaded.example) return null;
  return <ItemExampleView example={loaded.example} known={known} />;
}
