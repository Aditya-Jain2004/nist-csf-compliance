import { useState, useEffect } from 'react';
import { initialNistData } from './data/nistCsfData';
import type { NistFunction, NistControl } from './data/nistCsfData';
import { ControlTester } from './components/ControlTester';
import { GapAnalysisList } from './components/GapAnalysisList';
import { ControlLibrary } from './components/ControlLibrary';
import { 
  Shield, LayoutDashboard, FileCheck2, AlertOctagon, Library, 
  Search, Sparkles, Send, RefreshCw,
  ArrowUpDown, TrendingUp, TrendingDown, Minus,
  AlertCircle, Clock
} from 'lucide-react';

interface ActivityItem {
  id: string;
  category: 'Audit' | 'Evidence' | 'Remediation' | 'Policy' | 'Risk';
  description: string;
  controlId: string;
  timestamp: string;
  user: string;
}

const defaultActivities: ActivityItem[] = [
  { id: '1', category: 'Remediation', description: 'Disaster recovery restoration drills report verified (Completed)', controlId: 'RC.RP-01', timestamp: '10 mins ago', user: 'Alex Rivera' },
  { id: '2', category: 'Evidence', description: 'Okta auth configurations policy matrix uploaded (Evidence Ingested)', controlId: 'PR.AA-02', timestamp: '1 hour ago', user: 'Sarah Connor' },
  { id: '3', category: 'Audit', description: 'CMDB asset inventory scans checked and signed off (Verified Audit Proof)', controlId: 'ID.AM-01', timestamp: '3 hours ago', user: 'Alex Rivera' },
  { id: '4', category: 'Policy', description: 'GDPR privacy compliance mapped controls flagged for update (Remediation In Progress)', controlId: 'GV.OC-02', timestamp: 'Yesterday', user: 'Marcus Aurelius' },
  { id: '5', category: 'Risk', description: 'Risk acceptance waiver logged for legacy server TLS configurations', controlId: 'DE.CM-01', timestamp: '2 days ago', user: 'David Vance' },
  { id: '6', category: 'Evidence', description: 'AWS KMS automatic rotation policy document uploaded', controlId: 'PR.DS-01', timestamp: '3 days ago', user: 'Michael Chen' }
];

const today = new Date('2026-06-04');

