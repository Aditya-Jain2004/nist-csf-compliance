import React, { useState } from 'react';
import { 
  Search, Info, BookOpen, CheckCircle2, 
  AlertTriangle, XCircle, HelpCircle, User, Calendar
} from 'lucide-react';
import type { NistFunction, NistControl } from '../data/nistCsfData';

interface ControlLibraryProps {
  data: NistFunction[];
}

export const ControlLibrary: React.FC<ControlLibraryProps> = ({ data }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFunctionFilter, setActiveFunctionFilter] = useState<string | null>(null);

  // Flatten all controls for global searching
  const allControls: { functionId: string; functionName: string; categoryName: string; control: NistControl }[] = [];
  data.forEach((fn) => {
    fn.categories.forEach((cat) => {
      cat.controls.forEach((ctrl) => {
        allControls.push({
          functionId: fn.id,
          functionName: fn.name,
          categoryName: cat.name,
          control: ctrl
        });
      });
    });
  });

  // Filter controls by query and active function tab
  const filteredControls = allControls.filter(({ functionId, control, categoryName }) => {
    const matchesSearch = 
      control.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      control.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      control.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      categoryName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFunction = activeFunctionFilter ? functionId === activeFunctionFilter : true;

    return matchesSearch && matchesFunction;
  });

  return (
    <div className="w-full space-y-6 animate-fadeIn font-sans text-brand-primary">
      {/* Search Header Banner */}
      <div className="p-6 rounded-lg border border-cyber-border bg-cyber-panel space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-brand-primary flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-brand-secondary" />
            NIST CSF 2.0 Reference Library
          </h2>
          <p className="text-xs text-brand-secondary">
            Search framework parameters, index specific control families, and verify expected auditor implementation specs.
          </p>
        </div>

        {/* Input and Tabs */}
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-secondary" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by control code, name, or family (e.g. PR.AA-02, MFA, Backup)..."
              className="w-full bg-cyber-card border border-cyber-border rounded-lg pl-10 pr-4 py-2 text-xs text-brand-primary placeholder-brand-secondary/60 outline-none focus:border-brand-action/50 transition-colors"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 font-mono">
            <button
              onClick={() => setActiveFunctionFilter(null)}
              className={`px-3 py-1.5 rounded text-[10px] font-bold border transition-all cursor-pointer focus:outline-none ${
                activeFunctionFilter === null
                  ? 'bg-cyber-card text-brand-primary border-cyber-border'
                  : 'bg-white hover:bg-cyber-hover text-brand-secondary border-cyber-border hover:border-cyber-border/80'
              }`}
            >
              ALL
            </button>
            {data.map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveFunctionFilter(f.id)}
                className={`px-3 py-1.5 rounded text-[10px] font-bold border transition-all cursor-pointer focus:outline-none ${
                  activeFunctionFilter === f.id
                    ? 'bg-cyber-card text-brand-primary border-cyber-border'
                    : 'bg-white hover:bg-cyber-hover text-brand-secondary border-cyber-border hover:border-cyber-border/80'
                }`}
              >
                {f.id}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Library Grid */}
      {filteredControls.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredControls.map(({ functionName, categoryName, control }) => {
            let badgeColor = 'text-brand-secondary bg-cyber-card border-cyber-border';
            let StatusIcon = HelpCircle;

            if (control.complianceStatus === 'Compliant') {
              badgeColor = 'text-brand-success bg-green-50/70 border-green-200/60';
              StatusIcon = CheckCircle2;
            } else if (control.complianceStatus === 'Partially Compliant') {
              badgeColor = 'text-brand-warning bg-amber-50/70 border-amber-200/60';
              StatusIcon = AlertTriangle;
            } else if (control.complianceStatus === 'Non-Compliant') {
              badgeColor = 'text-brand-critical bg-red-50/70 border-red-200/60';
              StatusIcon = XCircle;
            }

            const isCritical = control.severity === 'Critical';
            const isHigh = control.severity === 'High';
            let severityText = 'text-brand-secondary bg-cyber-card border-cyber-border';
            if (isCritical) severityText = 'text-brand-critical bg-red-50/70 border-red-200/60';
            else if (isHigh) severityText = 'text-brand-warning bg-amber-50/70 border-amber-200/60';

            return (
              <div
                key={control.id}
                className="p-6 rounded-lg flex flex-col justify-between hover:border-brand-muted hover:bg-cyber-hover/30 transition-all border border-cyber-border bg-cyber-panel group shadow-sm"
              >
                <div className="space-y-4">
                  {/* Top metadata tags */}
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-brand-primary bg-cyber-card border border-cyber-border px-1.5 py-0.5 rounded leading-none">{control.id}</span>
                        <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded leading-none border ${severityText}`}>
                          {control.severity.toUpperCase()}
                        </span>
                      </div>
                      <span className="text-[10px] text-brand-secondary font-mono mt-0.5">{functionName} // {categoryName}</span>
                    </div>
                    
                    <span className={`flex items-center gap-1.5 text-[8px] font-mono font-bold px-2 py-0.5 rounded leading-none shrink-0 border ${badgeColor}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{control.complianceStatus === 'Partially Compliant' ? 'REVIEW' : control.complianceStatus.toUpperCase()}</span>
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-brand-primary leading-snug group-hover:text-brand-action transition-colors">
                      {control.name}
                    </h3>
                    <p className="text-xs text-brand-secondary leading-relaxed">
                      {control.description}
                    </p>
                  </div>

                  {/* Core Owner and Target Metadata */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-cyber-border/40 text-xs text-brand-secondary">
                    <span className="flex items-center gap-1.5">
                      <User className="w-4 h-4 text-brand-secondary/60 shrink-0" />
                      <span className="truncate">{control.owner}</span>
                    </span>
                    <span className="flex items-center gap-1.5 font-mono">
                      <Calendar className="w-4 h-4 text-brand-secondary/60 shrink-0" />
                      <span>Due: {control.dueDate}</span>
                    </span>
                  </div>

                  {/* Requirements Sub-List */}
                  <div className="space-y-2.5 pt-3.5 border-t border-cyber-border/40">
                    <span className="text-[10px] font-mono text-brand-secondary uppercase tracking-wider block font-bold">NIST Required Specifications</span>
                    <ul className="space-y-2">
                      {control.requirements.map((req, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-xs text-brand-primary">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyber-card border border-cyber-border mt-1.5 shrink-0" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Bottom guidance box */}
                <div className="mt-5 pt-4 border-t border-cyber-border/40 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-brand-secondary min-w-0 pr-2 italic">
                    <Info className="w-4 h-4 text-brand-secondary/55 shrink-0" />
                    <span className="truncate">Auditor Guideline: {control.guidelines}</span>
                  </div>
                  
                  <span className="text-[10px] font-mono font-bold text-brand-secondary/40 shrink-0">
                    NIST 2.0
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center rounded-lg border border-cyber-border bg-cyber-panel">
          <BookOpen className="w-8 h-8 text-brand-secondary mx-auto mb-2 opacity-50" />
          <p className="text-xs text-brand-secondary italic">No controls found matching search queries.</p>
        </div>
      )}
    </div>
  );
};
