import { useMemo, useState } from 'react';
import { Search, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import type { Order } from '../lib/types';
import { Card, SectionTitle, Badge } from './ui';
import { fmtCurrency2, fmtPct } from '../lib/stats';

type SortKey = keyof Order | '';

const COLUMNS: { key: keyof Order; label: string; type: 'num' | 'text' | 'date'; align?: 'right' }[] = [
  { key: 'order_id', label: 'Order ID', type: 'text' },
  { key: 'order_date', label: 'Date', type: 'date' },
  { key: 'category', label: 'Category', type: 'text' },
  { key: 'product', label: 'Product', type: 'text' },
  { key: 'region', label: 'Region', type: 'text' },
  { key: 'segment', label: 'Segment', type: 'text' },
  { key: 'sales', label: 'Sales', type: 'num', align: 'right' },
  { key: 'quantity', label: 'Qty', type: 'num', align: 'right' },
  { key: 'discount', label: 'Discount', type: 'num', align: 'right' },
  { key: 'profit', label: 'Profit', type: 'num', align: 'right' },
];

export default function DataTable({ orders }: { orders: Order[] }) {
  const [q, setQ] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('order_date');
  const [dir, setDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(0);
  const pageSize = 12;

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    let rows = orders;
    if (term) rows = orders.filter((o) => Object.values(o).some((v) => String(v).toLowerCase().includes(term)));
    if (sortKey) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        let cmp = 0;
        if (typeof av === 'number' && typeof bv === 'number') cmp = av - bv;
        else cmp = String(av).localeCompare(String(bv));
        return dir === 'asc' ? cmp : -cmp;
      });
    }
    return rows;
  }, [orders, q, sortKey, dir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const rows = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const toggleSort = (key: keyof Order) => {
    if (sortKey === key) setDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setDir('asc'); }
  };

  return (
    <div className="space-y-4 p-6">
      <SectionTitle title="Dataset" subtitle={`${orders.length} rows × ${COLUMNS.length} columns — like df.head()`} />
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(0); }}
              placeholder="Filter rows…"
              className="w-56 rounded-lg border border-slate-700 bg-slate-800 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Badge>shape: ({filtered.length}, {COLUMNS.length})</Badge>
            <Badge color="#55A868">dtypes: 4 numeric</Badge>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/80 text-left">
                {COLUMNS.map((c) => (
                  <th key={c.key} className="cursor-pointer select-none px-3 py-2.5 font-medium text-slate-300" onClick={() => toggleSort(c.key)}>
                    <span className="inline-flex items-center gap-1">
                      {c.label}
                      {sortKey === c.key
                        ? (dir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)
                        : <ArrowUpDown className="h-3 w-3 text-slate-600" />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((o, i) => (
                <tr key={o.id} className={i % 2 ? 'bg-slate-900/30' : 'bg-transparent'}>
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-slate-400">{o.order_id}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-300">{o.order_date}</td>
                  <td className="whitespace-nowrap px-3 py-2"><Badge>{o.category}</Badge></td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-200">{o.product}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-300">{o.region}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-300">{o.segment}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-slate-200">{fmtCurrency2(o.sales)}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-slate-300">{o.quantity}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-slate-300">{fmtPct(o.discount)}</td>
                  <td className={`whitespace-nowrap px-3 py-2 text-right tabular-nums ${o.profit < 0 ? 'text-red-400' : 'text-emerald-400'}`}>{fmtCurrency2(o.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-800 p-3 text-xs text-slate-400">
          <span>Showing {rows.length} of {filtered.length} rows</span>
          <div className="flex items-center gap-2">
            <button disabled={safePage === 0} onClick={() => setPage((p) => p - 1)} className="rounded-md border border-slate-700 px-2.5 py-1 disabled:opacity-40 hover:bg-slate-800">Prev</button>
            <span>Page {safePage + 1} / {pageCount}</span>
            <button disabled={safePage >= pageCount - 1} onClick={() => setPage((p) => p + 1)} className="rounded-md border border-slate-700 px-2.5 py-1 disabled:opacity-40 hover:bg-slate-800">Next</button>
          </div>
        </div>
      </Card>
    </div>
  );
}
