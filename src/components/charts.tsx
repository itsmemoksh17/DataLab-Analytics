// Custom SVG chart library — Matplotlib/Seaborn-style, no dependencies.
// Every chart renders into a responsive viewBox so it scales cleanly on any width.
import { PALETTE, type HistBin, type BoxStats } from '../lib/stats';

const M = { top: 24, right: 24, bottom: 50, left: 96 };
const VBW = 860, VBH = 420;
const PW = VBW - M.left - M.right;
const PH = VBH - M.top - M.bottom;

const AXIS = '#334155';
const GRID = 'rgba(148,163,184,0.10)';
const TICK = '#94a3b8';
const LABEL = '#cbd5e1';

const svgStyle = { width: '100%', height: 'auto', display: 'block' as const };

function niceTicks(min: number, max: number, count = 5): number[] {
  if (!isFinite(min) || !isFinite(max) || min === max) return [min];
  const span = max - min;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  let step: number;
  if (norm < 1.5) step = 1;
  else if (norm < 3) step = 2;
  else if (norm < 7) step = 5;
  else step = 10;
  step *= mag;
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 1e-6; v += step) ticks.push(v);
  return ticks;
}

function fmtTick(v: number): string {
  if (Math.abs(v) >= 1000)
    return Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(v);
  if (Math.abs(v) < 10 && v % 1 !== 0) return v.toFixed(2);
  return Math.round(v).toString();
}

function Empty({ label = 'No data to plot' }: { label?: string }) {
  return <div className="flex h-48 items-center justify-center text-sm text-slate-500">{label}</div>;
}

export interface BarDatum { label: string; value: number; color?: string }

export function BarChart({ data, formatValue }: { data: BarDatum[]; formatValue?: (n: number) => string }) {
  if (!data.length) return <Empty />;
  const max = Math.max(...data.map((d) => d.value), 0);
  const min = Math.min(...data.map((d) => d.value), 0);
  const ticks = niceTicks(min, max, 5);
  const tMin = Math.min(...ticks, min);
  const tMax = Math.max(...ticks, max);
  const y = (v: number) => M.top + PH - ((v - tMin) / (tMax - tMin || 1)) * PH;
  const band = PW / data.length;
  const bw = band * 0.6;
  const zeroY = y(0);
  return (
    <svg viewBox={`0 0 ${VBW} ${VBH}`} style={svgStyle} role="img">
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={M.left} x2={M.left + PW} y1={y(t)} y2={y(t)} stroke={GRID} />
          <text x={M.left - 10} y={y(t) + 4} textAnchor="end" fontSize="12" fill={TICK}>{fmtTick(t)}</text>
        </g>
      ))}
      <line x1={M.left} x2={M.left + PW} y1={zeroY} y2={zeroY} stroke={AXIS} />
      {data.map((d, i) => {
        const cx = M.left + i * band + band / 2;
        const top = y(Math.max(d.value, 0));
        const bot = y(Math.min(d.value, 0));
        const h = Math.max(2, bot - top);
        const color = d.color ?? PALETTE[i % PALETTE.length];
        return (
          <g key={i}>
            <rect x={cx - bw / 2} y={top} width={bw} height={h} rx="3" fill={color}>
              <title>{`${d.label}: ${formatValue ? formatValue(d.value) : d.value}`}</title>
            </rect>
            <text x={cx} y={M.top + PH + 20} textAnchor="middle" fontSize="12" fill={LABEL}>{d.label}</text>
          </g>
        );
      })}
      <line x1={M.left} x2={M.left} y1={M.top} y2={M.top + PH} stroke={AXIS} />
    </svg>
  );
}

