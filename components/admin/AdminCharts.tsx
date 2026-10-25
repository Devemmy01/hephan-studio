import type { DailyPoint, RevenueByCurrency } from "@/lib/admin-analytics";

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function formatMoney(cents: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
  }
}

/**
 * Single-series daily bar chart. One hue (ember), 2px gaps, rounded data
 * ends on the baseline, a hover/focus tooltip per bar, and a table view.
 */
/** `unit` is the plural ("lessons"); `unitSingular` is used for counts of exactly one. */
export function DailyBars({
  title,
  unit,
  unitSingular,
  points,
}: {
  title: string;
  unit: string;
  unitSingular: string;
  points: DailyPoint[];
}) {
  const unitFor = (count: number) => (count === 1 ? unitSingular : unit);
  const max = Math.max(1, ...points.map((point) => point.value));
  const total = points.reduce((sum, point) => sum + point.value, 0);
  const tickIndexes = new Set([0, Math.floor((points.length - 1) / 2), points.length - 1]);

  return (
    <figure className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6">
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-semibold text-white">{title}</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">
          {total.toLocaleString()} {unitFor(total)} · {points.length} days
        </span>
      </figcaption>

      <div className="relative mt-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-white/[0.08]" aria-hidden="true" />
        <span className="pointer-events-none absolute -top-2.5 right-0 bg-[#100F0E] pl-1 font-mono text-[10px] text-white/45" aria-hidden="true">
          {max.toLocaleString()}
        </span>
        <div className="flex h-40 items-end gap-[2px] border-b border-white/[0.12]" role="list" aria-label={`${title}, daily`}>
          {points.map((point) => (
            <div key={point.date} role="listitem" className="group relative flex h-full flex-1 items-end">
              <div
                tabIndex={0}
                aria-label={`${shortDate(point.date)}: ${point.value} ${unitFor(point.value)}`}
                className="w-full rounded-t-[4px] bg-ember/85 outline-none transition-colors group-hover:bg-ember focus-visible:bg-ember focus-visible:ring-2 focus-visible:ring-ember/60"
                style={{ height: point.value ? `${Math.max(3, (point.value / max) * 100)}%` : "2px", opacity: point.value ? 1 : 0.25 }}
              />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#1A1816] px-2.5 py-1.5 text-[11px] text-white shadow-lg group-hover:block group-focus-within:block">
                <span className="text-white/55">{shortDate(point.date)}</span> · {point.value} {unitFor(point.value)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] text-white/45" aria-hidden="true">
          {points.map((point, index) => (tickIndexes.has(index) ? <span key={point.date}>{shortDate(point.date)}</span> : null))}
        </div>
      </div>

      <details className="mt-4 text-xs text-white/60">
        <summary className="cursor-pointer select-none hover:text-white">Show as table</summary>
        <table className="mt-3 w-full text-left">
          <thead>
            <tr className="text-white/45">
              <th className="py-1 font-medium">Date</th>
              <th className="py-1 text-right font-medium">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {[...points].reverse().map((point) => (
              <tr key={point.date} className="border-t border-white/[0.05]">
                <td className="py-1">{shortDate(point.date)}</td>
                <td className="py-1 text-right tabular-nums">{point.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** Revenue by stream, one bar group per currency (never summed across currencies). */
export function RevenueBars({ revenue, rangeDays }: { revenue: RevenueByCurrency[]; rangeDays: number }) {
  return (
    <figure className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6">
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-semibold text-white">Revenue by stream</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">Last {rangeDays} days</span>
      </figcaption>
      {revenue.length === 0 ? (
        <p className="mt-6 text-sm text-white/50">No successful payments in this period.</p>
      ) : (
        <div className="mt-5 space-y-6">
          {revenue.map((group) => {
            const max = Math.max(1, ...group.rows.map((row) => row.amountCents));
            return (
              <div key={group.currency}>
                <p className="flex items-baseline justify-between text-xs text-white/55">
                  <span className="font-mono uppercase tracking-[0.08em]">{group.currency}</span>
                  <span className="text-sm font-semibold text-white">{formatMoney(group.totalCents, group.currency)}</span>
                </p>
                <ul className="mt-3 space-y-2.5">
                  {group.rows.map((row) => (
                    <li key={row.stream} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-xs">
                      <span className="truncate text-white/70">{row.stream}</span>
                      <span className="h-2.5 rounded-r-[4px] bg-white/[0.05]">
                        <span
                          className="block h-full rounded-r-[4px] bg-ember"
                          style={{ width: `${Math.max(2, (row.amountCents / max) * 100)}%` }}
                        />
                      </span>
                      <span className="tabular-nums text-white">
                        {formatMoney(row.amountCents, group.currency)}{" "}
                        <span className="text-white/45">· {row.count}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </figure>
  );
}
