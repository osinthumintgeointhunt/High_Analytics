import { METRICS, METRIC_KEYS, COLORS, type MetricKey } from '@/lib/radar';
import type { StudyCompany } from '@/lib/radar';

function polar(cx: number, cy: number, r: number, i: number) {
  const a = -Math.PI / 2 + (i * Math.PI) / 4;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
}

export function RadarChart({
  companies,
  shorts,
  ariaChart,
}: {
  companies: StudyCompany[];
  shorts: Partial<Record<MetricKey, string>>;
  ariaChart: string;
}) {
  const cx = 200;
  const cy = 185;
  const r = 118;

  const rings = [2, 4, 6, 8, 10].map((rg) =>
    METRIC_KEYS.map((_, i) => polar(cx, cy, (r * rg) / 10, i).map((v) => v.toFixed(1)).join(',')).join(' ')
  );

  return (
    <svg viewBox="-24 0 448 370" width="100%" role="img" aria-label={ariaChart}>
      {rings.map((pts, i) => (
        <polygon key={i} points={pts} fill="none" stroke="var(--l)" />
      ))}
      {METRIC_KEYS.map((_, i) => {
        const [x, y] = polar(cx, cy, r, i);
        return <line key={i} x1={cx} y1={cy} x2={x.toFixed(1)} y2={y.toFixed(1)} stroke="var(--l)" />;
      })}
      {METRICS.map((m, i) => {
        const [x, y] = polar(cx, cy, r + 14, i);
        const c = Math.cos((-Math.PI / 2 + (i * Math.PI) / 4));
        return (
          <text
            key={m.key}
            x={x.toFixed(1)}
            y={(y + 4).toFixed(1)}
            textAnchor={c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle'}
            fontSize="12"
            fill="var(--m)"
          >
            {shorts[m.key] ?? m.short}
          </text>
        );
      })}
      {companies.map((c, j) => (
        <polygon
          key={j}
          points={METRIC_KEYS.map((k, i) => polar(cx, cy, (c.scores[k] / 10) * r, i).map((v) => v.toFixed(1)).join(',')).join(' ')}
          fill={COLORS[j]}
          fillOpacity={j ? 0.07 : 0.2}
          stroke={COLORS[j]}
          strokeWidth={j ? 1.5 : 2.5}
        />
      ))}
    </svg>
  );
}

export function RadarLegend({ companies, unnamed }: { companies: StudyCompany[]; unnamed: string }) {
  return (
    <div className="flex flex-wrap gap-3 text-[13px] text-muted">
      {companies.map((c, j) => (
        <span key={j} className="inline-flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: COLORS[j] }} />
          {c.name || unnamed}
        </span>
      ))}
    </div>
  );
}

export function PositioningMatrix({
  companies,
  axisPrice,
  axisQuality,
  ariaMatrix,
}: {
  companies: StudyCompany[];
  axisPrice: string;
  axisQuality: string;
  ariaMatrix: string;
}) {
  const X = (v: number) => 46 + ((v - 1) / 9) * 290;
  const Y = (v: number) => 250 - ((v - 1) / 9) * 220;
  return (
    <svg viewBox="0 0 420 290" width="100%" role="img" aria-label={ariaMatrix}>
      <line x1="46" y1="250" x2="336" y2="250" stroke="var(--m)" />
      <line x1="46" y1="30" x2="46" y2="250" stroke="var(--m)" />
      <line x1={X(5.5)} y1="30" x2={X(5.5)} y2="250" stroke="var(--l)" strokeDasharray="4" />
      <line x1="46" y1={Y(5.5)} x2="336" y2={Y(5.5)} stroke="var(--l)" strokeDasharray="4" />
      <text x="191" y="278" textAnchor="middle" fontSize="12" fill="var(--m)">
        {axisPrice}
      </text>
      <text x="14" y="140" fontSize="12" fill="var(--m)" transform="rotate(-90 14 140)" textAnchor="middle">
        {axisQuality}
      </text>
      {companies.map((c, j) => (
        <g key={j}>
          <circle cx={X(c.scores.price as number)} cy={Y(c.scores.quality as number)} r={j ? 7 : 9} fill={COLORS[j]} fillOpacity="0.85" />
          <text x={X(c.scores.price as number) + 11} y={Y(c.scores.quality as number) + 4} fontSize="12" fill="var(--t)">
            {c.name || ''}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function MetricBars({
  companies,
  indexes,
  order,
  locale,
}: {
  companies: StudyCompany[];
  indexes: number[];
  order: number[];
  locale: string;
}) {
  const f1 = (v: number) =>
    v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <div>
      {order.map((i) => (
        <div key={i} className="grid grid-cols-[110px_1fr_46px] items-center gap-2.5 my-2 text-sm">
          <span className="truncate">{companies[i].name || ''}</span>
          <div className="h-3 rounded-md bg-surface2 overflow-hidden">
            <div className="h-full rounded-md transition-[width] duration-500 ease-out" style={{ width: `${indexes[i] * 10}%`, background: COLORS[i] }} />
          </div>
          <b className="text-right">{f1(indexes[i])}</b>
        </div>
      ))}
    </div>
  );
}

export type { MetricKey };
