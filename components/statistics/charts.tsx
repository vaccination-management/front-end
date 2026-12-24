export const SERIES_COLORS = { primary: "#0d9488", secondary: "#e76624" };

export interface ChartSeries {
  name: string;
  color: string;
  values: number[];
}

export interface ChartGroup {
  key: string;
  label: string;
  shortLabel: string;
}

function niceCeiling(max: number) {
  if (max <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(max));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * magnitude >= max) ?? 10;
  return step * magnitude;
}

interface ColumnChartProps {
  caption: string;
  groups: ChartGroup[];
  series: ChartSeries[];
  formatValue: (value: number) => string;
  formatAxis: (value: number) => string;
  /** Whole-number data (counts): ticks land on integers. */
  integer?: boolean;
}

export function ColumnChart({ caption, groups, series, formatValue, formatAxis, integer = false }: ColumnChartProps) {
  const max = Math.max(0, ...series.flatMap((s) => s.values));
  // Ticks sit at quarters of the ceiling, so whole-number data needs a ceiling divisible by 4.
  const ceiling = integer ? 4 * niceCeiling(Math.ceil(max / 4)) : niceCeiling(max);
  const ticks = [ceiling, (ceiling * 3) / 4, ceiling / 2, ceiling / 4, 0];
  // About 12 axis labels on wide screens, 5 on phones, so short dates never run together.
  const labelEvery = Math.max(1, Math.ceil(groups.length / 12));
  const labelEveryNarrow = Math.max(1, Math.ceil(groups.length / 5));

  return (
    <div className="px-5 pb-5 pt-4">
      {series.length > 1 && (
        <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
          {series.map((s) => (
            <li key={s.name} className="inline-flex items-center gap-2">
              <span className="size-2.5 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden="true" />
              {s.name}
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-3">
        <div className="flex h-64 flex-col justify-between pb-6 text-right text-xs tabular-nums text-slate-400">
          {ticks.map((t) => (
            <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
              {formatAxis(t)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between" aria-hidden="true">
            {ticks.map((t) => (
              <div key={t} className={`border-t ${t === 0 ? "border-slate-300" : "border-slate-100"}`} />
            ))}
          </div>
          <ul className="relative flex h-64 items-end" aria-hidden="true">
            {groups.map((g, i) => (
              <li key={g.key} className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                <div className="flex w-full flex-1 items-end justify-center gap-[2px] px-[1px] group-hover:bg-slate-50">
                  {series.map((s) => (
                    <div
                      key={s.name}
                      className="w-full max-w-6 rounded-t-[4px] transition-opacity group-hover:opacity-85"
                      style={{ height: `${(s.values[i] / ceiling) * 100}%`, backgroundColor: s.color }}
                    />
                  ))}
                </div>
                <span className="mt-2 h-4 whitespace-nowrap text-xs text-slate-500">
                  <span className="sm:hidden">{i % labelEveryNarrow === 0 ? g.shortLabel : ""}</span>
                  <span className="hidden sm:inline">{i % labelEvery === 0 ? g.shortLabel : ""}</span>
                </span>
                <div
                  className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg group-hover:block ${
                    i < groups.length / 2 ? "left-0" : "right-0"
                  }`}
                >
                  <p className="font-semibold">{g.label}</p>
                  {series.map((s) => (
                    <p key={s.name} className="mt-1 flex items-center gap-2">
                      <span className="size-2 rounded-sm" style={{ backgroundColor: s.color }} />
                      {s.name}: <strong className="tabular-nums">{formatValue(s.values[i])}</strong>
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th>Kỳ</th>
            {series.map((s) => (
              <th key={s.name}>{s.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {groups.map((g, i) => (
            <tr key={g.key}>
              <td>{g.label}</td>
              {series.map((s) => (
                <td key={s.name}>{formatValue(s.values[i])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface BarListProps {
  items: { key: string | number; label: string; value: number; detail?: string }[];
  formatValue: (value: number) => string;
  color?: string;
  emptyText?: string;
}

export function BarList({ items, formatValue, color = SERIES_COLORS.primary, emptyText = "Chưa có số liệu" }: BarListProps) {
  const max = Math.max(0, ...items.map((i) => i.value));
  if (items.length === 0 || max === 0)
    return <p className="px-5 py-8 text-center text-sm text-slate-500">{emptyText}</p>;
  return (
    <ul className="space-y-3 p-5">
      {items.map((item) => (
        <li key={item.key} className="group">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium text-slate-800">{item.label}</span>
            <span className="shrink-0 tabular-nums text-slate-900">
              {formatValue(item.value)}
              {item.detail && <span className="ml-1.5 text-xs text-slate-500">{item.detail}</span>}
            </span>
          </div>
          <div className="mt-1.5 h-2.5 rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-opacity group-hover:opacity-85"
              style={{ width: `${Math.max(1, (item.value / max) * 100)}%`, backgroundColor: color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function formatAxisMoney(value: number) {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tỷ`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr`;
  if (value >= 1_000) return `${(value / 1_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}K`;
  return value.toLocaleString("vi-VN");
}

export function formatAxisCount(value: number) {
  if (value >= 10_000) return `${(value / 1_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}K`;
  return value.toLocaleString("vi-VN", { maximumFractionDigits: 0 });
}
