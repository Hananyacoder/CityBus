import { useState } from "react";

export function ChartCard({ title, subtitle, badge = "Simulated", legend = [], children }) {
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-ink">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs font-medium text-slate-500">{subtitle}</p>}
        </div>
        <span className="rounded-full border border-brand-100 bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
          {badge}
        </span>
      </div>
      {legend.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
          {legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              {item.label}
            </span>
          ))}
        </div>
      )}
      <div className="mt-4 flex-1">{children}</div>
    </article>
  );
}

export function AreaLineChart({ data, valueSuffix = "", color = "#1764c0" }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) return null;

  const width = 460;
  const height = 210;
  const padX = 36;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(...data.map((d) => d.value), 1) * 1.12;
  const minVal = 0;

  const points = data.map((d, i) => {
    const x = data.length === 1 ? padX + plotW / 2 : padX + (i / (data.length - 1)) * plotW;
    const y = padTop + plotH - ((d.value - minVal) / (maxVal - minVal)) * plotH;
    return { ...d, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`;
  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full overflow-visible" role="img" aria-label="Passenger growth trend chart">
        <defs>
          <linearGradient id="citybusAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.24" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {gridTicks.map((t) => {
          const y = padTop + plotH - t * plotH;
          const tickVal = Math.round(t * maxVal);
          return (
            <g key={t}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#e2e8f0" strokeDasharray="3 4" />
              <text x={padX - 6} y={y + 3} textAnchor="end" className="fill-slate-400 text-[10px] font-semibold">
                {tickVal >= 1000 ? `${(tickVal / 1000).toFixed(tickVal % 1000 === 0 ? 0 : 1)}k` : tickVal}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#citybusAreaGrad)" />
        <path d={linePath} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((p, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={p.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle cx={p.x} cy={p.y} r={isHovered ? 6 : 4} fill="#ffffff" stroke={color} strokeWidth="2.5" />
              <text x={p.x} y={height - 10} textAnchor="middle" className="fill-slate-500 text-[11px] font-semibold">
                {p.label}
              </text>
              {isHovered && (
                <g transform={`translate(${Math.min(Math.max(p.x, 54), width - 54)}, ${Math.max(p.y - 34, 6)})`}>
                  <rect x="-46" y="0" width="92" height="24" rx="8" fill="#13243a" />
                  <text x="0" y="15" textAnchor="middle" className="fill-white text-[10px] font-bold">
                    {p.value.toLocaleString()}
                    {valueSuffix}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function GroupedBarChart({
  data,
  primaryKey,
  secondaryKey,
  primaryColor = "#1764c0",
  secondaryColor = "#93c5fd",
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) return null;

  const width = 460;
  const height = 210;
  const padX = 38;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(
    ...data.flatMap((d) => [Number(d[primaryKey]) || 0, Number(d[secondaryKey]) || 0]),
    1
  ) * 1.15;

  const groupW = plotW / data.length;
  const barW = Math.min(18, Math.max(8, groupW * 0.28));

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full overflow-visible" role="img" aria-label="Grouped comparison bar chart">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padTop + plotH - t * plotH;
          const tickVal = Math.round(t * maxVal);
          return (
            <g key={t}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#e2e8f0" strokeDasharray="3 4" />
              <text x={padX - 6} y={y + 3} textAnchor="end" className="fill-slate-400 text-[10px] font-semibold">
                {tickVal >= 1000 ? `${(tickVal / 1000).toFixed(1)}k` : tickVal}
              </text>
            </g>
          );
        })}

        {data.map((d, idx) => {
          const cx = padX + idx * groupW + groupW / 2;
          const h1 = ((Number(d[primaryKey]) || 0) / maxVal) * plotH;
          const h2 = ((Number(d[secondaryKey]) || 0) / maxVal) * plotH;
          const y1 = padTop + plotH - h1;
          const y2 = padTop + plotH - h2;
          const isHovered = hoveredIdx === idx;

          return (
            <g
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={cx - barW - 2}
                y={y1}
                width={barW}
                height={Math.max(2, h1)}
                rx="4"
                fill={primaryColor}
                opacity={isHovered ? 1 : 0.9}
              />
              <rect
                x={cx + 2}
                y={y2}
                width={barW}
                height={Math.max(2, h2)}
                rx="4"
                fill={secondaryColor}
                opacity={isHovered ? 1 : 0.9}
              />
              <text x={cx} y={height - 10} textAnchor="middle" className="fill-slate-500 text-[11px] font-semibold">
                {d.label}
              </text>
              {isHovered && (
                <g transform={`translate(${Math.min(Math.max(cx, 62), width - 62)}, ${Math.max(Math.min(y1, y2) - 30, 4)})`}>
                  <rect x="-56" y="0" width="112" height="24" rx="8" fill="#13243a" />
                  <text x="0" y="15" textAnchor="middle" className="fill-white text-[10px] font-bold">
                    {d[primaryKey]} / {d[secondaryKey]}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function CityUsageChart({ cities }) {
  const maxRiders = Math.max(...cities.map((c) => Number(c.estimatedDailyRiders) || 0), 1);

  return (
    <div className="space-y-4">
      {cities.map((city, idx) => {
        const riders = Number(city.estimatedDailyRiders) || 0;
        const pct = Math.max(8, Math.round((riders / maxRiders) * 100));
        const barColor =
          city.status !== "Active"
            ? "bg-slate-300"
            : idx % 2 === 0
              ? "bg-brand-600"
              : "bg-sky-500";

        return (
          <div key={city.id} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-bold text-ink">{city.name}</span>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                  {city.code}
                </span>
                {city.status !== "Active" && (
                  <span className="text-[11px] font-semibold text-slate-400">(Inactive)</span>
                )}
              </div>
              <span className="font-extrabold text-brand-700">
                {riders.toLocaleString()} <span className="text-xs font-medium text-slate-400">riders/day (sim)</span>
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
