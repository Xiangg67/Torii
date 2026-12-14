import type { FuriganaSegment } from "@/content/furigana";
import { isKanji } from "@/content/japanese";

/**
 * A word with furigana over its kanji. Furigana is dropped over kanji the
 * Learner has learned (`known`), and entirely when `plain` (a reading Card's prompt).
 */
export function Furigana({
  word,
  segments,
  known,
  plain,
}: {
  word: string;
  segments: FuriganaSegment[] | null;
  known?: ReadonlySet<string>;
  plain?: boolean;
}) {
  if (!segments || plain) return <>{word}</>;
  return (
    <>
      {segments.map((s, i) => {
        const kanji = [...s.text].filter(isKanji);
        const show = s.reading && !(known && kanji.length && kanji.every((k) => known.has(k)));
        return show ? (
          <ruby key={i}>
            {s.text}
            <rt>{s.reading}</rt>
          </ruby>
        ) : (
          <span key={i}>{s.text}</span>
        );
      })}
    </>
  );
}