export function HBarChart({ data, formatValue }: { data: BarDatum[]; formatValue?: (n: number) => string }) {
  if (!data.length) return <Empty />;
  const max = Math.max(...data.map((d) => Math.abs(d.value)), 0);
  const ticks = niceTicks(0, max, 5);
  const tMax = Math.max(...ticks, max);
  const x = (v: number) => M.left + (v / (tMax || 1)) * PW;
  const band = PH / data.length;
  const bh = band * 0.6;
  return (
    <svg viewBox={`0 0 ${VBW} ${VBH}`} style={svgStyle} role="img">
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={x(t)} x2={x(t)} y1={M.top} y2={M.top + PH} stroke={GRID} />
          <text x={x(t)} y={M.top + PH + 18} textAnchor="middle" fontSize="12" fill={TICK}>{fmtTick(t)}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const cy = M.top + i * band + band / 2;
        const color = d.color ?? PALETTE[i % PALETTE.length];
        return (
          <g key={i}>
            <rect x={M.left} y={cy - bh / 2} width={Math.max(2, x(d.value) - M.left)} height={bh} rx="3" fill={color}>
              <title>{`${d.label}: ${formatValue ? formatValue(d.value) : d.value}`}</title>
            </rect>
            <text x={M.left - 10} y={cy + 4} textAnchor="end" fontSize="12" fill={LABEL}>{d.label}</text>
          </g>
        );
      })}
      <line x1={M.left} x2={M.left} y1={M.top} y2={M.top + PH} stroke={AXIS} />
    </svg>
  );
}

export function LineChart({ data, color = '#4C72B0', formatValue }: { data: BarDatum[]; color?: string; formatValue?: (n: number) => string }) {
  if (data.length < 2) return <Empty />;
  const vals = data.map((d) => d.value);
  const min = Math.min(...vals), max = Math.max(...vals);
  const ticks = niceTicks(min, max, 5);
  const tMin = Math.min(...ticks, min), tMax = Math.max(...ticks, max);
  const y = (v: number) => M.top + PH - ((v - tMin) / (tMax - tMin || 1)) * PH;
  const x = (i: number) => M.left + (i / (data.length - 1)) * PW;
  const pts = data.map((d, i) => [x(i), y(d.value)] as const);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const area = `${line} L ${x(data.length - 1)} ${y(tMin)} L ${x(0)} ${y(tMin)} Z`;
  const gid = 'grad' + color.replace('#', '');
  return (
    <svg viewBox={`0 0 ${VBW} ${VBH}`} style={svgStyle} role="img">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={M.left} x2={M.left + PW} y1={y(t)} y2={y(t)} stroke={GRID} />
          <text x={M.left - 10} y={y(t) + 4} textAnchor="end" fontSize="12" fill={TICK}>{fmtTick(t)}</text>
        </g>
      ))}
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="4" fill={color} stroke="#0f172a" strokeWidth="1.5">
          <title>{`${data[i].label}: ${formatValue ? formatValue(data[i].value) : data[i].value}`}</title>
        </circle>
      ))}
      {data.map((d, i) => (
        <text key={i} x={x(i)} y={M.top + PH + 20} textAnchor="middle" fontSize="11" fill={LABEL}>{d.label}</text>
      ))}
      <line x1={M.left} x2={M.left} y1={M.top} y2={M.top + PH} stroke={AXIS} />
    </svg>
  );
}

export function Histogram({ bins, color = '#55A868' }: { bins: HistBin[]; color?: string }) {
  if (!bins.length) return <Empty />;
  const max = Math.max(...bins.map((b) => b.count));
  const ticks = niceTicks(0, max, 5);
  const tMax = Math.max(...ticks, max);
  const y = (v: number) => M.top + PH - (v / (tMax || 1)) * PH;
  const band = PW / bins.length;
  const bw = band * 0.9;
  return (
    <svg viewBox={`0 0 ${VBW} ${VBH}`} style={svgStyle} role="img">
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={M.left} x2={M.left + PW} y1={y(t)} y2={y(t)} stroke={GRID} />
          <text x={M.left - 10} y={y(t) + 4} textAnchor="end" fontSize="12" fill={TICK}>{t}</text>
        </g>
      ))}
      {bins.map((b, i) => {
        const cx = M.left + i * band + band / 2;
        return (
          <rect key={i} x={cx - bw / 2} y={y(b.count)} width={bw} height={Math.max(1, y(0) - y(b.count))} rx="2" fill={color}>
            <title>{`${b.label}: ${b.count} orders`}</title>
          </rect>
        );
      })}
      {bins.map((b, i) =>
        i % 2 === 0 ? (
          <text key={i} x={M.left + i * band + bw / 2} y={M.top + PH + 20} textAnchor="middle" fontSize="10" fill={TICK}>{b.binStart.toFixed(0)}</text>
        ) : null
      )}
      <line x1={M.left} x2={M.left} y1={M.top} y2={M.top + PH} stroke={AXIS} />
      <line x1={M.left} x2={M.left + PW} y1={M.top + PH} y2={M.top + PH} stroke={AXIS} />
    </svg>
  );
}

