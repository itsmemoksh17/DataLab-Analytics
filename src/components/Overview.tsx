import { useMemo } from 'react';
import { DollarSign, TrendingUp, ShoppingCart, Percent, Package, Award } from 'lucide-react';
import type { Order } from '../lib/types';
import { Card, KpiCard, SectionTitle, Badge } from './ui';
import { BarChart, LineChart, HBarChart } from './charts';
import { sum, mean, groupBy, fmtCurrency, fmtInt, fmtPct, fmtCompact, monthKey, monthLabel } from '../lib/stats';

export default function Overview({ orders }: { orders: Order[] }) {
  const stats = useMemo(() => {
    const revenue = sum(orders.map((o) => o.sales));
    const profit = sum(orders.map((o) => o.profit));
    const count = orders.length;
    const aov = revenue / (count || 1);
    const margin = profit / (revenue || 1);
    const avgDisc = mean(orders.map((o) => o.discount));
    const units = sum(orders.map((o) => o.quantity));

    const byCat = [...groupBy(orders, (o) => o.category)]
      .map(([k, v]) => ({ label: k, value: sum(v.map((o) => o.sales)) }))
      .sort((a, b) => b.value - a.value);

    const monthly = [...groupBy(orders, (o) => monthKey(o.order_date))]
      .map(([k, v]) => ({ key: k, label: monthLabel(k), value: sum(v.map((o) => o.sales)) }))
      .sort((a, b) => a.key.localeCompare(b.key))
      .map(({ label, value }) => ({ label, value }));

    const byProd = [...groupBy(orders, (o) => o.product)]
      .map(([k, v]) => ({ label: k, value: sum(v.map((o) => o.sales)) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    return { revenue, profit, count, aov, margin, avgDisc, units, byCat, monthly, byProd };
  }, [orders]);

  return (
    <div className="space-y-6 p-6">
      <SectionTitle title="Overview" subtitle="Executive summary of sales performance" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Revenue" value={fmtCompact(stats.revenue)} sub={`${stats.count} orders`} icon={<DollarSign className="h-5 w-5" />} accent="#4C72B0" />
        <KpiCard label="Total Profit" value={fmtCompact(stats.profit)} sub={`${fmtPct(stats.margin)} margin`} icon={<TrendingUp className="h-5 w-5" />} accent="#55A868" />
        <KpiCard label="Orders" value={fmtInt(stats.count)} sub={`${fmtInt(stats.units)} units`} icon={<ShoppingCart className="h-5 w-5" />} accent="#DD8452" />
        <KpiCard label="Avg Order Value" value={fmtCurrency(stats.aov)} sub="per order" icon={<Package className="h-5 w-5" />} accent="#8172B3" />
        <KpiCard label="Profit Margin" value={fmtPct(stats.margin)} sub="profit / revenue" icon={<Percent className="h-5 w-5" />} accent="#C44E52" />
        <KpiCard label="Avg Discount" value={fmtPct(stats.avgDisc)} sub="across orders" icon={<Award className="h-5 w-5" />} accent="#937860" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">Sales by Category</h3>
            <Badge>Bar</Badge>
          </div>
          <BarChart data={stats.byCat} formatValue={fmtCurrency} />
        </Card>
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">Monthly Sales Trend</h3>
            <Badge>Area</Badge>
          </div>
          <LineChart data={stats.monthly} color="#4C72B0" formatValue={fmtCurrency} />
        </Card>
      </div>
      <Card className="p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">Top Products by Revenue</h3>
          <Badge color="#55A868">Horizontal Bar</Badge>
        </div>
        <HBarChart data={stats.byProd} formatValue={fmtCurrency} />
      </Card>
    </div>
  );
}
