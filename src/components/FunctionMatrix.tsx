import React from 'react';
import type { NistFunction } from '../data/nistCsfData';
import { ShieldCheck, Eye, Lock, Zap, MessageSquareCode, RotateCcw } from 'lucide-react';

interface FunctionMatrixProps {
  data: NistFunction[];
  selectedFunctionId: string | null;
  setSelectedFunctionId: (id: string | null) => void;
}

const functionIcons: Record<string, React.ComponentType<any>> = {
  GV: ShieldCheck,
  ID: Eye,
  PR: Lock,
  DE: Zap,
  RS: MessageSquareCode,
  RC: RotateCcw,
};

// Trend mappings vs last month per function
const functionTrends: Record<string, { text: string; polarity: 'pos' | 'neg' | 'neu' }> = {
  GV: { text: '+3% vs last month', polarity: 'pos' },
  ID: { text: '+1% vs last month', polarity: 'pos' },
  PR: { text: '0% change', polarity: 'neu' },
  DE: { text: '+5% vs last month', polarity: 'pos' },
  RS: { text: '0% change', polarity: 'neu' },
  RC: { text: '-2% vs last month', polarity: 'neg' }
};

// Helper to determine the next recommended action dynamically
const getRecommendedAction = (funcId: string, unresolvedControlIds: string[]): string => {
  switch (funcId) {
    case 'GV':
      if (unresolvedControlIds.includes('GV.RM-01')) {
        return 'Draft and approve Enterprise Risk Appetite Statement and Tiered Asset Risk Threshold guidelines.';
      }
      if (unresolvedControlIds.includes('GV.OC-02')) {
        return 'Establish legal compliance reviews and sign-off processes for regional GDPR compliance matrices.';
      }
      return 'Perform annual strategy mapping and board sign-offs.';
    case 'ID':
      if (unresolvedControlIds.includes('ID.AM-02')) {
        return 'Configure MDM or automated CMDB scans to eliminate shadow software software inventory discrepancies.';
      }
      return 'Conduct full hardware asset tagging across regional systems.';
    case 'PR':
      return 'Enforce hardware-based FIDO2 MFA credentials on all Tier-1 root cloud credentials and VPN gateways.';
    case 'DE':
      return 'Integrate EDR agents into all corporate endpoints and configure 24/7 SIEM monitoring integrations.';
    case 'RS':
      return 'Establish incident handling response guides and run corporate tabletop simulation exercises.';
    case 'RC':
      return 'Schedule quarterly immutable DR air-gap backup restoration drills to verify RTO/RPO metrics.';
    default:
      return 'Conduct internal control self-assessments to verify compliance guidelines.';
  }
};

export const FunctionMatrix: React.FC<FunctionMatrixProps> = ({
  data,
  selectedFunctionId,
  setSelectedFunctionId,
}) => {
  return (
    <div className="w-full font-sans">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-cyber-border">
        <h3 className="text-sm font-bold tracking-wider text-brand-secondary uppercase font-mono">
          NIST CSF 2.0 Operational Functions
        </h3>
        {selectedFunctionId && (
          <button
            onClick={() => setSelectedFunctionId(null)}
            className="text-xs text-brand-secondary hover:text-brand-primary font-mono font-bold transition-colors cursor-pointer border border-cyber-border px-3 py-1 rounded bg-cyber-card focus:outline-none"
          >
            Clear Filter [x]
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((fn) => {
          const Icon = functionIcons[fn.id] || ShieldCheck;
          const isSelected = selectedFunctionId === fn.id;
          const trend = functionTrends[fn.id] || { text: '0% change', polarity: 'neu' };

          // Aggregate statistics for this function card
          let totalScore = 0;
          let controlCount = 0;
          let failedCount = 0;
          let criticalCount = 0;
          const unresolvedControlIds: string[] = [];

          fn.categories.forEach((cat) => {
            cat.controls.forEach((ctrl) => {
              controlCount++;
              totalScore += ctrl.score;

              const isUnresolved = ctrl.complianceStatus !== 'Compliant';

              if (isUnresolved) {
                unresolvedControlIds.push(ctrl.id);
                if (ctrl.complianceStatus === 'Non-Compliant') {
                  failedCount++;
                }
                if (ctrl.severity === 'Critical') {
                  criticalCount++;
                }
              }
            });
          });

          const coveragePercent = controlCount > 0 ? Math.round(totalScore / controlCount) : 0;
          const recommendation = getRecommendedAction(fn.id, unresolvedControlIds);

          // Light theme styling parameters
          const cardClasses = isSelected
            ? 'border-brand-action bg-white ring-1 ring-brand-action/20 shadow-sm'
            : 'border-cyber-border bg-cyber-panel hover:border-brand-muted hover:bg-cyber-hover';

          return (
            <div
              key={fn.id}
              onClick={() => setSelectedFunctionId(isSelected ? null : fn.id)}
              className={`p-6 rounded-lg border text-left flex flex-col justify-between min-h-[240px] relative group cursor-pointer transition-all duration-150 ${cardClasses}`}
            >
              <div className="space-y-3">
                {/* Header Row */}
                <div className="flex justify-between items-start w-full">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-cyber-card border border-cyber-border text-brand-secondary uppercase">
                      {fn.id}
                    </span>
                    <h4 className="text-sm font-bold text-brand-primary tracking-tight mt-1">
                      {fn.name}
                    </h4>
                  </div>
                  <div className="p-2.5 rounded bg-cyber-card border border-cyber-border text-brand-secondary group-hover:text-brand-primary transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-brand-secondary leading-relaxed line-clamp-2">
                  {fn.description}
                </p>
              </div>

              {/* Action and metrics footer */}
              <div className="space-y-3.5 pt-3.5 border-t border-cyber-border w-full">
                {/* Metrics grid */}
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-brand-secondary uppercase block">Coverage</span>
                    <span className="font-sans font-bold text-brand-primary">
                      {coveragePercent}%
                    </span>
                  </div>
                  <div className="space-y-0.5 border-l border-cyber-border pl-3">
                    <span className="text-[9px] text-brand-secondary uppercase block">Failed</span>
                    <span className={`font-sans font-bold ${failedCount > 0 ? 'text-brand-critical' : 'text-brand-primary'}`}>
                      {failedCount}
                    </span>
                  </div>
                  <div className="space-y-0.5 border-l border-cyber-border pl-3">
                    <span className="text-[9px] text-brand-secondary uppercase block">Critical</span>
                    <span className={`font-sans font-bold ${criticalCount > 0 ? 'text-brand-critical' : 'text-brand-primary'}`}>
                      {criticalCount}
                    </span>
                  </div>
                </div>

                {/* Dynamic Trend and Recommended Next Action */}
                <div className="text-xs pt-2 border-t border-cyber-border/40 space-y-1">
                  <div className="flex items-center justify-between text-[9px] font-mono">
                    <span className="text-brand-action uppercase font-bold tracking-wider">Next Recommended Action</span>
                    <span className={`font-bold ${
                      trend.polarity === 'pos' ? 'text-brand-success' : trend.polarity === 'neg' ? 'text-brand-critical' : 'text-brand-secondary'
                    }`}>
                      {trend.text}
                    </span>
                  </div>
                  <p className="text-xs text-brand-primary leading-snug line-clamp-2 italic">
                    {recommendation}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
