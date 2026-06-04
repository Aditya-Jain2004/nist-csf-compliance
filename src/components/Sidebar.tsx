import React from 'react';
import { 
  Shield, LayoutDashboard, FileCheck2, AlertOctagon, 
  Library, Database, CheckCircle2
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  overallScore: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  overallScore,
}) => {
  const circumference = 2 * Math.PI * 18;
  const strokeDashoffset = circumference - (overallScore / 100) * circumference;

  return (
    <aside className="w-64 h-screen flex flex-col justify-between border-r border-cyber-border bg-cyber-panel shrink-0 p-6 z-30 font-sans select-none">
      {/* Header & Navigation */}
      <div className="space-y-8">
        {/* Simple Enterprise Logo */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-950 border border-cyber-border text-slate-350">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white">
              Compliance Suite
            </h1>
            <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              NIST CSF 2.0
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="space-y-1">
          {[
            { id: 'dashboard', label: 'Compliance Dashboard', icon: LayoutDashboard },
            { id: 'tester', label: 'Controls Testing', icon: FileCheck2 },
            { id: 'gaps', label: 'Gaps & Remediations', icon: AlertOctagon },
            { id: 'library', label: 'Reference Library', icon: Library },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-slate-950 text-white font-semibold border border-cyber-border shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
                }`}
              >
                <Icon className="w-4 h-4 opacity-80" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Compliance Rating & Sync Status */}
      <div className="space-y-5 pt-5 border-t border-cyber-border">
        
        {/* Minimalist overall score widget */}
        <div className="bg-slate-950/60 border border-cyber-border p-3.5 rounded-xl flex items-center gap-3">
          <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="20"
                cy="20"
                r="18"
                className="stroke-slate-950"
                strokeWidth="3"
                fill="transparent"
              />
              <circle
                cx="20"
                cy="20"
                r="18"
                className="stroke-indigo-455 transition-all duration-500 ease-out"
                strokeWidth="3"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-[10px] font-bold font-mono text-white">{overallScore}%</span>
          </div>

          <div className="space-y-0.5 min-w-0">
            <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-wider block">Compliance</span>
            <span className="text-xs font-bold text-slate-200 truncate block">
              {overallScore >= 80 ? 'Excellent' : overallScore >= 50 ? 'Needs Attention' : 'Critical Risk'}
            </span>
          </div>
        </div>

        {/* Sync Status indicators */}
        <div className="font-mono text-[9px] text-slate-500 space-y-1.5 p-3 rounded-lg bg-slate-950/40 border border-cyber-border">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Database className="w-3 h-3 text-slate-555" />
              <span>Database:</span>
            </span>
            <span className="text-slate-350">Connected</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              <span>Sync status:</span>
            </span>
            <span className="text-emerald-500 font-medium">Up to date</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
