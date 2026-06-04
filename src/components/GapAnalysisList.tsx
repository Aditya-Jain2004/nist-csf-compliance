import React, { useState } from 'react';
import { 
  ChevronRight, LayoutGrid, List, User, Calendar, Check, AlertOctagon, ArrowLeftRight
} from 'lucide-react';
import type { NistFunction, NistControl } from '../data/nistCsfData';

interface GapAnalysisListProps {
  data: NistFunction[];
  onUpdateControl: (functionId: string, controlId: string, updatedControl: Partial<NistControl>) => void;
}

export const GapAnalysisList: React.FC<GapAnalysisListProps> = ({ data, onUpdateControl }) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM'>('ALL');

  // Today's date reference
  const today = new Date('2026-06-04');

  const getOverdueDays = (dueDateStr: string) => {
    const due = new Date(dueDateStr);
    const diffTime = today.getTime() - due.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  // Flatten all controls from all functions
  const allControls: { functionId: string; control: NistControl }[] = [];
  data.forEach((fn) => {
    fn.categories.forEach((cat) => {
      cat.controls.forEach((ctrl) => {
        allControls.push({
          functionId: fn.id,
          control: ctrl
        });
      });
    });
  });

  // Filter controls based on severity
  const filteredControls = allControls.filter(({ control }) => {
    if (severityFilter === 'ALL') return true;
    return control.severity.toUpperCase() === severityFilter;
  });

  // Organize controls into columns based on remediationStatus
  const columns = {
    open: filteredControls.filter(({ control }) => control.remediationStatus === 'Open'),
    inProgress: filteredControls.filter(({ control }) => control.remediationStatus === 'In Progress'),
    review: filteredControls.filter(({ control }) => control.remediationStatus === 'Under Review'),
    completed: filteredControls.filter(({ control }) => control.remediationStatus === 'Mitigated')
  };

  // Status transitions mapping
  const transitionStatus = (functionId: string, controlId: string, currentStatus: NistControl['remediationStatus'], direction: 'forward' | 'backward') => {
    let nextRemediation: NistControl['remediationStatus'] = currentStatus;
    let nextCompliance: NistControl['complianceStatus'] = 'Partially Compliant';
    let nextScore = 50;

    if (direction === 'forward') {
      if (currentStatus === 'Open') {
        nextRemediation = 'In Progress';
        nextCompliance = 'Partially Compliant';
        nextScore = 40;
      } else if (currentStatus === 'In Progress') {
        nextRemediation = 'Under Review';
        nextCompliance = 'Partially Compliant';
        nextScore = 75;
      } else if (currentStatus === 'Under Review') {
        nextRemediation = 'Mitigated';
        nextCompliance = 'Compliant';
        nextScore = 100;
      }
    } else {
      if (currentStatus === 'Mitigated') {
        nextRemediation = 'Under Review';
        nextCompliance = 'Partially Compliant';
        nextScore = 75;
      } else if (currentStatus === 'Under Review') {
        nextRemediation = 'In Progress';
        nextCompliance = 'Partially Compliant';
        nextScore = 40;
      } else if (currentStatus === 'In Progress') {
        nextRemediation = 'Open';
        nextCompliance = 'Non-Compliant';
        nextScore = 0;
      }
    }

    onUpdateControl(functionId, controlId, {
      remediationStatus: nextRemediation,
      complianceStatus: nextCompliance,
      score: nextScore
    });
  };

  const getSeverityStyle = (severity: NistControl['severity']) => {
    switch (severity) {
      case 'Critical':
        return 'text-brand-critical bg-brand-critical/10 border-brand-critical/20';
      case 'High':
      case 'Medium':
        return 'text-brand-warning bg-brand-warning/10 border-brand-warning/20';
      default:
        return 'text-brand-secondary bg-cyber-card border-cyber-border/40';
    }
  };

  return (
    <div className="w-full space-y-6 animate-fadeIn font-sans text-brand-primary">
      {/* Remediations Dashboard Header */}
      <div className="p-6 rounded-xl border border-cyber-border/30 bg-cyber-panel flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-brand-primary flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-brand-secondary" />
            Remediation tracker
          </h2>
          <p className="text-xs text-brand-secondary">
            Coordinate incident mitigation workflows, track milestones, and progress controls through compliance gates.
          </p>
        </div>

        {/* Action Controls Toolbar */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          {/* Severity Filters */}
          <div className="flex bg-cyber-card border border-cyber-border p-1 rounded-lg">
            {[
              { key: 'ALL', label: 'All' },
              { key: 'CRITICAL', label: 'Critical' },
              { key: 'HIGH', label: 'High' },
              { key: 'MEDIUM', label: 'Medium' }
            ].map((sev) => (
              <button
                key={sev.key}
                onClick={() => setSeverityFilter(sev.key as any)}
                className={`px-3 py-1 text-[10px] font-bold tracking-wider rounded transition-all cursor-pointer ${
                  severityFilter === sev.key
                    ? 'bg-cyber-panel text-brand-primary shadow-sm border border-cyber-border/40'
                    : 'text-brand-secondary hover:text-brand-primary'
                }`}
              >
                {sev.label}
              </button>
            ))}
          </div>

          {/* View Toggles */}
          <div className="flex bg-cyber-card border border-cyber-border p-1 rounded-lg">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-cyber-panel text-brand-primary shadow-sm border border-cyber-border/40'
                  : 'text-brand-secondary hover:text-brand-primary'
              }`}
              title="Kanban Board"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-cyber-panel text-brand-primary shadow-sm border border-cyber-border/40'
                  : 'text-brand-secondary hover:text-brand-primary'
              }`}
              title="Table Registry"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'kanban' ? (
        /* Kanban Board View */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* 1. Open Column */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2 font-mono">
              <span className="text-xs font-bold text-brand-secondary tracking-wider">Open</span>
              <span className="text-[10px] font-mono font-bold text-brand-secondary bg-cyber-card px-2 py-0.5 rounded border border-cyber-border/40">
                {columns.open.length}
              </span>
            </div>
            <div className="space-y-4 min-h-[550px] p-2.5 bg-cyber-card/65 border border-cyber-border/60 rounded-xl">
              {columns.open.map(({ functionId, control }) => (
                <KanbanCard 
                  key={control.id} 
                  control={control} 
                  functionId={functionId}
                  today={today}
                  onMove={(dir) => transitionStatus(functionId, control.id, control.remediationStatus, dir)}
                  getSeverityStyle={getSeverityStyle}
                />
              ))}
              {columns.open.length === 0 && (
                <div className="py-12 text-center text-xs text-brand-secondary italic">No open issues</div>
              )}
            </div>
          </div>

          {/* 2. In Progress Column */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2 font-mono">
              <span className="text-xs font-bold text-brand-secondary tracking-wider">In progress</span>
              <span className="text-[10px] font-mono font-bold text-brand-secondary bg-cyber-card px-2 py-0.5 rounded border border-cyber-border/40">
                {columns.inProgress.length}
              </span>
            </div>
            <div className="space-y-4 min-h-[550px] p-2.5 bg-cyber-card/65 border border-cyber-border/60 rounded-xl">
              {columns.inProgress.map(({ functionId, control }) => (
                <KanbanCard 
                  key={control.id} 
                  control={control} 
                  functionId={functionId}
                  today={today}
                  onMove={(dir) => transitionStatus(functionId, control.id, control.remediationStatus, dir)}
                  getSeverityStyle={getSeverityStyle}
                />
              ))}
              {columns.inProgress.length === 0 && (
                <div className="py-12 text-center text-xs text-brand-secondary italic">No active remediations</div>
              )}
            </div>
          </div>

          {/* 3. Review Column */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2 font-mono">
              <span className="text-xs font-bold text-brand-secondary tracking-wider">Under review</span>
              <span className="text-[10px] font-mono font-bold text-brand-secondary bg-cyber-card px-2 py-0.5 rounded border border-cyber-border/40">
                {columns.review.length}
              </span>
            </div>
            <div className="space-y-4 min-h-[550px] p-2.5 bg-cyber-card/65 border border-cyber-border/60 rounded-xl">
              {columns.review.map(({ functionId, control }) => (
                <KanbanCard 
                  key={control.id} 
                  control={control} 
                  functionId={functionId}
                  today={today}
                  onMove={(dir) => transitionStatus(functionId, control.id, control.remediationStatus, dir)}
                  getSeverityStyle={getSeverityStyle}
                />
              ))}
              {columns.review.length === 0 && (
                <div className="py-12 text-center text-xs text-brand-secondary italic">No items under review</div>
              )}
            </div>
          </div>

          {/* 4. Completed Column */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2 font-mono">
              <span className="text-xs font-bold text-brand-secondary tracking-wider">Completed</span>
              <span className="text-[10px] font-mono font-bold text-brand-secondary bg-cyber-card px-2 py-0.5 rounded border border-cyber-border/40">
                {columns.completed.length}
              </span>
            </div>
            <div className="space-y-4 min-h-[550px] p-2.5 bg-cyber-card/65 border border-cyber-border/60 rounded-xl">
              {columns.completed.map(({ functionId, control }) => (
                <KanbanCard 
                  key={control.id} 
                  control={control} 
                  functionId={functionId}
                  today={today}
                  onMove={(dir) => transitionStatus(functionId, control.id, control.remediationStatus, dir)}
                  getSeverityStyle={getSeverityStyle}
                />
              ))}
              {columns.completed.length === 0 && (
                <div className="py-12 text-center text-xs text-brand-secondary italic">No completed controls</div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ServiceNow Table View */
        <div className="rounded-xl border border-cyber-border/30 bg-cyber-panel overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-cyber-border bg-cyber-card font-mono text-[10px] text-brand-secondary font-bold select-none">
                <th className="py-3 px-4">Ref</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Control description</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Remediation target</th>
                <th className="py-3 px-4">Workflow status</th>
                <th className="py-3 px-4 text-right">Workflow change</th>
              </tr>
            </thead>
            <tbody>
              {filteredControls.map(({ functionId, control }) => {
                const isOverdue = control.complianceStatus !== 'Compliant' && new Date(control.dueDate) < today;
                return (
                  <tr 
                    key={control.id} 
                    className={`border-b border-cyber-border/20 hover:bg-cyber-panel/40 hover:shadow-[inset_3px_0_0_0_#4F7CFF] transition-all duration-200 ${
                      isOverdue ? 'bg-brand-critical/5' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-primary">
                      {control.id} {isOverdue && <span className="text-brand-critical animate-pulse font-extrabold">⚠️</span>}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${getSeverityStyle(control.severity)}`}>
                        {control.severity.toLowerCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 min-w-[220px]">
                      <div className="space-y-0.5">
                        <h4 className="font-bold text-brand-primary">{control.name}</h4>
                        <p className="text-xs text-brand-secondary line-clamp-1">{control.description}</p>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-brand-secondary">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 opacity-60" />
                        <span>{control.owner}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {isOverdue ? (
                        <div className="relative group inline-flex items-center gap-1.5 cursor-help">
                          <span className="text-brand-critical font-semibold">{control.dueDate}</span>
                          <span className="text-brand-critical animate-pulse font-extrabold">⚠️</span>
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 hidden group-hover:flex flex-col items-center z-50 animate-tooltipFade pointer-events-none">
                            <div className="bg-slate-950 text-brand-primary text-[10px] font-mono border border-cyber-border px-2.5 py-1.5 rounded shadow-2xl whitespace-nowrap flex items-center gap-1.5 leading-none">
                              <span className="w-1.5 h-1.5 rounded-full bg-brand-critical animate-pulse" />
                              <span>This action item is <strong className="text-brand-critical">{getOverdueDays(control.dueDate)}</strong> days overdue</span>
                            </div>
                            <div className="w-2 h-2 bg-slate-950 border-r border-b border-cyber-border rotate-45 -mt-1.5" />
                          </div>
                        </div>
                      ) : (
                        <span className="text-brand-secondary flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 opacity-60" />
                          <span>{control.dueDate}</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                        isOverdue
                          ? 'text-brand-critical bg-brand-critical/10'
                          : control.remediationStatus === 'Mitigated'
                          ? 'text-brand-success bg-brand-success/10'
                          : control.remediationStatus === 'Under Review'
                          ? 'text-brand-secondary bg-cyber-panel shadow-sm border border-cyber-border/40'
                          : control.remediationStatus === 'In Progress'
                          ? 'text-brand-warning bg-brand-warning/10'
                          : 'text-brand-secondary bg-cyber-card'
                      }`}>
                        {isOverdue ? 'overdue' : control.remediationStatus.toLowerCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex gap-1.5">
                        {control.remediationStatus !== 'Open' && (
                          <button
                            onClick={() => transitionStatus(functionId, control.id, control.remediationStatus, 'backward')}
                            className="px-2 py-1 text-[10px] font-semibold border border-cyber-border hover:border-brand-primary hover:text-brand-primary hover:bg-cyber-card rounded transition-all duration-150 active:scale-95 cursor-pointer"
                          >
                            Demote
                          </button>
                        )}
                        {control.remediationStatus !== 'Mitigated' && (
                          <button
                            onClick={() => transitionStatus(functionId, control.id, control.remediationStatus, 'forward')}
                            className="px-2 py-1 text-[10px] font-semibold bg-cyber-panel border border-cyber-border hover:border-brand-action hover:bg-brand-action hover:text-white rounded transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 cursor-pointer shadow-sm"
                          >
                            Promote
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* Kanban Card Component */
interface KanbanCardProps {
  control: NistControl;
  functionId: string;
  today: Date;
  onMove: (direction: 'forward' | 'backward') => void;
  getSeverityStyle: (sev: NistControl['severity']) => string;
}

const KanbanCard: React.FC<KanbanCardProps> = ({ control, today, onMove, getSeverityStyle }) => {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const isOverdue = control.complianceStatus !== 'Compliant' && new Date(control.dueDate) < today;

  return (
    <div className={`p-4 rounded-xl border transition-all duration-150 space-y-3.5 group ${
      isOverdue 
        ? 'border-brand-critical/30 bg-red-50/40 hover:border-brand-critical/60 hover:shadow-sm' 
        : 'border-cyber-border bg-cyber-panel hover:border-cyber-border/80 hover:shadow-sm'
    }`}>
      {/* Code, Overdue label and Severity badge */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono font-bold text-brand-secondary flex items-center gap-1">
          {control.id} {isOverdue && <span className="text-brand-critical font-extrabold animate-pulse">⚠️</span>}
        </span>
        <div className="flex items-center gap-1.5">
          {isOverdue && (
            <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded bg-brand-critical/10 text-brand-critical">
              Overdue
            </span>
          )}
          <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border ${getSeverityStyle(control.severity)}`}>
            {control.severity.toLowerCase()}
          </span>
        </div>
      </div>

      {/* Control Details */}
      <div className="space-y-1">
        <h4 className="text-xs font-bold leading-snug text-brand-primary line-clamp-2">
          {control.name}
        </h4>
        <p className="text-xs text-brand-secondary line-clamp-2 leading-relaxed">
          {control.description}
        </p>
      </div>

      {/* Owner and Date metadata */}
      <div className="flex items-center justify-between text-[10px] text-brand-secondary pt-2 border-t border-cyber-border/40 font-mono">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-full bg-cyber-card border border-cyber-border/40 flex items-center justify-center text-[9px] font-extrabold text-brand-action">
            {getInitials(control.owner)}
          </div>
          <span className="truncate max-w-[80px]" title={control.owner}>
            {control.owner.split(' ')[0]}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className={`w-3.5 h-3.5 ${isOverdue ? 'text-brand-critical' : 'text-brand-secondary/60'}`} />
          <span className={isOverdue ? 'text-brand-critical font-bold' : ''}>{control.dueDate.substring(5)}</span>
        </div>
      </div>

      {/* Column Transition actions (Click-to-Move) */}
      <div className="flex items-center gap-1.5 pt-2 border-t border-cyber-border/40">
        {control.remediationStatus !== 'Open' && (
          <button
            onClick={() => onMove('backward')}
            className="flex-1 flex items-center justify-center gap-1 py-1 text-[9px] font-bold text-brand-secondary hover:text-brand-primary hover:bg-cyber-hover rounded border border-cyber-border transition-colors cursor-pointer"
            title="Move back"
          >
            <ArrowLeftRight className="w-3 h-3 rotate-180" />
            <span>Back</span>
          </button>
        )}
        {control.remediationStatus !== 'Mitigated' && (
          <button
            onClick={() => onMove('forward')}
            className="flex-1 flex items-center justify-center gap-1 py-1 text-[9px] font-bold text-white bg-brand-action hover:bg-blue-700 rounded transition-all cursor-pointer"
            title="Advance status"
          >
            <span>{control.remediationStatus === 'Open' ? 'Start' : control.remediationStatus === 'In Progress' ? 'Review' : 'Approve'}</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        )}
        {control.remediationStatus === 'Mitigated' && (
          <div className="w-full flex items-center justify-center gap-1 py-1 text-[9px] font-bold text-brand-success bg-brand-success/10 rounded">
            <Check className="w-3 h-3" />
            <span>Mitigated</span>
          </div>
        )}
      </div>
    </div>
  );
};
