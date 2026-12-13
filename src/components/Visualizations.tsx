import { useMemo, useState } from 'react';
import type { Order } from '../lib/types';
import { NUMERIC_COLUMNS } from '../lib/types';
import { Card, SectionTitle, Select } from './ui';
import { Histogram, ScatterPlot, BoxPlot, BarChart, type BoxGroup } from './charts';
import { histogram, boxPlotStats, groupBy, sum, mean, fmtCurrency, fmtNum, PALETTE, type BoxStats } from '../lib/stats';

type ChartType = 'histogram' | 'scatter' | 'box' | 'bar';

const CHART_TABS: [ChartType, string][] = [
  ['histogram', 'Histogram'],
  ['scatter', 'Scatter Plot'],
  ['box', 'Box Plot'],
  ['bar', 'Bar Aggregation'],
];
const GROUP_OPTIONS = ['category', 'region', 'segment', 'product'];
const NUM_OPTIONS = NUMERIC_COLUMNS.map((c) => c.key);

export default function Visualizations({ orders }: { orders: Order[] }) {
  const [chart, setChart] = useState<ChartType>('histogram');
  const [histVar, setHistVar] = useState('sales');
  const [scatterX, setScatterX] = useState('sales');
  const [scatterY, setScatterY] = useState('profit');
  const [boxVar, setBoxVar] = useState('profit');
  const [barGroup, setBarGroup] = useState('category');
  const [barMetric, setBarMetric] = useState('sales');
  const [barAgg, setBarAgg] = useState<'sum' | 'mean'>('sum');

  const catList = useMemo(() => [...new Set(orders.map((o) => o.category))], [orders]);

  const hist = useMemo(
    () => histogram(orders.map((o) => Number(o[histVar as keyof Order])), 10),
    [orders, histVar]
  );

  const scatter = useMemo(
    () => orders.map((o) => ({
      x: Number(o[scatterX as keyof Order]),
      y: Number(o[scatterY as keyof Order]),
      color: PALETTE[catList.indexOf(o.category) % PALETTE.length],
      label: `${o.product} (${o.category})`,
    })),
    [orders, scatterX, scatterY, catList]
  );

  const box = useMemo<BoxGroup[]>(
    () => catList
      .map((cat) => {
        const vals = orders.filter((o) => o.category === cat).map((o) => Number(o[boxVar as keyof Order]));
        const stats: BoxStats | null = boxPlotStats(vals);
        return stats ? { label: cat, stats } : null;
      })
      .filter((g): g is BoxGroup => g !== null),
    [orders, boxVar, catList]
  );

  const bar = useMemo(() => {
    const groups = [...groupBy(orders, (o) => String(o[barGroup as keyof Order]))];
    return groups
      .map(([k, v]) => ({
        label: k,
        value: barAgg === 'sum'
          ? sum(v.map((o) => Number(o[barMetric as keyof Order])))
          : mean(v.map((o) => Number(o[barMetric as keyof Order]))),
      }))
      .sort((a, b) => b.value - a.value);
  }, [orders, barGroup, barMetric, barAgg]);

  const fmtMetric = (v: number) =>
    barMetric === 'discount' ? (v * 100).toFixed(1) + '%'
    : barMetric === 'quantity' ? Math.round(v).toString()
    : fmtCurrency(v);

  return (
    <div className="space-y-6 p-6">
      <SectionTitle title="Visualizations" subtitle="Interactive plots — Matplotlib / Seaborn style" />
      <div className="flex flex-wrap gap-2">
        {CHART_TABS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setChart(id)}
            className={chart === id
              ? 'rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm text-slate-100'
              : 'rounded-lg border border-slate-800 px-3 py-1.5 text-sm text-slate-400 hover:bg-slate-800/60'}
          >
            {label}
          </button>
        ))}
      </div>
      <Card className="p-5">
        {chart === 'histogram' && (
          <>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-200">Distribution of {histVar}</h3>
              <Select label="Variable" value={histVar} onChange={setHistVar}>
                {NUM_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
              </Select>
            </div>
            <Histogram bins={hist} />
            <p className="mt-2 text-xs text-slate-500">10-bin frequency distribution (sns.histplot). Hover bars for counts.</p>
          </>
        )}
        {chart === 'scatter' && (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-200">{scatterY} vs {scatterX}</h3>
              <div className="flex gap-3">
                <Select label="X" value={scatterX} onChange={setScatterX}>{NUM_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}</Select>
                <Select label="Y" value={scatterY} onChange={setScatterY}>{NUM_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}</Select>
              </div>
            </div>
            <ScatterPlot points={scatter} xLabel={scatterX} yLabel={scatterY} formatX={(v) => fmtNum(v, 0)} formatY={(v) => fmtNum(v, 0)} />
            <div className="mt-3 flex flex-wrap gap-3">
              {catList.map((c, i) => (
                <span key={c} className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />{c}
                </span>
              ))}
            </div>
          </>
        )}
        {chart === 'box' && (
          <>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-200">{boxVar} by Category</h3>
              <Select label="Variable" value={boxVar} onChange={setBoxVar}>{NUM_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}</Select>
            </div>
            <BoxPlot groups={box} formatValue={(v) => fmtNum(v, 2)} />
            <p className="mt-2 text-xs text-slate-500">Box = IQR (Q1–Q3), white line = median, whiskers = range, red dots = outliers (sns.boxplot).</p>
          </>
        )}
        {chart === 'bar' && (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-200">{barAgg} of {barMetric} by {barGroup}</h3>
              <div className="flex flex-wrap gap-3">
                <Select label="Group by" value={barGroup} onChange={setBarGroup}>{GROUP_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}</Select>
                <Select label="Metric" value={barMetric} onChange={setBarMetric}>{NUM_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}</Select>
                <Select label="Agg" value={barAgg} onChange={(v) => setBarAgg(v as 'sum' | 'mean')}>{['sum', 'mean'].map((n) => <option key={n} value={n}>{n}</option>)}</Select>
              </div>
            </div>
            <BarChart data={bar} formatValue={fmtMetric} />
          </>
        )}
      </Card>
    </div>
  );
}
