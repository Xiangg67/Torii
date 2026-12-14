import type { LevelProgress as Row } from "@/home/dashboard";

const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

function describe(r: Row): string {
  return `${r.level}: ${r.known.toLocaleString()} Familiar or Mastered, ${r.learning.toLocaleString()} Learning, of ${r.total.toLocaleString()} Cards`;
}

/** A thin segmented bar per JLPT Level (and Kana): Cards known, Cards in Learning, the rest. */
export function LevelProgress({ rows }: { rows: Row[] }) {
  return (
    <figure className="mt-3">
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="h-2 w-3 rounded-full bg-accent" /> Familiar or Mastered
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="h-2 w-3 rounded-full bg-accent/35" /> Learning
        </span>
      </p>
      <ul className="mt-3 space-y-3">
        {rows
          .filter((r) => r.total > 0)
          .map((r) => (
            <li key={r.level} className="flex items-center gap-3" title={describe(r)}>
              <span className="w-10 text-sm font-semibold">{r.level}</span>
              <span role="img" aria-label={describe(r)} className="flex h-2 flex-1 gap-[2px]">
                {r.known > 0 && <span className="rounded-full bg-accent" style={{ flexGrow: r.known }} />}
                {r.learning > 0 && <span className="rounded-full bg-accent/35" style={{ flexGrow: r.learning }} />}
                {r.total - r.known - r.learning > 0 && <span className="rounded-full bg-line" style={{ flexGrow: r.total - r.known - r.learning }} />}
              </span>
              <span className="w-10 text-right text-sm text-ink-soft tabular-nums">{pct(r.known, r.total)}%</span>
            </li>
          ))}
      </ul>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-ink-soft">Show as a table</summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <thead>
            <tr className="text-ink-soft">
              <th className="py-1 font-medium">Level</th>
              <th className="py-1 text-right font-medium">Familiar or Mastered</th>
              <th className="py-1 text-right font-medium">Learning</th>
              <th className="py-1 text-right font-medium">Cards</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.level} className="border-t border-line">
                <td className="py-1">{r.level}</td>
                <td className="py-1 text-right">{r.known.toLocaleString()}</td>
                <td className="py-1 text-right">{r.learning.toLocaleString()}</td>
                <td className="py-1 text-right">{r.total.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
