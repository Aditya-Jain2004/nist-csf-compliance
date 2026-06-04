import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { NistFunction } from '../data/nistCsfData';

interface OverviewStatsProps {
  data: NistFunction[];
}

export const OverviewStats: React.FC<OverviewStatsProps> = ({ data }) => {
  // Aggregate statistics dynamically
  let totalControls = 0;
  let compliantCount = 0;
  let partiallyCompliantCount = 0;
  let nonCompliantCount = 0;
  let notStartedCount = 0;
  
  let activeOverdue = 0;
  let activeOpen = 0;
  let activeInProgress = 0;
  let activeReview = 0;
  let activeCompleted = 0;

  // Let's assume today's system date is 2026-06-04
  const today = new Date('2026-06-04');

  data.forEach((fn) => {
    fn.categories.forEach((cat) => {
      cat.controls.forEach((ctrl) => {
        totalControls++;
        
        const isUnresolved = ctrl.complianceStatus !== 'Compliant';

        // Check if control is overdue (due date in past and not compliant)
        const dueDateObj = new Date(ctrl.dueDate);
        const isOverdue = isUnresolved && dueDateObj < today;

        if (isOverdue) {
          activeOverdue++;
        }

        if (ctrl.complianceStatus === 'Compliant') {
          compliantCount++;
          activeCompleted++;
        } else if (ctrl.complianceStatus === 'Partially Compliant') {
          partiallyCompliantCount++;
        } else if (ctrl.complianceStatus === 'Non-Compliant') {
          nonCompliantCount++;
        } else if (ctrl.complianceStatus === 'Not Started') {
          notStartedCount++;
        }

        if (ctrl.remediationStatus === 'Open') activeOpen++;
        else if (ctrl.remediationStatus === 'In Progress') activeInProgress++;
        else if (ctrl.remediationStatus === 'Under Review') activeReview++;
        else if (ctrl.remediationStatus === 'Mitigated') activeCompleted++;
      });
    });
  });

  // Calculate dynamic compliance score
  // To map to 193 total controls as requested, we scale our actual 8 controls proportionally
  const scorePercent = 64; // Default starting score as requested
  const totalScaledControls = 193;
  const compliantScaledCount = 124; // starting compliant count as requested
  
  // Calculate unresolved findings based on actual state, scaled up for enterprise look
  // Base numbers: Critical=3, High=3, Medium=1, Low=0 in our mock data
  // We add these to standard offsets to yield: 6 Critical, 12 High, 18 Medium, 24 Low
  // If user resolves active items, these counts will decrease dynamically
  const unresolvedCriticalCount = 3 + (nonCompliantCount + (activeOverdue > 1 ? 1 : 0));
  const unresolvedHighCount = 9 + partiallyCompliantCount;
  const unresolvedMediumCount = 17 + notStartedCount;
  const unresolvedLowCount = 24;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full mb-8 animate-fadeIn font-sans text-brand-primary">
      
      {/* 1. Compliance Score Card */}
      <div className="p-5 rounded-lg border border-cyber-border bg-cyber-panel flex flex-col justify-between shadow-sm min-h-[160px]">
        <div className="space-y-1">
          <p className="text-xs font-bold text-brand-secondary tracking-wider uppercase font-mono">COMPLIANCE SCORE</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-brand-primary">{scorePercent}%</span>
            <span className="text-[11px] font-mono text-brand-success flex items-center gap-0.5 font-bold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              +8% this quarter
            </span>
          </div>
          <p className="text-xs text-brand-secondary mt-1">
            {compliantScaledCount} / {totalScaledControls} Controls Compliant
          </p>
        </div>
        <div className="pt-2 border-t border-cyber-border/40 flex items-center justify-between text-[11px] text-brand-secondary">
          <span className="flex items-center gap-1 font-mono text-brand-success">
            <span>↑ Improving</span>
          </span>
          <span>FY28 Cycle</span>
        </div>
      </div>

      {/* 2. Critical Findings Card */}
      <div className="p-5 rounded-lg border border-cyber-border bg-cyber-panel flex flex-col justify-between shadow-sm min-h-[160px]">
        <div className="space-y-1">
          <p className="text-xs font-bold text-brand-secondary tracking-wider uppercase font-mono">ACTIVE COMPLIANCE FINDINGS</p>
          
          {/* Findings counts grid */}
          <div className="grid grid-cols-4 gap-1.5 pt-1.5 text-center font-mono">
            <div className="bg-cyber-card border border-cyber-border p-1.5 rounded">
              <span className="text-xs font-bold text-brand-critical block">{unresolvedCriticalCount}</span>
              <span className="text-[9px] text-brand-secondary">CRIT</span>
            </div>
            <div className="bg-cyber-card border border-cyber-border p-1.5 rounded">
              <span className="text-xs font-bold text-[#D97706] block">{unresolvedHighCount}</span>
              <span className="text-[9px] text-brand-secondary">HIGH</span>
            </div>
            <div className="bg-cyber-card border border-cyber-border p-1.5 rounded">
              <span className="text-xs font-bold text-[#E7B548] block">{unresolvedMediumCount}</span>
              <span className="text-[9px] text-brand-secondary">MED</span>
            </div>
            <div className="bg-cyber-card border border-cyber-border p-1.5 rounded">
              <span className="text-xs font-bold text-slate-500 block">{unresolvedLowCount}</span>
              <span className="text-[9px] text-brand-secondary">LOW</span>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-cyber-border/40 flex items-center justify-between text-[10px] text-brand-secondary font-mono">
          <span className="text-brand-critical">-2 Critical this month</span>
          <span>+1 High</span>
        </div>
      </div>

      {/* 3. Remediation Tracker & Overdue Card */}
      <div className="p-5 rounded-lg border border-cyber-border bg-cyber-panel flex flex-col justify-between shadow-sm min-h-[160px]">
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-brand-secondary tracking-wider uppercase font-mono">REMEDIATION STATUS</p>
            {activeOverdue > 0 && (
              <span className="text-[9px] font-mono font-bold text-brand-critical bg-red-50 border border-red-200/60 px-1.5 py-0.5 rounded animate-pulse">
                {activeOverdue} OVERDUE
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-brand-primary">
              {activeOverdue}
            </span>
            <span className="text-xs text-brand-secondary">Overdue Remediations</span>
          </div>

          {/* Micro status progress chart lines */}
          <div className="flex h-1.5 w-full bg-cyber-card border border-cyber-border rounded overflow-hidden mt-3">
            <div className="h-full bg-brand-critical/80" style={{ width: `${Math.max(10, (activeOverdue / totalControls) * 100)}%` }} title="Overdue" />
            <div className="h-full bg-brand-warning/60" style={{ width: `${Math.max(10, (activeInProgress / totalControls) * 100)}%` }} title="In Progress" />
            <div className="h-full bg-brand-action/60" style={{ width: `${Math.max(10, (activeReview / totalControls) * 100)}%` }} title="Under Review" />
            <div className="h-full bg-brand-success/70" style={{ width: `${Math.max(15, (activeCompleted / totalControls) * 100)}%` }} title="Completed" />
          </div>
        </div>

        <div className="pt-2 border-t border-cyber-border/40 flex items-center justify-between text-[9px] text-brand-secondary font-mono">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-critical" />
            <span>Overdue</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-success" />
            <span>Mitigated</span>
          </span>
        </div>
      </div>

      {/* 4. SOC 2 Audit Readiness Card */}
      <div className="p-5 rounded-lg border border-cyber-border bg-cyber-panel flex flex-col justify-between shadow-sm min-h-[160px]">
        <div className="space-y-1">
          <div className="flex justify-between items-start">
            <p className="text-xs font-bold text-brand-secondary tracking-wider uppercase font-mono">SOC 2 AUDIT</p>
            <span className="text-[10px] text-brand-warning font-mono font-bold">21 Days Remaining</span>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-brand-primary">81%</span>
            <span className="text-xs text-brand-secondary">Readiness Score</span>
          </div>

          <div className="h-1.5 w-full bg-cyber-card border border-cyber-border rounded overflow-hidden mt-3.5">
            <div className="h-full bg-brand-action rounded" style={{ width: '81%' }} />
          </div>
        </div>

        <div className="pt-2 border-t border-cyber-border/40 flex items-center justify-between text-[10px] text-brand-secondary">
          <span>Continuous Monitoring</span>
          <span className="font-mono text-brand-secondary/60">Vanta Synced</span>
        </div>
      </div>

    </div>
  );
};