export interface ScatterPoint { x: number; y: number; color?: string; label?: string }

export function ScatterPlot({ points, xLabel, yLabel, formatX, formatY }: {
  points: ScatterPoint[]; xLabel: string; yLabel: string;
  formatX?: (n: number) => string; formatY?: (n: number) => string;
}) {
  if (!points.length) return <Empty />;
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const yMin = Math.min(...ys), yMax = Math.max(...ys);
  const xticks = niceTicks(xMin, xMax, 6);
  const yticks = niceTicks(yMin, yMax, 5);
  const xt0 = Math.min(...xticks, xMin), xt1 = Math.max(...xticks, xMax);
  const yt0 = Math.min(...yticks, yMin), yt1 = Math.max(...yticks, yMax);
  const x = (v: number) => M.left + ((v - xt0) / (xt1 - xt0 || 1)) * PW;
  const y = (v: number) => M.top + PH - ((v - yt0) / (yt1 - yt0 || 1)) * PH;
  return (
    <svg viewBox={`0 0 ${VBW} ${VBH}`} style={svgStyle} role="img">
      {yticks.map((t, i) => (
        <g key={i}>
          <line x1={M.left} x2={M.left + PW} y1={y(t)} y2={y(t)} stroke={GRID} />
          <text x={M.left - 10} y={y(t) + 4} textAnchor="end" fontSize="12" fill={TICK}>{fmtTick(t)}</text>
        </g>
      ))}
      {xticks.map((t, i) => (
        <text key={i} x={x(t)} y={M.top + PH + 18} textAnchor="middle" fontSize="12" fill={TICK}>{fmtTick(t)}</text>
      ))}
      {points.map((p, i) => (
        <circle key={i} cx={x(p.x)} cy={y(p.y)} r="4.5" fill={p.color ?? '#4C72B0'} fillOpacity="0.75" stroke="#0f172a" strokeWidth="1">
          <title>{`${p.label ?? ''}  (${formatX ? formatX(p.x) : p.x}, ${formatY ? formatY(p.y) : p.y})`}</title>
        </circle>
      ))}
      <line x1={M.left} x2={M.left} y1={M.top} y2={M.top + PH} stroke={AXIS} />
      <line x1={M.left} x2={M.left + PW} y1={M.top + PH} y2={M.top + PH} stroke={AXIS} />
      <text x={M.left + PW / 2} y={VBH - 6} textAnchor="middle" fontSize="12" fill={LABEL}>{xLabel}</text>
      <text x={18} y={M.top + PH / 2} textAnchor="middle" fontSize="12" fill={LABEL} transform={`rotate(-90 18 ${M.top + PH / 2})`}>{yLabel}</text>
    </svg>
  );
}

export interface BoxGroup { label: string; stats: BoxStats }

