import type { ForecastDay } from "@/home/dashboard";

function dayLabel(day: string, i: number): string {
  if (i === 0) return "Today";
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short" });
}

/** Cards due on each of the next seven Study Days: one series, columns from a shared baseline. */
export function ReviewForecast({ days }: { days: ForecastDay[] }) {
  const max = Math.max(...days.map((d) => d.count));
  if (max === 0) return <p className="mt-3 text-sm text-ink-soft">Nothing is due in the next week.</p>;
  return (
    <figure className="mt-4">
      <div className="relative">
        <span className="absolute -top-1 left-0 text-[11px] text-ink-soft tabular-nums">{max.toLocaleString()}</span>
        <ol className="ml-8 flex h-32 items-end border-b border-line" aria-label="Reviews due on each Study Day">
          {days.map((d, i) => {
            const label = `${dayLabel(d.day, i)}: ${d.count.toLocaleString()} ${d.count === 1 ? "Review" : "Reviews"}`;
            return (
              <li key={d.day} tabIndex={0} aria-label={label} className="group relative flex h-full flex-1 items-end justify-center outline-none">
                <span
                  className="w-full max-w-6 rounded-t-[4px] bg-accent transition-opacity group-hover:opacity-80 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-accent"
                  style={{ height: d.count ? `max(2px, ${(d.count / max) * 100}%)` : 0 }}
                />
                <span
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full mb-1 hidden rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-paper group-hover:block group-focus-visible:block"
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
        <ol aria-hidden className="ml-8 flex text-[11px] text-ink-soft">
          {days.map((d, i) => (
            <li key={d.day} className="flex-1 pt-1 text-center">
              {dayLabel(d.day, i)}
            </li>
          ))}
        </ol>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-ink-soft">Show as a table</summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <thead>
            <tr className="text-ink-soft">
              <th className="py-1 font-medium">Study Day</th>
              <th className="py-1 text-right font-medium">Reviews due</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d, i) => (
              <tr key={d.day} className="border-t border-line">
                <td className="py-1">{dayLabel(d.day, i)}</td>
                <td className="py-1 text-right">{d.count.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
