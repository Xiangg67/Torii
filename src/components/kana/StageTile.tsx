import type { Stage } from "@/srs/stage";

/** Tile colours by Stage, all from the Section's accent. */
export const stageTileClass: Record<Stage, string> = {
  New: "border border-line bg-paper-raised text-ink-soft",
  Learning: "border border-accent/30 bg-accent/15 text-ink",
  Familiar: "border border-accent/50 bg-accent/45 text-ink",
  Mastered: "border border-accent bg-accent text-on-accent",
};

export function StageLegend() {
  return (
    <ul className="flex flex-wrap gap-3 text-xs text-ink-soft" aria-label="Stage colours">
      {(Object.keys(stageTileClass) as Stage[]).map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <span className={`inline-block h-3 w-3 rounded-sm ${stageTileClass[s]}`} aria-hidden />
          {s}
        </li>
      ))}
    </ul>
  );
}
