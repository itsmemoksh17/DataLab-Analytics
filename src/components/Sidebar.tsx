import { LayoutDashboard, Table2, Sigma, BarChart3, Lightbulb, FlaskConical, type LucideIcon } from 'lucide-react';
import type { View } from '../App';
import { PALETTE } from '../lib/stats';

const NAV: { id: View; label: string; icon: LucideIcon; hint: string }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, hint: 'KPIs & trends' },
  { id: 'dataset', label: 'Dataset', icon: Table2, hint: 'DataFrame view' },
  { id: 'statistics', label: 'Statistics', icon: Sigma, hint: 'describe & corr' },
  { id: 'visualizations', label: 'Plots', icon: BarChart3, hint: 'Chart gallery' },
  { id: 'insights', label: 'Insights', icon: Lightbulb, hint: 'Findings' },
];

export default function Sidebar({ view, setView, orderCount }: {
  view: View; setView: (v: View) => void; orderCount: number;
}) {
  return (
    <aside className="sticky top-0 flex h-screen w-[68px] shrink-0 flex-col border-r border-slate-800 bg-slate-950/95 px-2 py-4 md:w-60 md:px-3">
      <div className="flex items-center gap-2.5 px-1 pb-5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl" style={{ background: `linear-gradient(135deg, ${PALETTE[0]}, ${PALETTE[2]})` }}>
          <FlaskConical className="h-5 w-5 text-white" />
        </div>
        <div className="hidden md:block">
          <p className="text-sm font-semibold text-slate-100">DataLab</p>
          <p className="text-[10px] text-slate-500">Analytics Studio</p>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map((item) => {
          const active = view === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              title={item.label}
              className={active
                ? 'flex items-center gap-3 rounded-xl bg-slate-800/80 px-2.5 py-2.5 text-slate-100 md:px-3'
                : 'flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-slate-400 transition-colors hover:bg-slate-800/40 hover:text-slate-200 md:px-3'}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="hidden md:block">
                <span className="block text-sm font-medium">{item.label}</span>
                <span className="block text-[10px] text-slate-500">{item.hint}</span>
              </span>
            </button>
          );
        })}
      </nav>
      <div className="hidden border-t border-slate-800 pt-3 md:block">
        <p className="px-1 text-[10px] uppercase tracking-wider text-slate-600">Dataset</p>
        <p className="px-1 text-xs text-slate-400">{orderCount} rows loaded</p>
      </div>
    </aside>
  );
}
