import type { StrokeOrder } from "@/content/types";

/**
 * Stroke order from KanjiVG. Each stroke's path is written into the page once
 * (StrokePaths) and every picture reuses it with <use>, so a 20-stroke kanji's
 * step-by-step grid doesn't repeat its paths 200 times.
 */

const strokeStyle = {
  fill: "none",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const strokeId = (literal: string, i: number) => `stroke-${literal.codePointAt(0)!.toString(16)}-${i}`;

/** The shared path definitions. Render once per kanji, before the pictures. */
export function StrokePaths({ literal, strokes }: { literal: string; strokes: StrokeOrder }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        {strokes.paths.map((d, i) => (
          <path key={i} id={strokeId(literal, i)} d={d} />
        ))}
      </defs>
    </svg>
  );
}

/** The whole kanji with each stroke numbered where it starts. */
export function StrokeDiagram({ literal, strokes, className }: { literal: string; strokes: StrokeOrder; className?: string }) {
  return (
    <svg viewBox="0 0 109 109" role="img" aria-label={`Stroke order for ${literal}: ${strokes.paths.length} strokes`} className={className}>
      <Guides />
      <g {...strokeStyle} stroke="var(--ink)" strokeWidth={3}>
        {strokes.paths.map((_, i) => (
          <use key={i} href={`#${strokeId(literal, i)}`} />
        ))}
      </g>
      <g fill="var(--accent)" fontSize="8" fontFamily="var(--font-sans)">
        {strokes.numbers.map(([x, y], i) => (
          <text key={i} x={x} y={y}>
            {i + 1}
          </text>
        ))}
      </g>
    </svg>
  );
}

/** One small box per stroke: earlier strokes in grey, the new one in the accent. */
export function StrokeSteps({ literal, strokes }: { literal: string; strokes: StrokeOrder }) {
  return (
    <ol className="grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-1.5" aria-hidden>
      {strokes.paths.map((_, i) => (
        <li key={i} className="rounded-md border border-line bg-paper-raised">
          <svg viewBox="0 0 109 109" className="block w-full">
            <Guides />
            <g {...strokeStyle} strokeWidth={4}>
              <g stroke="var(--ink-soft)" opacity={0.45}>
                {Array.from({ length: i }, (_, j) => (
                  <use key={j} href={`#${strokeId(literal, j)}`} />
                ))}
              </g>
              <use href={`#${strokeId(literal, i)}`} stroke="var(--accent)" />
            </g>
          </svg>
        </li>
      ))}
    </ol>
  );
}

function Guides() {
  return (
    <g stroke="var(--line)" strokeWidth={0.6} strokeDasharray="2 2">
      <line x1="54.5" y1="0" x2="54.5" y2="109" />
      <line x1="0" y1="54.5" x2="109" y2="54.5" />
    </g>
  );
}
