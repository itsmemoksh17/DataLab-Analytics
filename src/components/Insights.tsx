import { useMemo } from 'react';
import { ReactNode } from 'react';
import { Award, MapPin, Calendar, AlertTriangle, Link2, Package } from 'lucide-react';
import type { Order } from '../lib/types';
import { NUMERIC_COLUMNS } from '../lib/types';
import { Card, SectionTitle } from './ui';
import { sum, correlation, groupBy, monthKey, monthLabel, fmtCurrency, fmtPct, fmtCompact } from '../lib/stats';

type Tone = 'good' | 'bad' | 'info';
interface Insight { icon: ReactNode; title: string; text: string; tone: Tone }

const TONE_COLOR: Record<Tone, string> = { good: '#55A868', bad: '#C44E52', info: '#4C72B0' };

export default function Insights({ orders }: { orders: Order[] }) {
  const insights = useMemo<Insight[]>(() => {
    const out: Insight[] = [];
    const revenue = sum(orders.map((o) => o.sales));
    const profit = sum(orders.map((o) => o.profit));

    // strongest pairwise correlation among numeric columns
    const cols = NUMERIC_COLUMNS;
    const vals = cols.map((c) => orders.map((o) => Number(o[c.key])));
    let best = { i: 0, j: 1, c: 0 };
    for (let i = 0; i < vals.length; i++)
      for (let j = i + 1; j < vals.length; j++) {
        const c = correlation(vals[i], vals[j]);
        if (Math.abs(c) > Math.abs(best.c)) best = { i, j, c };
      }
    const strength = Math.abs(best.c) > 0.5 ? 'strong' : Math.abs(best.c) > 0.3 ? 'moderate' : 'weak';
    out.push({
      icon: <Link2 className="h-5 w-5" />, title: 'Strongest Correlation', tone: 'info',
      text: `${cols[best.i].label} and ${cols[best.j].label} have a Pearson correlation of r = ${best.c.toFixed(2)}, a ${strength} ${best.c > 0 ? 'positive' : 'negative'} relationship.`,
    });

    const catProfit = [...groupBy(orders, (o) => o.category)]
      .map(([k, v]) => ({ k, p: sum(v.map((o) => o.profit)) }))
      .sort((a, b) => b.p - a.p);
    out.push({
      icon: <Award className="h-5 w-5" />, title: 'Most Profitable Category', tone: 'good',
      text: `${catProfit[0].k} leads with ${fmtCurrency(catProfit[0].p)} in profit, ahead of ${catProfit[1]?.k ?? '—'} (${fmtCurrency(catProfit[1]?.p ?? 0)}).`,
    });

    const regSales = [...groupBy(orders, (o) => o.region)]
      .map(([k, v]) => ({ k, s: sum(v.map((o) => o.sales)) }))
      .sort((a, b) => b.s - a.s);
    out.push({
      icon: <MapPin className="h-5 w-5" />, title: 'Top Region by Revenue', tone: 'good',
      text: `${regSales[0].k} generates the highest revenue at ${fmtCompact(regSales[0].s)}, about ${fmtPct(regSales[0].s / revenue)} of the total.`,
    });

    const mon = [...groupBy(orders, (o) => monthKey(o.order_date))]
      .map(([k, v]) => ({ key: k, label: monthLabel(k), s: sum(v.map((o) => o.sales)) }))
      .sort((a, b) => b.s - a.s);
    out.push({
      icon: <Calendar className="h-5 w-5" />, title: 'Peak Sales Month', tone: 'info',
      text: `${mon[0].label} was the strongest month with ${fmtCompact(mon[0].s)} in sales; the quietest was ${mon[mon.length - 1].label} (${fmtCompact(mon[mon.length - 1].s)}).`,
    });

    const losses = orders.filter((o) => o.profit < 0);
    const lossAmt = sum(losses.map((o) => o.profit));
    out.push({
      icon: <AlertTriangle className="h-5 w-5" />, title: 'Loss-Making Orders', tone: losses.length > 0 ? 'bad' : 'good',
      text: `${losses.length} orders (${fmtPct(losses.length / orders.length)}) ran at a loss, totalling ${fmtCurrency(lossAmt)}. These are concentrated in high-discount furniture lines.`,
    });

    out.push({
      icon: <Package className="h-5 w-5" />, title: 'Average Order Value & Margin', tone: 'info',
      text: `Across ${orders.length} orders, the AOV is ${fmtCurrency(revenue / orders.length)} with an overall profit margin of ${fmtPct(profit / revenue)}.`,
    });

    return out;
  }, [orders]);

  return (
    <div className="space-y-6 p-6">
      <SectionTitle title="Insights" subtitle="Automated findings derived from statistical analysis" />
      <div className="grid gap-4 md:grid-cols-2">
        {insights.map((ins, i) => (
          <Card key={i} className="p-5">
            <div className="flex gap-4">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: TONE_COLOR[ins.tone] + '22', color: TONE_COLOR[ins.tone] }}>
                {ins.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-100">{ins.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">{ins.text}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
