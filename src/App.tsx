import { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Overview from './components/Overview';
import DataTable from './components/DataTable';
import Statistics from './components/Statistics';
import Visualizations from './components/Visualizations';
import Insights from './components/Insights';
import { Loader } from './components/ui';
import type { Order } from './lib/types';

export type View = 'overview' | 'dataset' | 'statistics' | 'visualizations' | 'insights';

export default function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>('overview');

  useEffect(() => {
    let active = true;
    fetch('/api/orders')
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load dataset (' + r.status + ')');
        return r.json();
      })
      .then((data: Order[]) => {
        if (active) { setOrders(data); setLoading(false); }
      })
      .catch((err) => {
        if (active) { setError(err.message); setLoading(false); }
      });
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <Loader label="Loading dataset from database…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-950 px-6 text-center text-slate-300">
        <AlertCircle className="h-8 w-8 text-red-400" />
        <p className="font-medium">Couldn't load the dataset</p>
        <p className="text-sm text-slate-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar view={view} setView={setView} orderCount={orders.length} />
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/80 px-6 py-3 backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-base font-semibold capitalize text-slate-100">{view}</h1>
              <p className="truncate text-xs text-slate-500">DataLab Analytics · E-commerce orders dataset</p>
            </div>
            <div className="hidden shrink-0 items-center gap-2 text-xs text-slate-500 sm:flex">
              {['NumPy', 'Pandas', 'Matplotlib', 'Seaborn'].map((t) => (
                <span key={t} className="rounded-md border border-slate-800 bg-slate-900 px-2 py-1">{t}</span>
              ))}
            </div>
          </div>
        </header>
        {view === 'overview' && <Overview orders={orders} />}
        {view === 'dataset' && <DataTable orders={orders} />}
        {view === 'statistics' && <Statistics orders={orders} />}
        {view === 'visualizations' && <Visualizations orders={orders} />}
        {view === 'insights' && <Insights orders={orders} />}
      </main>
    </div>
  );
}