export function BoxPlot({ groups, color = '#8172B3', formatValue }: {
  groups: BoxGroup[]; color?: string; formatValue?: (n: number) => string;
}) {
  if (!groups.length) return <Empty />;
  const allVals = groups.flatMap((g) => [g.stats.min, g.stats.max, ...g.stats.outliers]);
  const min = Math.min(...allVals), max = Math.max(...allVals);
  const ticks = niceTicks(min, max, 6);
  const tMin = Math.min(...ticks, min), tMax = Math.max(...ticks, max);
  const y = (v: number) => M.top + PH - ((v - tMin) / (tMax - tMin || 1)) * PH;
  const band = PW / groups.length;
  const bw = band * 0.5;
  const whisker = '#64748b';
  const fmt = (v: number) => (formatValue ? formatValue(v) : v.toFixed(2));
  return (
    <svg viewBox={`0 0 ${VBW} ${VBH}`} style={svgStyle} role="img">
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={M.left} x2={M.left + PW} y1={y(t)} y2={y(t)} stroke={GRID} />
          <text x={M.left - 10} y={y(t) + 4} textAnchor="end" fontSize="12" fill={TICK}>{fmtTick(t)}</text>
        </g>
      ))}
      <line x1={M.left} x2={M.left} y1={M.top} y2={M.top + PH} stroke={AXIS} />
      {groups.map((g, i) => {
        const cx = M.left + i * band + band / 2;
        const s = g.stats;
        return (
          <g key={i}>
            <line x1={cx} x2={cx} y1={y(s.min)} y2={y(s.max)} stroke={whisker} strokeWidth="1.5" />
            <line x1={cx - bw / 3} x2={cx + bw / 3} y1={y(s.min)} y2={y(s.min)} stroke={whisker} strokeWidth="1.5" />
            <line x1={cx - bw / 3} x2={cx + bw / 3} y1={y(s.max)} y2={y(s.max)} stroke={whisker} strokeWidth="1.5" />
            <rect x={cx - bw / 2} y={y(s.q3)} width={bw} height={Math.max(1, y(s.q1) - y(s.q3))} rx="2" fill={color} fillOpacity="0.55" stroke={color} strokeWidth="1.5">
              <title>{`${g.label}\nmin ${fmt(s.min)}\nQ1 ${fmt(s.q1)}\nmed ${fmt(s.median)}\nQ3 ${fmt(s.q3)}\nmax ${fmt(s.max)}`}</title>
            </rect>
            <line x1={cx - bw / 2} x2={cx + bw / 2} y1={y(s.median)} y2={y(s.median)} stroke="#f8fafc" strokeWidth="2" />
            {s.outliers.map((o, j) => (
              <circle key={j} cx={cx} cy={y(o)} r="3" fill="#f87171" stroke="#0f172a" strokeWidth="0.5" />
            ))}
            <text x={cx} y={M.top + PH + 20} textAnchor="middle" fontSize="12" fill={LABEL}>{g.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

function corrStyle(v: number): { fill: string; text: string } {
  const t = Math.max(-1, Math.min(1, v));
  const a = (t + 1) / 2; // 0..1
  let r: number, g: number, b: number;
  if (a < 0.5) {
    const k = a / 0.5; // blue -> light
    r = lerp(59, 221, k); g = lerp(76, 221, k); b = lerp(192, 221, k);
  } else {
    const k = (a - 0.5) / 0.5; // light -> red
    r = lerp(221, 180, k); g = lerp(221, 4, k); b = lerp(221, 38, k);
  }
  const fill = `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return { fill, text: lum > 0.6 ? '#1e293b' : '#f8fafc' };
}

export function Heatmap({ labels, matrix }: { labels: string[]; matrix: number[][] }) {
  const n = labels.length;
  const labelW = 88, labelH = 24;
  const gridW = VBW - M.left - M.right - labelW;
  const gridH = VBH - M.top - M.bottom - labelH;
  const cell = Math.min(gridW, gridH) / n;
  const ox = M.left + labelW;
  const oy = M.top + labelH;
  return (
    <svg viewBox={`0 0 ${VBW} ${VBH}`} style={svgStyle} role="img">
      {labels.map((l, j) => (
        <text key={j} x={ox + j * cell + cell / 2} y={oy - 8} textAnchor="middle" fontSize="12" fill={LABEL}>{l}</text>
      ))}
      {labels.map((l, i) => (
        <text key={i} x={ox - 8} y={oy + i * cell + cell / 2 + 4} textAnchor="end" fontSize="12" fill={LABEL}>{l}</text>
      ))}
      {matrix.map((row, i) =>
        row.map((v, j) => {
          const { fill, text } = corrStyle(v);
          return (
            <g key={`${i}-${j}`}>
              <rect x={ox + j * cell} y={oy + i * cell} width={cell} height={cell} fill={fill} stroke="#0f172a" strokeWidth="1" />
              <text x={ox + j * cell + cell / 2} y={oy + i * cell + cell / 2 + 4} textAnchor="middle" fontSize={cell > 60 ? '14' : '12'} fill={text} fontWeight="600">{v.toFixed(2)}</text>
            </g>
          );
        })
      )}
    </svg>
  );
}
