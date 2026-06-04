import { Shield, LayoutDashboard, FileCheck2, AlertOctagon, Library, Radio } from 'lucide-react';

interface DashboardHeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  overallScore: number;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  currentTab,
  setCurrentTab,
  overallScore,
}) => {
  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-cyber-border/80 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Brand Logo and Title */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-600/20 border border-indigo-500/40 text-indigo-400 shadow-glow-indigo">
          <Shield className="w-5 h-5 animate-pulse" />
          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-slate-100 via-indigo-200 to-indigo-400 font-sans">
            ÆGIS COMPLIANCE
          </h1>
          <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
            <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
            NIST CSF 2.0 AUTOMATED TESTING ENGINE
          </p>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <nav className="flex items-center bg-slate-900/60 p-1 rounded-xl border border-cyber-border/40">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'tester', label: 'Controls Testing', icon: FileCheck2 },
          { id: 'gaps', label: 'Gap Analysis', icon: AlertOctagon },
          { id: 'library', label: 'Reference Library', icon: Library },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                isActive
                  ? 'bg-indigo-600/80 text-white shadow-glow-indigo border border-indigo-400/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'scale-110' : ''}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Quick Indicators & Core Score */}
      <div className="flex items-center gap-4">
        <div className="hidden lg:flex flex-col items-end text-right font-mono text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Agent Engine: Active</span>
          </div>
          <div>Database: GRCh38 / NIST 2.0</div>
        </div>

        <div className="h-8 w-[1px] bg-cyber-border hidden lg:block" />

        <div className="flex items-center gap-3 bg-indigo-950/30 px-4 py-1.5 rounded-xl border border-indigo-500/20">
          <div className="text-right">
            <p className="text-[10px] text-indigo-400 font-mono font-bold tracking-wider leading-none">OVERALL RATING</p>
            <p className="text-xs text-slate-300 font-semibold mt-0.5">
              {overallScore >= 80 ? 'EXCELLENT' : overallScore >= 50 ? 'WARNING' : 'CRITICAL'}
            </p>
          </div>
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-bold font-mono text-sm">
            {overallScore}%
          </div>
        </div>
      </div>
    </header>
  );
};
