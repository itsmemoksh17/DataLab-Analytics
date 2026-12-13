import { useMemo } from 'react';
import type { Order } from '../lib/types';
import { NUMERIC_COLUMNS } from '../lib/types';
import { Card, SectionTitle, Badge } from './ui';
import { Heatmap } from './charts';
import { describe, correlation, fmtNum } from '../lib/stats';

const STAT_KEYS = ['count', 'mean', 'std', 'min', 'q1', 'median', 'q3', 'max'] as const;
const STAT_LABELS: Record<string, string> = {
  count: 'count', mean: 'mean', std: 'std', min: 'min',
  q1: '25%', median: '50%', q3: '75%', max: 'max',
};

export default function Statistics({ orders }: { orders: Order[] }) {
  const { descRows, corr } = useMemo(() => {
    const cols = NUMERIC_COLUMNS;
    const desc = cols.map((c) => describe(orders.map((o) => Number(o[c.key]))));
    const descRows = STAT_KEYS.map((stat) => ({
      stat,
      values: desc.map((d) => d[stat]),
    }));
    const values = cols.map((c) => orders.map((o) => Number(o[c.key])));
    const matrix = values.map((_, i) => values.map((__, j) => correlation(values[i], values[j])));
    return { descRows, corr: { labels: cols.map((c) => c.label), matrix } };
  }, [orders]);

  const fmtVal = (stat: string, v: number) =>
    stat === 'count' ? Math.round(v).toString() : fmtNum(v, 2);

  return (
    <div className="space-y-6 p-6">
      <SectionTitle title="Statistics" subtitle="Descriptive statistics & correlation — df.describe() + df.corr()" />
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-200">Descriptive Statistics</h3>
          <Badge>describe()</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/80 text-right">
                <th className="px-4 py-2.5 text-left font-medium text-slate-300">Metric</th>
                {NUMERIC_COLUMNS.map((c) => (
                  <th key={c.key} className="px-4 py-2.5 font-medium text-slate-300">{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {descRows.map((r) => (
                <tr key={r.stat} className="border-b border-slate-800/50">
                  <td className="px-4 py-2 font-mono text-xs text-slate-400">{STAT_LABELS[r.stat]}</td>
                  {r.values.map((v, i) => (
                    <td key={i} className="px-4 py-2 text-right tabular-nums text-slate-200">{fmtVal(r.stat, v)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card className="p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">Correlation Matrix</h3>
          <Badge color="#C44E52">df.corr() · heatmap</Badge>
        </div>
        <p className="mb-3 text-xs text-slate-500">Pearson correlation between numeric variables. Red = positive, blue = negative, intensity scales with |r|.</p>
        <Heatmap labels={corr.labels} matrix={corr.matrix} />
      </Card>
    </div>
  );
}