function App() {
  const [nistData, setNistData] = useState<NistFunction[]>(initialNistData);
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  // Hoisted state for Tester view selection
  const [testerFuncId, setTesterFuncId] = useState<string>('GV');
  const [testerCtrlId, setTesterCtrlId] = useState<string>('GV.OC-01');

  // Dynamic Recent Activity logs
  const [activities, setActivities] = useState<ActivityItem[]>(defaultActivities);

  // AI Copilot Panel States
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);
  const [copilotMessages, setCopilotMessages] = useState<{ sender: 'user' | 'assistant'; text: string; isCode?: boolean }[]>([
    { sender: 'assistant', text: 'Hello! I am your AI Compliance Assistant. Select one of the questions below or write a query to audit readiness, resolve control failures, or draft security guidelines.' }
  ]);
  const [customQuery, setCustomQuery] = useState<string>('');
  const [isCopilotLoading, setIsCopilotLoading] = useState<boolean>(false);

  // Immediate Attention table states
  const [sortField, setSortField] = useState<'id' | 'severity' | 'owner' | 'dueDate' | 'complianceStatus'>('severity');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [tableFilter, setTableFilter] = useState<'all' | 'critical' | 'overdue' | 'in-progress'>('all');
  const [selectedControlIds, setSelectedControlIds] = useState<string[]>([]);

  // Executive Insights Ribbon states
  const [currentInsightIndex, setCurrentInsightIndex] = useState(0);

  const insights = [
    {
      type: 'warning',
      icon: AlertCircle,
      text: 'Protect function accounts for 63% of open findings. Review MFA documentation to improve compliance posture.',
      linkTab: 'gaps'
    },
    {
      type: 'warning',
      icon: Clock,
      text: '3 overdue remediation tasks are blocking the next compliance review cycle.',
      linkTab: 'gaps'
    },
    {
      type: 'success',
      icon: TrendingUp,
      text: 'Compliance posture improved by 8% compared to the previous assessment.',
      linkTab: 'dashboard'
    },
    {
      type: 'warning',
      icon: Shield,
      text: 'PR.AA-02 remains the highest-risk unresolved control.',
      linkTab: 'gaps'
    },
    {
      type: 'success',
      icon: Sparkles,
      text: 'No critical findings have been added in the last 14 days.',
      linkTab: 'dashboard'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentInsightIndex((prevIndex) => (prevIndex + 1) % 5);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Update control compliance data
  const handleUpdateControl = (functionId: string, controlId: string, updatedControl: Partial<NistControl>) => {
    setNistData(prevData => {
      return prevData.map(fn => {
        if (fn.id !== functionId) return fn;
        return {
          ...fn,
          categories: fn.categories.map(cat => {
            return {
              ...cat,
              controls: cat.controls.map(ctrl => {
                if (ctrl.id !== controlId) return ctrl;
                return {
                  ...ctrl,
                  ...updatedControl
                };
              })
            };
          })
        };
      });
    });

    // Determine category based on update
    let logCategory: ActivityItem['category'] = 'Audit';
    let actionDesc = '';
    
    if (updatedControl.remediationStatus === 'Mitigated') {
      actionDesc = 'Remediation status advanced to Completed (Mitigated)';
      logCategory = 'Remediation';
    } else if (updatedControl.complianceStatus === 'Compliant') {
      actionDesc = 'Control testing validation checks passed (Compliant)';
      logCategory = 'Audit';
    } else if (updatedControl.uploadedFiles && updatedControl.uploadedFiles.length > 0) {
      const fileName = updatedControl.uploadedFiles[updatedControl.uploadedFiles.length - 1];
      actionDesc = `New evidence document uploaded: "${fileName}"`;
      logCategory = 'Evidence';
    } else if (updatedControl.remediationStatus) {
      actionDesc = `Remediation status changed to ${updatedControl.remediationStatus}`;
      logCategory = 'Remediation';
    } else {
      actionDesc = 'Control specification details updated';
      logCategory = 'Policy';
    }

    const newActivity: ActivityItem = {
      id: Math.random().toString(),
      category: logCategory,
      description: `${controlId}: ${actionDesc}`,
      controlId: controlId,
      timestamp: 'Just now',
      user: updatedControl.owner?.split(' ')[0] || 'Security Team'
    };

    setActivities(prev => [newActivity, ...prev]);
  };

  // Collect urgent compliance gaps
  const urgentGaps: { functionId: string; control: NistControl }[] = [];
  nistData.forEach(fn => {
    fn.categories.forEach(cat => {
      cat.controls.forEach(ctrl => {
        if (ctrl.complianceStatus !== 'Compliant') {
          urgentGaps.push({
            functionId: fn.id,
            control: ctrl
          });
        }
      });
    });
  });

  // Filter based on selected quick filter
  const filteredGaps = urgentGaps.filter(({ control }) => {
    if (tableFilter === 'critical') return control.severity === 'Critical';
    if (tableFilter === 'overdue') return new Date(control.dueDate) < today;
    if (tableFilter === 'in-progress') return control.remediationStatus === 'In Progress';
    return true;
  });

  // Sort logic for filtering
  const severityWeights = { Critical: 4, High: 3, Medium: 2, Low: 1 };
  filteredGaps.sort((a, b) => {
    let comparison = 0;
    if (sortField === 'id') {
      comparison = a.control.id.localeCompare(b.control.id);
    } else if (sortField === 'severity') {
      const wA = severityWeights[a.control.severity] || 0;
      const wB = severityWeights[b.control.severity] || 0;
      comparison = wA - wB;
    } else if (sortField === 'owner') {
      comparison = a.control.owner.localeCompare(b.control.owner);
    } else if (sortField === 'dueDate') {
      comparison = new Date(a.control.dueDate).getTime() - new Date(b.control.dueDate).getTime();
    } else if (sortField === 'complianceStatus') {
      comparison = a.control.complianceStatus.localeCompare(b.control.complianceStatus);
    }
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const getRiskTrend = (control: NistControl) => {
    if (control.complianceStatus === 'Compliant' || control.remediationStatus === 'Mitigated') {
      return { icon: TrendingDown, color: 'text-brand-success', text: 'decreasing' };
    }
    if (control.severity === 'Critical' || control.complianceStatus === 'Non-Compliant') {
      return { icon: TrendingUp, color: 'text-brand-critical', text: 'elevated' };
    }
    return { icon: Minus, color: 'text-brand-secondary/60', text: 'stable' };
  };

  const getOverdueDays = (dueDateStr: string) => {
    const due = new Date(dueDateStr);
    const diffTime = Math.abs(today.getTime() - due.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const navigateToTester = (funcId: string, ctrlId: string) => {
    setTesterFuncId(funcId);
    setTesterCtrlId(ctrlId);
    setCurrentTab('tester');
  };

  const getSeverityStyle = (severity: NistControl['severity']) => {
    switch (severity) {
      case 'Critical':
        return 'text-brand-critical bg-red-50/70 border-brand-critical/20';
      case 'High':
      case 'Medium':
        return 'text-brand-warning bg-amber-50/70 border-brand-warning/20';
      default:
        return 'text-brand-secondary bg-cyber-card border-cyber-border';
    }
  };

  // Calculate dynamic stats for tracker preview & overall counts
  let totalControls = 0;
  let kanbanOpen = 0;
  let kanbanProgress = 0;
  let kanbanReview = 0;
  let kanbanCompleted = 0;
  let activeOverdue = 0;

  // Track unresolved categories for risk heatmap
  let heatmapCritical = 0;
  let heatmapHigh = 0;
  let heatmapMedium = 0;
  let heatmapLow = 0;

  nistData.forEach(fn => {
    fn.categories.forEach(cat => {
      cat.controls.forEach(ctrl => {
        totalControls++;
        
        const isUnresolved = ctrl.complianceStatus !== 'Compliant';
        const isOverdue = isUnresolved && new Date(ctrl.dueDate) < today;
        if (isOverdue) activeOverdue++;
        
        if (ctrl.remediationStatus === 'Open') kanbanOpen++;
        else if (ctrl.remediationStatus === 'In Progress') kanbanProgress++;
        else if (ctrl.remediationStatus === 'Under Review') kanbanReview++;
        else if (ctrl.remediationStatus === 'Mitigated') kanbanCompleted++;

        // Heatmap distribution
        if (isUnresolved) {
          if (ctrl.severity === 'Critical') heatmapCritical++;
          else if (ctrl.severity === 'High') heatmapHigh++;
          else if (ctrl.severity === 'Medium') heatmapMedium++;
          else if (ctrl.severity === 'Low') heatmapLow++;
        }
      });
    });
  });


  // Filtered activity feed list is managed directly in layout timeline

  // Copilot preset prompts triggers
  const triggerCopilotPreset = (promptKey: string) => {
    setIsCopilotLoading(true);
    let userText = '';
    let responseText = '';

    if (promptKey === 'mfa') {
      userText = 'Explain PR.AA-02 Failure';
      responseText = `**NIST Control PR.AA-02 (Multi-Factor Authentication)** is currently flagged as **Non-Compliant**.

**Root Cause:**
- Authentication configurations allow SMS-based verification, which is susceptible to SIM-swapping attacks.
- Administrative accounts on AWS root portals are missing mandatory MFA configurations.

**Remediation Recommendation:**
1. Update Okta policies to block SMS/Email MFA enrollments.
2. Require FIDO2 hardware keys (YubiKeys) for all SecOps and infrastructure administrators.
3. Export configuration reports verifying enrollment and attach to validation evidence logs.`;
    } else if (promptKey === 'dr') {
      userText = 'Recommend RC.RP-01 Actions';
      responseText = `**NIST Control RC.RP-01 (DR and BC Planning)** is flagged as **Partially Compliant** (Critical Severity).

**Gaps Identified:**
- Backup restoration validation is run annually, but best practice dictates quarterly testing.
- Backup vaults lack immutable locks (WORM protection), risking encryption by ransomware.

**Actions List:**
1. Configure AWS Backup vault lock to prevent modifications or deletions.
2. Document VM image database restore guides.
3. Schedule and record a simulated database recovery drill next week.`;
    } else if (promptKey === 'readiness') {
      userText = 'Summarize SOC 2 Readiness';
      responseText = `**SOC 2 Audit Readiness: 81%**

**Completed Milestones (Trust Services Criteria):**
- Data-at-Rest Protection: AWS KMS automatic encryption rotation active.
- Physical CMDB device inventory mapped via automated Lansweeper CMDB sweeps.
- Written Incident Response Playbook drafted and tabletop simulations recorded.

**Critical Blockers (Action Required in 21 Days):**
- Administrative MFA enforcement (PR.AA-02) is unconfigured.
- Night and weekend SIEM log alert coverage (DE.CM-01) is unmonitored.`;
    } else {
      userText = 'Generate CISO Status Report';
      responseText = `### Executive Compliance Status Summary
**FY2026 Audit Assessment Cycle**

- **Compliance Score:** 64% (124 / 193 Controls Compliant)
- **Active Findings:** 6 Critical severity, 12 High severity gaps.
- **Remediation Status:** 3 items overdue, 2 in progress.
- **SOC 2 readiness:** 81% (21 days until formal external auditor review).

*Action Plan: Remediate PR.AA-02 (MFA) immediately to resolve AWS admin account vulnerabilities.*`;
    }

    setCopilotMessages(prev => [...prev, { sender: 'user', text: userText }]);

    setTimeout(() => {
      setCopilotMessages(prev => [...prev, { sender: 'assistant', text: responseText }]);
      setIsCopilotLoading(false);
    }, 800);
  };

  const handleCustomQuery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuery.trim()) return;

    const query = customQuery;
    setCustomQuery('');
    setCopilotMessages(prev => [...prev, { sender: 'user', text: query }]);
    setIsCopilotLoading(true);

    setTimeout(() => {
      setCopilotMessages(prev => [...prev, {
        sender: 'assistant',
        text: `Based on the active NIST CSF 2.0 registry, I found references matching your query.
        
**Current Status:**
- Control gaps remain in Govern (GV.RM-01) and Protect (PR.AA-02).
- Overdue remediations exist for **Vulnerability Scan SLAs** and **MFA**.
        
Would you like me to generate a mitigation guide for these items?`
      }]);
      setIsCopilotLoading(false);
    }, 900);
  };

  return (
    <div className="min-h-screen bg-cyber-bg text-brand-primary flex font-sans selection:bg-brand-action/20">
      
      {/* 1. Left Sidebar Navigation */}
      <aside className="w-60 bg-cyber-card shrink-0 flex flex-col justify-between p-5 select-none border-r border-cyber-border">
        <div className="space-y-6">
          
          {/* Logo & Org Details */}
          <div className="flex items-center gap-2.5 px-1.5">
            <Shield className="w-4 h-4 text-brand-secondary" />
            <div className="min-w-0">
              <h1 className="text-xs font-bold text-brand-primary truncate">Global Systems</h1>
              <p className="text-[9px] text-brand-secondary/70 font-mono mt-0.5">
                FY2026 audit active
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Compliance dashboard', icon: LayoutDashboard },
              { id: 'tester', label: 'Controls testing console', icon: FileCheck2 },
              { id: 'gaps', label: 'Remediation tracker', icon: AlertOctagon },
              { id: 'library', label: 'Reference library', icon: Library },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              
              const btnClass = isActive
                ? 'text-brand-primary bg-white border border-cyber-border font-bold px-3 py-2 rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.05)]'
                : 'text-brand-secondary border border-transparent hover:text-brand-primary hover:bg-cyber-hover/60 px-3 py-2 rounded-lg';

              return (
                <button
                  key={tab.id}
                  onClick={() => setCurrentTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 transition-all cursor-pointer ${btnClass}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <Icon className={`w-3.5 h-3.5 transition-colors ${isActive ? 'text-brand-action' : 'opacity-60'}`} />
                    <span className="truncate">{tab.label}</span>
                  </div>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-action shrink-0 ml-auto shadow-[0_0_6px_rgba(37,99,235,0.4)] animate-pulse" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Database & Sync Status */}
        <div className="space-y-4 pt-4 border-t border-cyber-border/80">
          <div className="font-mono text-[8px] text-brand-secondary/60 space-y-1.5 px-1.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-brand-success animate-pulse" />
                <span>engine: connected</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-brand-success" />
                <span>workspace: up to date</span>
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Main Viewport Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto relative">
        
        {/* Top Navbar Area */}
        <header className="h-16 border-b border-cyber-border bg-cyber-panel px-8 flex items-center justify-between select-none">
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono font-bold tracking-wider text-brand-secondary">
              Framework: <span className="text-brand-primary font-sans font-extrabold ml-1">NIST CSF 2.0</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsCopilotOpen(!isCopilotOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                isCopilotOpen
                  ? 'bg-cyber-hover text-brand-primary border-cyber-border'
                  : 'border-cyber-border text-brand-secondary hover:text-brand-primary hover:bg-cyber-card'
              }`}
            >
              <Sparkles className="w-4 h-4 text-brand-action" />
              <span>Copilot panel</span>
            </button>

            {/* Quick search input */}
            <div className="relative hidden md:block">
              <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-secondary" />
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent pl-7 pr-3 py-1.5 text-xs text-brand-primary placeholder-brand-secondary/60 outline-none w-48 transition-all"
              />
            </div>
            
            <div className="h-4 w-[1px] bg-cyber-border" />
            
            {/* User profile details */}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-cyber-card border border-cyber-border flex items-center justify-center text-xs font-bold text-[#4F7CFF]">
                CS
              </div>
              <span className="text-xs text-brand-secondary font-medium hidden sm:inline">CISO workspace</span>
            </div>
          </div>
        </header>

        {/* Executive Insight Ribbon */}
        {(() => {
          const activeInsight = insights[currentInsightIndex];
          const InsightIcon = activeInsight.icon;
          return (
            <div className="h-11 bg-[#F8FAFC] border-b border-cyber-border text-xs text-[#344054] flex items-center justify-between px-8 select-none shrink-0 font-sans">
              <div key={currentInsightIndex} className="flex items-center gap-2.5 animate-fadeIn">
                <InsightIcon className="w-4 h-4 text-brand-secondary/80 shrink-0" />
                <span className="font-medium">{activeInsight.text}</span>
              </div>
              <button 
                onClick={() => setCurrentTab(activeInsight.linkTab)}
                className="text-xs font-semibold text-brand-action hover:text-blue-700 hover:underline flex items-center gap-0.5 shrink-0 bg-transparent border-none cursor-pointer p-0"
              >
                <span>View details</span>
                <span>→</span>
              </button>
            </div>
          );
        })()}

        {/* 3. Main Dashboard Scrolling Content */}
        <main className="flex-1 px-8 py-8">
          
          {currentTab === 'dashboard' && (
            <div className="space-y-10 max-w-[1200px] mx-auto py-4 animate-fadeIn font-sans text-brand-primary">
              
              {/* Section 1 — Executive compliance overview */}
              <div className="space-y-5 pb-2 animate-fadeIn">
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-bold tracking-tight text-brand-primary">Security & compliance overview</h2>
                  <p className="text-xs text-brand-secondary max-w-2xl leading-relaxed">
                    This executive summary outlines the current security posture and immediate action items required to maintain NIST CSF 2.0 readiness.
                  </p>
                </div>

                {/* Briefing grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-y-6 gap-x-12 border-t border-b border-cyber-border/20 py-5 font-sans">
                  
                  {/* Column 1: Compliance Status */}
                  <div className="space-y-4">
                    <span className="text-[10px] font-mono text-brand-secondary tracking-wider uppercase font-bold block">Compliance status</span>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-brand-warning animate-pulse" />
                        <span className="text-sm font-bold text-brand-primary">Needs attention</span>
                      </div>
                      <p className="text-xs text-brand-secondary leading-relaxed">
                        Framework evaluation identifies unresolved vulnerabilities and documentation gaps that require immediate sign-off.
                      </p>
                    </div>
                  </div>

                  {/* Column 2: Priorities & Risk */}
                  <div className="space-y-4">
                    <span className="text-[10px] font-mono text-brand-secondary tracking-wider uppercase font-bold block">Current priorities & risk</span>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between items-center py-0.5 border-b border-cyber-border/10">
                        <span className="text-brand-secondary">Attention required</span>
                        <span className="font-semibold text-brand-primary">
                          {heatmapCritical} critical findings / {activeOverdue} overdue remediations
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-0.5 border-b border-cyber-border/10">
                        <span className="text-brand-secondary">Primary risk area</span>
                        <span className="font-semibold text-brand-warning">Protect function</span>
                      </div>
                      <div className="flex justify-between items-center py-0.5">
                        <span className="text-brand-secondary">Most urgent control</span>
                        <span className="font-mono text-[10px] font-semibold text-brand-primary">PR.AA-02 — Multi-factor authentication</span>
                      </div>
                    </div>
                  </div>

                  {/* Column 3: Recommended Actions */}
                  <div className="space-y-4">
                    <span className="text-[10px] font-mono text-brand-secondary tracking-wider uppercase font-bold block">Next milestone</span>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between items-center py-0.5 border-b border-cyber-border/10">
                        <span className="text-brand-secondary">Compliance review</span>
                        <span className="font-semibold text-brand-primary">June 15, 2026</span>
                      </div>
                      <div className="flex justify-between items-center py-0.5 border-b border-cyber-border/10">
                        <span className="text-brand-secondary">Recommended action</span>
                        <span className="font-semibold text-brand-primary">Review critical findings</span>
                      </div>
                      <div className="flex justify-between items-center py-0.5">
                        <span className="text-brand-secondary">Assessment owner</span>
                        <span className="font-semibold text-brand-primary">Sarah Connor</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* CTAs */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setCurrentTab('gaps')}
                    className="px-4 py-2 text-xs font-bold text-[#111318] bg-[#F5F7FA] hover:bg-[#E5E7EB] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] rounded transition-all duration-150 cursor-pointer shadow-sm"
                  >
                    Review findings →
                  </button>
                  <button
                    onClick={() => setIsCopilotOpen(true)}
                    className="px-4 py-2 text-xs font-bold border border-cyber-border hover:border-brand-primary hover:bg-cyber-hover text-brand-primary hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] rounded transition-all duration-150 cursor-pointer"
                  >
                    Open AI Copilot
                  </button>
                </div>
              </div>

              {/* Section 2 — Requires immediate attention */}
              <div className="space-y-5 pt-5 border-t border-cyber-border/10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <h3 className="text-lg font-bold text-brand-primary">Requires immediate attention</h3>
                    <p className="text-xs text-brand-secondary">Compliance gaps and failed controls requiring actions.</p>
                  </div>

                  {/* Quick status filters */}
                  <div className="flex bg-cyber-card border border-cyber-border p-1 rounded text-xs select-none">
                    {[
                      { key: 'all', label: 'All gaps' },
                      { key: 'critical', label: 'Critical' },
                      { key: 'overdue', label: 'Overdue' },
                      { key: 'in-progress', label: 'In progress' }
                    ].map((f) => (
                      <button
                        key={f.key}
                        onClick={() => {
                          setTableFilter(f.key as any);
                          setSelectedControlIds([]);
                        }}
                        className={`px-3 py-1.5 text-[10px] font-bold rounded transition-all cursor-pointer ${
                          tableFilter === f.key
                            ? 'bg-cyber-panel text-brand-primary shadow-sm border border-cyber-border/40'
                            : 'text-brand-secondary hover:text-brand-primary'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bulk Actions Banner */}
                {selectedControlIds.length > 0 && (
                  <div className="flex items-center justify-between bg-cyber-panel/40 border border-cyber-border/20 px-4 py-2.5 rounded-lg text-xs font-mono animate-fadeIn">
                    <span className="text-brand-secondary font-medium">
                      {selectedControlIds.length} controls selected
                    </span>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => {
                          selectedControlIds.forEach(id => {
                            let foundFuncId = '';
                            nistData.forEach(fn => {
                              fn.categories.forEach(cat => {
                                if (cat.controls.find(c => c.id === id)) {
                                  foundFuncId = fn.id;
                                }
                              });
                            });
                            if (foundFuncId) {
                              handleUpdateControl(foundFuncId, id, {
                                complianceStatus: 'Compliant',
                                remediationStatus: 'Mitigated',
                                score: 100
                              });
                            }
                          });
                          setSelectedControlIds([]);
                        }}
                        className="px-3 py-1 bg-brand-success/15 hover:bg-brand-success/25 text-brand-success font-bold rounded text-[10px] transition-colors cursor-pointer"
                      >
                        Bulk remediate
                      </button>
                      <button
                        onClick={() => setSelectedControlIds([])}
                        className="text-brand-secondary hover:text-brand-primary text-[10px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-cyber-border text-brand-secondary font-mono text-[10px] select-none">
                        <th className="pb-3 pr-4 w-8">
                          <input
                            type="checkbox"
                            checked={filteredGaps.length > 0 && selectedControlIds.length === filteredGaps.length}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedControlIds(filteredGaps.map(({ control }) => control.id));
                              } else {
                                setSelectedControlIds([]);
                              }
                            }}
                            className="accent-brand-action cursor-pointer rounded bg-cyber-bg border-cyber-border"
                          />
                        </th>
                        
                        {/* Sortable headers */}
                        {[
                          { key: 'id', label: 'Control' },
                          { key: 'severity', label: 'Severity' },
                          { key: 'owner', label: 'Owner' },
                          { key: 'dueDate', label: 'Due date' },
                          { key: 'complianceStatus', label: 'Status' }
                        ].map((col) => {
                          const isSorted = sortField === col.key;
                          return (
                            <th 
                              key={col.key} 
                              className="pb-3 px-4 cursor-pointer hover:text-brand-primary select-none transition-colors"
                              onClick={() => {
                                if (sortField === col.key) {
                                  setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
                                } else {
                                  setSortField(col.key as any);
                                  setSortDirection('desc');
                                }
                              }}
                            >
                              <div className="flex items-center gap-1">
                                <span>{col.label}</span>
                                <ArrowUpDown className={`w-3 h-3 ${isSorted ? 'text-brand-primary' : 'text-brand-secondary/30'}`} />
                              </div>
                            </th>
                          );
                        })}
                        <th className="pb-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredGaps.map(({ functionId, control }) => {
                        const isOverdue = new Date(control.dueDate) < today;
                        const isChecked = selectedControlIds.includes(control.id);
                        const trend = getRiskTrend(control);
                        const TrendIcon = trend.icon;
                        
                        return (
                          <tr key={control.id} className="border-b border-cyber-border/20 hover:bg-cyber-panel/40 hover:shadow-[inset_3px_0_0_0_#4F7CFF] transition-all duration-200">
                            <td className="py-4 pr-4">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedControlIds(prev => [...prev, control.id]);
                                  } else {
                                    setSelectedControlIds(prev => prev.filter(id => id !== control.id));
                                  }
                                }}
                                className="accent-brand-action cursor-pointer"
                              />
                            </td>
                            <td className="py-4 px-4 font-mono">
                              <div className="space-y-0.5">
                                <span className="font-bold text-brand-primary block text-xs">{control.id}</span>
                                <span className="text-brand-secondary text-xs font-medium block max-w-sm truncate" title={control.name}>
                                  {control.name.toLowerCase()}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${getSeverityStyle(control.severity)}`}>
                                {control.severity.toLowerCase()}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2 text-brand-secondary font-medium">
                                <div className="w-5 h-5 rounded-full bg-cyber-card border border-cyber-border/40 flex items-center justify-center text-[8px] font-extrabold text-brand-action">
                                  {getInitials(control.owner)}
                                </div>
                                <span className="text-xs truncate max-w-[120px]">{control.owner}</span>
                              </div>
                            </td>
                            <td className="py-4 px-4 font-mono">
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
                                <span className="text-brand-secondary">{control.dueDate}</span>
                              )}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2">
                                <span className="text-brand-secondary text-xs">{control.complianceStatus.toLowerCase()}</span>
                                <div className={`flex items-center gap-0.5 text-[10px] font-mono ${trend.color}`} title={`Risk trend: ${trend.text}`}>
                                  <TrendIcon className="w-3.5 h-3.5" />
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-right">
                              <button
                                onClick={() => navigateToTester(functionId, control.id)}
                                className="px-2.5 py-1.5 text-xs font-bold border border-cyber-border hover:border-brand-action hover:bg-brand-action hover:text-white hover:-translate-y-0.5 active:translate-y-0 text-brand-primary rounded shadow-sm hover:shadow-lg hover:shadow-brand-action/10 active:scale-[0.98] transition-all duration-200 ease-out cursor-pointer"
                              >
                                Remediate
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredGaps.length === 0 && (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-xs text-brand-secondary italic">
                            No immediate compliance gaps matching active filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 3 — AI compliance insights */}
              <div className="space-y-4 pt-6 border-t border-cyber-border/10 font-sans">
                <div className="space-y-0.5">
                  <h3 className="text-lg font-bold text-brand-primary">AI compliance insights</h3>
                  <p className="text-xs text-brand-secondary">Suggested recommendations compiled by the compliance copilot engine.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 select-none font-sans">
                  <div className="flex items-start gap-3.5 p-4 rounded-xl border border-cyber-border/30 bg-cyber-panel/20 text-xs text-brand-primary leading-relaxed">
                    <Sparkles className="w-4 h-4 text-brand-action shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold">Core risk origin</p>
                      <p className="text-brand-secondary">
                        Most unresolved risk originates from missing MFA evidence and access control documentation.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-4 rounded-xl border border-cyber-border/30 bg-cyber-panel/20 text-xs text-brand-primary leading-relaxed">
                    <Sparkles className="w-4 h-4 text-brand-action shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold">Remediation leverage</p>
                      <p className="text-brand-secondary">
                        Resolving PR.AA-02 would increase compliance coverage by 8%.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 4 — Recent activity */}
              <div className="space-y-4 pt-6 border-t border-cyber-border/10 font-sans">
                <div className="space-y-0.5">
                  <h3 className="text-lg font-bold text-brand-primary">Recent activity</h3>
                  <p className="text-xs text-brand-secondary">Live operational audit and validation timeline.</p>
                </div>

                <div className="relative font-sans">
                  <div className="max-h-64 overflow-y-auto no-scrollbar fade-bottom-mask pr-2 space-y-5 pt-2 pb-16">
                    <div className="relative border-l border-cyber-border/30 pl-4 ml-1.5 space-y-5">
                      {[
                        ...activities.map(act => ({
                          type: act.category.toLowerCase(),
                          title: act.description.split(': ')[1] || act.description,
                          desc: `Control ${act.controlId} updated by ${act.user}`,
                          time: act.timestamp
                        })),
                        { type: 'evidence', title: 'System logs parsed & evidence ingested', desc: 'PR.AA-02 Okta active configurations mapping sheet uploaded by Sarah Connor', time: '10 mins ago' },
                        { type: 'validation', title: 'Control validation evaluation passed', desc: 'ID.AM-01 physical assets discovery Lansweeper CMDB sweep signed off by Alex Rivera', time: '2 hours ago' },
                        { type: 'remediation', title: 'Remediation completed', desc: 'RC.RP-01 disaster recovery restore guidelines verified by David Vance', time: '1 day ago' },
                        { type: 'policy', title: 'Security policy approved', desc: 'GV.OC-01 strategic objectives governance plan approved by legal counsel', time: '2 days ago' },
                        { type: 'assessment-start', title: 'Compliance assessment started', desc: 'FY2026 internal audit assessments cycle initialized by Security Team', time: '3 days ago' },
                        { type: 'assessment-complete', title: 'NIST CSF 2.0 readiness cycle updated', desc: '64% overall framework target benchmark assessment compiled', time: '4 days ago' }
                      ].map((act, idx) => (
                        <div key={idx} className="relative flex gap-3 text-xs">
                          {/* Timeline Bullet */}
                          <div className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-cyber-border border border-cyber-bg mt-0.5" />
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-brand-primary font-bold">{act.title}</p>
                              <span className="text-[9px] font-mono text-brand-secondary/60">{act.time}</span>
                            </div>
                            <p className="text-brand-secondary text-xs max-w-2xl">{act.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Faded bottom overlay with 'View all history' action */}
                  <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-cyber-bg via-cyber-bg/90 to-transparent pointer-events-none flex items-end justify-center">
                    <button className="text-[10px] font-mono font-bold text-brand-secondary hover:text-brand-primary pointer-events-auto bg-cyber-panel hover:bg-cyber-hover px-3 py-1.5 rounded border border-cyber-border hover:border-brand-secondary/40 shadow-sm mb-2 cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95">
                      View all history
                    </button>
                  </div>
                </div>
              </div>

              {/* Section 5 — Upcoming deadlines */}
              <div className="space-y-4 pt-6 border-t border-cyber-border/10 font-sans">
                <div className="space-y-0.5">
                  <h3 className="text-lg font-bold text-brand-primary">Upcoming deadlines</h3>
                  <p className="text-xs text-brand-secondary">Evidence validation, policy checks, and milestones schedule.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 font-sans">
                  {[
                    { title: 'Okta administrative MFA configurations check', label: 'evidence review due', date: 'June 15, 2026', controlId: 'PR.AA-02', status: 'critical' },
                    { title: 'CMDB asset inventory scans reconciliation', label: 'control validation review', date: 'June 25, 2026', controlId: 'ID.AM-01', status: 'pending' },
                    { title: 'GDPR & privacy regulations register update', label: 'policy check review', date: 'June 30, 2026', controlId: 'GV.OC-02', status: 'overdue' },
                    { title: 'SOC 2 Trust Criteria external audit review', label: 'audit milestone approval', date: 'July 10, 2026', controlId: 'GV.RM-01', status: 'pending' }
                  ].map((dl, idx) => (
                    <div key={idx} className="flex justify-between items-start py-3 border-b border-cyber-border/40 text-xs font-sans">
                      <div className="space-y-1 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-brand-primary">{dl.title}</span>
                          <span className="font-mono text-[9px] text-brand-secondary bg-cyber-card px-1.5 py-0.2 rounded">
                            {dl.controlId}
                          </span>
                        </div>
                        <span className="text-[10px] text-brand-secondary font-mono block">{dl.label}</span>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <span className={`block font-semibold ${dl.status === 'overdue' ? 'text-brand-critical' : dl.status === 'critical' ? 'text-brand-warning' : 'text-brand-secondary'}`}>
                          {dl.date}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 6 — Framework coverage */}
              <div className="space-y-4 pt-6 border-t border-cyber-border/10 font-sans">
                <div className="space-y-0.5">
                  <h3 className="text-lg font-bold text-brand-primary">Framework coverage</h3>
                  <p className="text-xs text-brand-secondary">NIST CSF 2.0 operational functions status mapping.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-cyber-border text-brand-secondary font-mono text-[10px] select-none">
                        <th className="pb-3 pr-4">Function</th>
                        <th className="pb-3 px-4">Coverage</th>
                        <th className="pb-3 px-4">Failed controls</th>
                        <th className="pb-3 px-4">Open findings</th>
                        <th className="pb-3 px-4 text-right">Last reviewed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'Govern (GV)', score: 78, failed: 1, open: 1, date: 'June 2, 2026' },
                        { name: 'Identify (ID)', score: 72, failed: 1, open: 2, date: 'June 1, 2026' },
                        { name: 'Protect (PR)', score: 64, failed: 2, open: 3, date: 'May 28, 2026' },
                        { name: 'Detect (DE)', score: 81, failed: 0, open: 0, date: 'June 3, 2026' },
                        { name: 'Respond (RS)', score: 90, failed: 0, open: 0, date: 'June 4, 2026' },
                        { name: 'Recover (RC)', score: 75, failed: 1, open: 1, date: 'May 25, 2026' }
                      ].map((fn, idx) => (
                        <tr key={idx} className="border-b border-cyber-border/40 hover:bg-cyber-hover/50 transition-colors">
                          <td className="py-3 pr-4 font-semibold text-brand-primary">{fn.name}</td>
                          <td className="py-3 px-4 font-mono font-bold text-brand-primary">{fn.score}%</td>
                          <td className="py-3 px-4">
                            <span className={fn.failed > 0 ? 'text-brand-critical font-bold font-mono' : 'text-brand-secondary font-mono'}>
                              {fn.failed}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={fn.open > 0 ? 'text-brand-warning font-bold font-mono' : 'text-brand-secondary font-mono'}>
                              {fn.open}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-brand-secondary text-right">{fn.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {currentTab === 'tester' && (
            <div className="max-w-[1600px] mx-auto animate-fadeIn">
              <ControlTester 
                data={nistData} 
                onUpdateControl={handleUpdateControl} 
                selectedFuncId={testerFuncId}
                setSelectedFuncId={setTesterFuncId}
                selectedCtrlId={testerCtrlId}
                setSelectedCtrlId={setTesterCtrlId}
              />
            </div>
          )}

          {currentTab === 'gaps' && (
            <div className="max-w-[1600px] mx-auto animate-fadeIn">
              <GapAnalysisList data={nistData} onUpdateControl={handleUpdateControl} />
            </div>
          )}

          {currentTab === 'library' && (
            <div className="max-w-[1600px] mx-auto animate-fadeIn">
              <ControlLibrary data={nistData} />
            </div>
          )}

        </main>
      </div>

      {/* 4. Collapsible AI Compliance Assistant panel (Linear style panel drawer) */}
      {isCopilotOpen && (
        <div className="w-[380px] shrink-0 border-l border-cyber-border bg-cyber-panel flex flex-col justify-between h-screen sticky top-0 right-0 z-40 animate-fadeIn font-sans text-brand-primary">
          {/* Header */}
          <div className="h-16 border-b border-cyber-border px-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-action" />
              <h3 className="text-xs font-extrabold font-mono tracking-wider">AI compliance assistant</h3>
            </div>
            <button 
              onClick={() => setIsCopilotOpen(false)}
              className="text-xs font-mono font-bold text-brand-secondary hover:text-brand-primary cursor-pointer border border-cyber-border px-2 py-0.5 rounded bg-cyber-card"
            >
              [x]
            </button>
          </div>

          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {copilotMessages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex flex-col space-y-1 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[9px] font-mono text-brand-secondary">
                  {msg.sender === 'user' ? 'User' : 'Assistant'}
                </span>
                <div 
                  className={`max-w-[90%] p-3.5 rounded-lg text-xs leading-relaxed ${
                    msg.sender === 'user' 
                      ? 'bg-cyber-card border border-cyber-border text-brand-primary' 
                      : 'bg-cyber-card/45 border border-cyber-border text-brand-primary text-left whitespace-pre-wrap'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isCopilotLoading && (
              <div className="flex items-center gap-2 text-xs text-brand-secondary italic">
                <RefreshCw className="w-4 h-4 animate-spin text-brand-action" />
                <span>Generating recommendations...</span>
              </div>
            )}
          </div>

          {/* Preset Prompts & Text Input */}
          <div className="p-6 border-t border-cyber-border space-y-4">
            
            {/* Quick Preset Buttons */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono text-brand-secondary font-bold tracking-wider block">Suggested auditing prompts</span>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => triggerCopilotPreset('mfa')}
                  className="p-2 border border-cyber-border hover:border-cyber-border/80 bg-cyber-card/60 text-[10px] text-brand-secondary hover:text-brand-primary text-left rounded font-mono truncate cursor-pointer"
                >
                  explain PR.AA-02 failure
                </button>
                <button 
                  onClick={() => triggerCopilotPreset('dr')}
                  className="p-2 border border-cyber-border hover:border-cyber-border/80 bg-cyber-card/60 text-[10px] text-brand-secondary hover:text-brand-primary text-left rounded font-mono truncate cursor-pointer"
                >
                  recommend RC.RP-01
                </button>
                <button 
                  onClick={() => triggerCopilotPreset('readiness')}
                  className="p-2 border border-cyber-border hover:border-cyber-border/80 bg-cyber-card/60 text-[10px] text-brand-secondary hover:text-brand-primary text-left rounded font-mono truncate cursor-pointer"
                >
                  summarize SOC 2
                </button>
                <button 
                  onClick={() => triggerCopilotPreset('report')}
                  className="p-2 border border-cyber-border hover:border-cyber-border/80 bg-cyber-card/60 text-[10px] text-brand-secondary hover:text-brand-primary text-left rounded font-mono truncate cursor-pointer"
                >
                  CISO status report
                </button>
              </div>
            </div>

            {/* Input Form */}
            <form onSubmit={handleCustomQuery} className="flex gap-2">
              <input
                type="text"
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                placeholder="Ask standard compliance questions..."
                className="flex-1 bg-cyber-card border border-cyber-border rounded-lg px-3 py-1.5 text-xs text-brand-primary placeholder-brand-secondary/60 outline-none focus:border-brand-action/50 transition-all font-sans"
              />
              <button 
                type="submit"
                disabled={isCopilotLoading}
                className="p-2 bg-cyber-panel border border-cyber-border hover:border-cyber-border/80 text-brand-action rounded-lg transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
