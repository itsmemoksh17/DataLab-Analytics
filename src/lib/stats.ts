// In-browser statistical engine — replicates the core of NumPy / Pandas.
// All functions are pure and operate on plain number arrays so the entire
// data-science workflow (describe, correlate, bin, aggregate) runs client-side.

// Seaborn "deep" categorical palette — used across every chart for cohesion.
export const PALETTE = [
  '#4C72B0', '#DD8452', '#55A868', '#C44E52',
  '#8172B3', '#937860', '#DA8BC3', '#64B5CD',
];

export function mean(arr: number[]): number {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

export function sum(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0);
}

export function median(arr: number[]): number {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

// Sample variance (ddof = 1), matching pandas / numpy default.
export function variance(arr: number[]): number {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return arr.reduce((a, b) => a + (b - m) ** 2, 0) / (arr.length - 1);
}

export function std(arr: number[]): number {
  return Math.sqrt(variance(arr));
}

// Linear-interpolation percentile (numpy.percentile default, "linear").
export function percentile(arr: number[], p: number): number {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const idx = (p / 100) * (s.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return s[lo];
  const w = idx - lo;
  return s[lo] * (1 - w) + s[hi] * w;
}

export interface DescribeStats {
  count: number;
  mean: number;
  std: number;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

// pandas.DataFrame.describe() for a single numeric series.
export function describe(arr: number[]): DescribeStats {
  return {
    count: arr.length,
    mean: mean(arr),
    std: std(arr),
    min: arr.length ? Math.min(...arr) : 0,
    q1: percentile(arr, 25),
    median: percentile(arr, 50),
    q3: percentile(arr, 75),
    max: arr.length ? Math.max(...arr) : 0,
  };
}

// Pearson correlation coefficient (np.corrcoef / df.corr).
export function correlation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;
  const mx = mean(x.slice(0, n));
  const my = mean(y.slice(0, n));
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    const a = x[i] - mx;
    const b = y[i] - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  const den = Math.sqrt(dx * dy);
  return den === 0 ? 0 : num / den;
}

export interface HistBin {
  binStart: number;
  binEnd: number;
  count: number;
  label: string;
}

// numpy.histogram — equal-width binning.
export function histogram(arr: number[], bins = 10): HistBin[] {
  if (!arr.length) return [];
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const width = (max - min) / bins || 1;
  const counts = new Array(bins).fill(0);
  for (const v of arr) {
    let i = Math.floor((v - min) / width);
    if (i >= bins) i = bins - 1;
    if (i < 0) i = 0;
    counts[i]++;
  }
  return counts.map((count, i) => ({
    binStart: min + i * width,
    binEnd: min + (i + 1) * width,
    count,
    label: `${(min + i * width).toFixed(0)}\u2013${(min + (i + 1) * width).toFixed(0)}`,
  }));
}

export interface BoxStats {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  outliers: number[];
}

// Tukey box-plot statistics (IQR fences), matching seaborn.boxplot.
export function boxPlotStats(arr: number[]): BoxStats | null {
  if (!arr.length) return null;
  const q1 = percentile(arr, 25);
  const med = percentile(arr, 50);
  const q3 = percentile(arr, 75);
  const iqr = q3 - q1;
  const lf = q1 - 1.5 * iqr;
  const uf = q3 + 1.5 * iqr;
  const inliers = arr.filter((v) => v >= lf && v <= uf);
  const outliers = arr.filter((v) => v < lf || v > uf);
  return {
    min: inliers.length ? Math.min(...inliers) : q1,
    q1,
    median: med,
    q3,
    max: inliers.length ? Math.max(...inliers) : q3,
    outliers,
  };
}

// pandas.DataFrame.groupby helper.
export function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    const arr = map.get(k) ?? [];
    arr.push(item);
    map.set(k, arr);
  }
  return map;
}

// ---- formatting helpers ----
export const fmtCurrency = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
export const fmtCurrency2 = (n: number) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmtInt = (n: number) => Math.round(n).toLocaleString('en-US');
export const fmtNum = (n: number, d = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const fmtPct = (n: number, d = 1) => (n * 100).toFixed(d) + '%';
export const fmtCompact = (n: number) =>
  '$' + Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

export function monthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // "2024-01"
}
export function monthLabel(key: string): string {
  const [, m] = key.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return names[parseInt(m, 10) - 1] + " '" + key.slice(2, 4);
}
