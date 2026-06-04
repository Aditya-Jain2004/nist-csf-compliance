import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, FileText, CheckCircle2, AlertTriangle, 
  ArrowRight, RefreshCw, Trash2, User, Calendar, AlertCircle
} from 'lucide-react';
import type { NistFunction, NistControl } from '../data/nistCsfData';

interface ControlTesterProps {
  data: NistFunction[];
  onUpdateControl: (functionId: string, controlId: string, updatedControl: Partial<NistControl>) => void;
  selectedFuncId: string;
  setSelectedFuncId: (id: string) => void;
  selectedCtrlId: string;
  setSelectedCtrlId: (id: string) => void;
}

export const ControlTester: React.FC<ControlTesterProps> = ({ 
  data, 
  onUpdateControl,
  selectedFuncId,
  setSelectedFuncId,
  selectedCtrlId,
  setSelectedCtrlId
}) => {
  // Form states
  const [claim, setClaim] = useState<string>('');
  const [files, setFiles] = useState<File[]>([]);
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeFunction = data.find(f => f.id === selectedFuncId)!;
  
  // Find current control
  let activeControl: NistControl | null = null;
  activeFunction.categories.forEach(cat => {
    const ctrl = cat.controls.find(c => c.id === selectedCtrlId);
    if (ctrl) activeControl = ctrl;
  });

  // Sync claim state and result when selecting a different control
  useEffect(() => {
    if (activeControl) {
      setClaim(activeControl.claims || '');
      setAnalysisResult(null);
      setCurrentStepIndex(-1);
    }
  }, [selectedCtrlId]);

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setFiles(prev => [...prev, ...droppedFiles]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...selectedFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Define 5-stage validation checkpoints
  const validationSteps = [
    { title: "Document Ingestion", description: "Parsing organizational claims and scanning attached evidence documents..." },
    { title: "Evidence Extraction", description: "Extracting reference policies, signature dates, and control statements..." },
    { title: "Control Mapping", description: "Correlating claims and files to official NIST CSF 2.0 specifications..." },
    { title: "Requirement Evaluation", description: "Verifying mapped items against specific compliance checklist guidelines..." },
    { title: "Compliance Assessment", description: "Assessing audit risk scores and compiling remediation actions..." }
  ];

  // Run the simulated AI Policy Testing Engine
  const runAnalysis = () => {
    if (!activeControl) return;
    if (!claim.trim() && files.length === 0) {
      alert("Please enter an operational claim description or upload verification documents.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setCurrentStepIndex(0);

    let step = 0;
    const interval = setInterval(() => {
      if (step < validationSteps.length - 1) {
        step++;
        setCurrentStepIndex(step);
      } else {
        clearInterval(interval);
        compileReport();
      }
    }, 450);
  };

  const compileReport = () => {
    if (!activeControl) return;

    // Simulated analyzer logic
    const textAndFiles = (claim + " " + files.map(f => f.name).join(" ")).toLowerCase();
    
    let status: 'Compliant' | 'Partially Compliant' | 'Non-Compliant' = 'Partially Compliant';
    let score = 50;
    let gaps: string[] = [];
    let findings: string[] = [];

    // Custom analysis rules
    if (activeControl.id === 'GV.OC-01') {
      const hasStrategy = textAndFiles.includes('strategy') || textAndFiles.includes('charter') || textAndFiles.includes('plan');
      const hasBoard = textAndFiles.includes('board') || textAndFiles.includes('minutes');
      
      if (hasStrategy && hasBoard) {
        status = 'Compliant';
        score = 100;
        findings = ['Board meeting minutes confirm security strategy review.', 'Corporate security objectives are mapped to business targets.'];
      } else if (hasStrategy || hasBoard) {
        status = 'Partially Compliant';
        score = 70;
        findings = ['Strategic planning framework is documented.', 'Board approval minutes are missing.'];
        gaps = ['Board review minutes or approval signatures are not documented.'];
      } else {
        status = 'Non-Compliant';
        score = 25;
        findings = ['No strategic objective alignment was found in claims or files.'];
        gaps = ['Corporate strategy does not outline cybersecurity objective mapping.', 'Missing executive board oversight logs.'];
      }
    } 
    else if (activeControl.id === 'GV.OC-02') {
      const hasGDPR = textAndFiles.includes('gdpr') || textAndFiles.includes('privacy');
      const hasSOC = textAndFiles.includes('soc') || textAndFiles.includes('trust');
      const hasRecent = textAndFiles.includes('2026') || textAndFiles.includes('audit');

      if (hasGDPR && hasSOC && hasRecent) {
        status = 'Compliant';
        score = 100;
        findings = ['GDPR and SOC 2 requirements are mapped inside active registers.', 'Documented registry is updated for the current cycle.'];
      } else if (hasGDPR || hasSOC) {
        status = 'Partially Compliant';
        score = 65;
        findings = ['Regulatory requirements for GDPR/SOC 2 are logged.', 'Registry lacks mappings for recent regional updates.'];
        gaps = ['Framework registry does not incorporate recent regional compliance updates.', 'Missing annual compliance sign-off.'];
      } else {
        status = 'Non-Compliant';
        score = 15;
        findings = ['No legal or compliance framework registry was found.'];
        gaps = ['Missing regulatory mapping registry (GDPR, SOC 2, HIPAA).', 'No audit logs or legal review files detected.'];
      }
    } 
    else if (activeControl.id === 'GV.RM-01') {
      const hasAppetite = textAndFiles.includes('appetite') || textAndFiles.includes('tolerance');
      const hasThresholds = textAndFiles.includes('threshold') || textAndFiles.includes('tier') || textAndFiles.includes('critical');

      if (hasAppetite && hasThresholds) {
        status = 'Compliant';
        score = 100;
        findings = ['Risk Appetite Statement is formally drafted and signed off.', 'Risk thresholds are mapped across core asset classes.'];
      } else if (hasAppetite) {
        status = 'Partially Compliant';
        score = 60;
        findings = ['Risk tolerances are generally defined.', 'System-specific risk thresholds are not detailed.'];
        gaps = ['System-specific risk thresholds (outage tolerances, priority metrics) are missing.'];
      } else {
        status = 'Non-Compliant';
        score = 10;
        findings = ['No risk appetite or risk tolerance policy exists.'];
        gaps = ['Risk Appetite Statement has not been drafted.', 'No governance structure for communicating risk thresholds.'];
      }
    }
    else if (activeControl.id === 'PR.AA-02') {
      const hasMfa = textAndFiles.includes('mfa') || textAndFiles.includes('multi-factor') || textAndFiles.includes('authenticator');
      const hasFido = textAndFiles.includes('fido2') || textAndFiles.includes('okta') || textAndFiles.includes('entra') || textAndFiles.includes('duo');
      const hasSms = textAndFiles.includes('sms') || textAndFiles.includes('text');

      if (hasMfa && hasFido && !hasSms) {
        status = 'Compliant';
        score = 100;
        findings = ['Hardware/App MFA is enforced globally for all network and remote logins.', 'Insecure protocols (SMS, Email) are disabled.'];
      } else if (hasMfa && (hasSms || !hasFido)) {
        status = 'Partially Compliant';
        score = 55;
        findings = ['MFA is active.', 'Insecure SMS-based MFA is still permitted.', 'Admin console profiles lack mandatory hardware key constraints.'];
        gaps = ['Insecure SMS-based verification is still permitted.', 'MFA is not fully enforced on all administrative cloud profiles.'];
      } else {
        status = 'Non-Compliant';
        score = 20;
        findings = ['Global MFA policies are inactive.', 'Admin access relies on passwords alone.'];
        gaps = ['MFA is not enforced globally for remote and administrative access.'];
      }
    }
    else {
      const keywordCount = (textAndFiles.match(/(policy|procedure|audit|report|encrypt|secure|control|remediation)/g) || []).length;
      
      if (keywordCount >= 5 && files.length >= 2) {
        status = 'Compliant';
        score = 95;
        findings = ['Documentation satisfies standard policy requirements.', 'Technical controls verification confirmed.'];
      } else if (keywordCount >= 2 && files.length >= 1) {
        status = 'Partially Compliant';
        score = 60;
        findings = ['Control guidelines are partially documented.', 'Lacks operational review logs.'];
        gaps = ['Documentation lacks details on operational review frequency.', 'Missing official team signatures on guidelines.'];
      } else {
        status = 'Non-Compliant';
        score = 20;
        findings = ['Documentation is insufficient to test compliance.'];
        gaps = ['Missing written policy documents.', 'No evidence of controls implementation provided.'];
      }
    }

    setAnalysisResult({
      status,
      score,
      findings,
      gaps,
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString()
    });
    setIsAnalyzing(false);
  };

  const commitReport = () => {
    if (!activeControl || !analysisResult) return;
    
    // Map remediation status on commit: Mitigated if compliant, In Progress if partially compliant, Open if non-compliant
    const mappedRemediation: NistControl['remediationStatus'] = 
      analysisResult.status === 'Compliant'
        ? 'Mitigated'
        : analysisResult.status === 'Partially Compliant'
        ? 'In Progress'
        : 'Open';

    onUpdateControl(selectedFuncId, selectedCtrlId, {
      complianceStatus: analysisResult.status,
      score: analysisResult.score,
      claims: claim,
      uploadedFiles: files.length > 0 ? files.map(f => f.name) : activeControl.uploadedFiles,
      findings: analysisResult.findings.concat(analysisResult.gaps.map((g: string) => `Gap: ${g}`)),
      remediationStatus: mappedRemediation
    });
    
    setFiles([]);
    setAnalysisResult(null);
    setCurrentStepIndex(-1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full items-start animate-fadeIn font-sans text-brand-primary">
      
      {/* 1. Left Panel - Select Control and view its detailed requirements */}
      <div className="lg:col-span-5 space-y-6">
        <div className="p-6 rounded-xl border border-cyber-border/30 bg-cyber-panel">
          <h3 className="text-xs font-mono font-semibold tracking-wider text-brand-secondary mb-4">
            Control selection index
          </h3>
          
          <div className="space-y-4">
            {/* Dropdown for Function selection */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-brand-secondary font-medium">Framework category</label>
              <select
                value={selectedFuncId}
                onChange={(e) => {
                  setSelectedFuncId(e.target.value);
                  const func = data.find(f => f.id === e.target.value)!;
                  setSelectedCtrlId(func.categories[0].controls[0].id);
                }}
                className="w-full bg-cyber-panel border border-cyber-border rounded-lg px-3 py-2 text-xs text-brand-primary outline-none cursor-pointer focus:border-brand-action/50 transition-all"
              >
                {data.map(f => (
                  <option key={f.id} value={f.id}>{f.fullName}</option>
                ))}
              </select>
            </div>

            {/* List of Controls inside selected Function */}
            <div className="space-y-1 max-h-[300px] overflow-y-auto pr-1">
              <label className="text-[10px] font-mono text-brand-secondary font-medium block mb-1">Checklist index</label>
              {activeFunction.categories.flatMap(cat => cat.controls).map(ctrl => {
                const isSelected = ctrl.id === selectedCtrlId;
                
                let badgeColor = 'text-brand-secondary bg-cyber-card';
                if (ctrl.complianceStatus === 'Compliant') badgeColor = 'text-brand-success bg-brand-success/10';
                else if (ctrl.complianceStatus === 'Partially Compliant') badgeColor = 'text-brand-warning bg-brand-warning/10';
                else if (ctrl.complianceStatus === 'Non-Compliant') badgeColor = 'text-brand-critical bg-brand-critical/10';

                return (
                  <button
                    key={ctrl.id}
                    onClick={() => setSelectedCtrlId(ctrl.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-cyber-card font-semibold text-brand-primary border border-cyber-border/40 shadow-[0_1px_2px_rgba(0,0,0,0.02)]'
                      : 'text-brand-secondary hover:text-brand-primary hover:bg-cyber-hover'
                  }`}
                  >
                    <div className="flex flex-col min-w-0 pr-2">
                      <span className="text-[10px] font-mono font-bold text-brand-secondary">{ctrl.id}</span>
                      <span className="text-xs font-bold truncate mt-0.5">{ctrl.name}</span>
                    </div>
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded leading-none shrink-0 ${badgeColor}`}>
                      {ctrl.complianceStatus === 'Partially Compliant' ? 'review' : ctrl.complianceStatus.toLowerCase()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Control Details Card */}
        {activeControl && (
          <div className="p-6 rounded-xl border border-cyber-border/30 bg-cyber-panel space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-cyber-border/20">
              <span className="text-[10px] font-mono font-bold text-brand-secondary bg-cyber-card border border-cyber-border/80 px-2 py-0.5 rounded leading-none">
                {(activeControl as NistControl).id}
              </span>
              <span className="text-[10px] text-brand-secondary font-mono tracking-wider font-semibold">Requirement details</span>
            </div>
            
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-brand-primary leading-snug">{(activeControl as NistControl).name}</h4>
              <p className="text-xs text-brand-secondary leading-relaxed mt-1">{(activeControl as NistControl).description}</p>
            </div>

            {/* Core Metadata Row */}
            <div className="grid grid-cols-2 gap-4 pt-3.5 border-t border-cyber-border/20 text-xs text-brand-secondary">
              <div className="space-y-1">
                <span className="text-[9px] font-mono font-medium text-brand-secondary block">Owner</span>
                <span className="flex items-center gap-1.5 font-medium text-brand-primary">
                  <User className="w-4 h-4 text-brand-secondary/60" />
                  <span>{(activeControl as NistControl).owner}</span>
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-mono font-medium text-brand-secondary block">Remediation due</span>
                <span className="flex items-center gap-1.5 font-mono font-semibold text-brand-primary">
                  <Calendar className="w-4 h-4 text-brand-secondary/60" />
                  <span>{(activeControl as NistControl).dueDate}</span>
                </span>
              </div>
            </div>

            {/* Audit specifications */}
            <div className="space-y-2.5 pt-4 border-t border-cyber-border/20">
              <span className="text-[10px] font-mono text-brand-secondary block font-semibold tracking-wider">Framework spec checklist</span>
              <ul className="space-y-2">
                {(activeControl as NistControl).requirements.map((req: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-brand-primary leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary/50 mt-1.5 shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 pt-3.5 border-t border-cyber-border/20">
              <span className="text-[9px] font-mono text-brand-secondary block mb-1 font-semibold tracking-wider">Expected verification proof</span>
              <p className="text-xs text-brand-secondary italic leading-relaxed">{(activeControl as NistControl).guidelines}</p>
            </div>
          </div>
        )}
      </div>

      {/* 2. Right Panel - Form claims inputs, Drag & drop upload, Analysis logs, reports */}
      <div className="lg:col-span-7 space-y-6">
        <div className="p-6 rounded-xl border border-cyber-border/30 bg-cyber-panel space-y-5">
          <h2 className="text-lg font-bold text-brand-primary">Verification & claims audit</h2>
          
          <div className="space-y-5">
            {/* Textarea Claim Input */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-brand-secondary flex items-center justify-between font-semibold">
                <span>Organizational compliance claim statement</span>
                <span>Audit ready</span>
              </label>
              <textarea
                value={claim}
                onChange={(e) => setClaim(e.target.value)}
                placeholder="Describe precisely how your systems satisfy the compliance requirements..."
                className="w-full h-36 bg-cyber-card border border-cyber-border rounded-lg p-3 text-xs text-brand-primary placeholder-brand-secondary/50 outline-none resize-none font-sans focus:border-brand-action/50 focus:bg-cyber-panel transition-all"
              />
            </div>

            {/* Document Upload Area */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-brand-secondary block font-semibold">Verification evidence documents</label>
              
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={triggerFileInput}
                className={`w-full py-8 border border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all ${
                  isDragActive 
                    ? 'border-brand-action bg-brand-action/5' 
                    : 'border-cyber-border/70 hover:border-brand-primary/25 hover:bg-cyber-card'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Upload className="w-7 h-7 text-brand-secondary mb-2 opacity-70" />
                <p className="text-xs font-semibold text-brand-primary">Drag & drop files here, or <span className="text-brand-primary font-bold hover:underline">browse</span></p>
                <p className="text-[10px] text-brand-secondary mt-1 font-mono">PDF, XLSX, DOCX, JSON, TXT (Max 15MB)</p>
              </div>

              {/* Uploaded Files List */}
              {files.length > 0 && (
                <div className="mt-3.5 space-y-2">
                  <span className="text-[10px] font-mono text-brand-secondary font-semibold">Selected files ({files.length})</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {files.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-cyber-card border border-cyber-border/50 rounded-lg text-xs">
                        <div className="flex items-center gap-2.5 min-w-0 pr-2">
                          <FileText className="w-4 h-4 text-brand-secondary shrink-0" />
                          <span className="text-brand-primary truncate font-mono text-[11px]">{file.name}</span>
                          <span className="text-brand-secondary font-mono text-[10px] shrink-0">({(file.size/1024).toFixed(0)}kb)</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(idx);
                          }}
                          className="p-1 hover:bg-cyber-card text-brand-secondary hover:text-brand-critical rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Test Control Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-cyber-border/20">
              <div className="text-[10px] text-brand-secondary italic">
                Claims verification and parser processing run locally.
              </div>
              <button
                onClick={runAnalysis}
                disabled={isAnalyzing || (!claim.trim() && files.length === 0)}
                className="flex items-center gap-2 border border-cyber-border hover:border-brand-secondary text-brand-primary bg-cyber-panel hover:bg-cyber-card disabled:opacity-40 text-xs font-semibold px-4.5 py-2.5 rounded-lg transition-all cursor-pointer font-bold"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Validate evidence</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 3. Validation Checklist Workflow */}
        {isAnalyzing && (
          <div className="p-6 rounded-xl border border-cyber-border bg-cyber-panel shadow-sm animate-fadeIn space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-cyber-border/20">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4.5 h-4.5 text-brand-action animate-spin" />
                <span className="text-xs font-bold text-brand-primary">AI-assisted policy verification</span>
              </div>
              <span className="text-[9px] font-mono text-brand-secondary tracking-wider font-semibold">In progress</span>
            </div>
            <div className="space-y-4 font-sans text-xs">
              {validationSteps.map((step, idx) => {
                const isCurrent = idx === currentStepIndex;
                const isCompleted = idx < currentStepIndex;
                const isPending = idx > currentStepIndex;

                let icon = <div className="h-1.5 w-1.5 rounded-full bg-cyber-border" />;
                let textClass = 'text-brand-secondary';

                if (isCurrent) {
                  icon = (
                    <div className="w-4 h-4 flex items-center justify-center shrink-0">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-warning animate-pulse" />
                    </div>
                  );
                  textClass = 'text-brand-primary font-bold';
                } else if (isCompleted) {
                  icon = <CheckCircle2 className="w-4 h-4 text-brand-success shrink-0" />;
                  textClass = 'text-brand-secondary';
                }

                return (
                  <div key={idx} className={`flex items-start gap-3 transition-colors ${textClass}`}>
                    <div className="mt-0.5 shrink-0 w-4 h-4 flex items-center justify-center">
                      {icon}
                    </div>
                    <div>
                      <h5 className="font-semibold text-xs leading-tight">{step.title}</h5>
                      {!isPending && <p className="text-[10px] text-brand-secondary mt-0.5 leading-relaxed">{step.description}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. Analysis Results Summary */}
        {analysisResult && (
          <div className="p-6 rounded-xl border border-cyber-border bg-cyber-card space-y-5 animate-fadeIn shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-cyber-border/20">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-lg ${
                  analysisResult.status === 'Compliant'
                    ? 'bg-brand-success/10 text-brand-success'
                    : 'bg-brand-warning/10 text-brand-warning'
                }`}>
                  {analysisResult.status === 'Compliant' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold text-brand-primary">Auditor report generated:</h3>
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                      analysisResult.status === 'Compliant'
                        ? 'bg-brand-success/15 text-brand-success'
                        : 'bg-brand-warning/15 text-brand-warning'
                    }`}>
                      {analysisResult.status.toLowerCase()}
                    </span>
                  </div>
                  <p className="text-[10px] text-brand-secondary mt-0.5 font-sans">Verified {analysisResult.date}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-cyber-panel px-3.5 py-1.5 rounded-lg border border-cyber-border text-xs font-mono shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                <span className="text-[10px] text-brand-secondary">Compliance score:</span>
                <span className={`font-bold ${
                  analysisResult.score >= 80 ? 'text-brand-success' : 'text-brand-warning'
                }`}>
                  {analysisResult.score}/100
                </span>
              </div>
            </div>

            {/* Findings & Risk Observations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-sans text-xs">
              
              {/* Verified Proofs */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-brand-secondary font-semibold tracking-wider">Verified proofs & strengths</span>
                <ul className="space-y-2">
                  {analysisResult.findings.map((f: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5 text-brand-primary leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-brand-success mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Risk Observations */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-brand-secondary font-semibold tracking-wider">Risk observations & gaps</span>
                {analysisResult.gaps.length > 0 ? (
                  <ul className="space-y-2">
                    {analysisResult.gaps.map((g: string, i: number) => (
                      <li key={i} className="flex items-start gap-2.5 text-brand-primary leading-relaxed">
                        <AlertCircle className="w-4 h-4 text-brand-critical mt-0.5 shrink-0" />
                        <span>{g}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-brand-secondary italic flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-brand-success shrink-0" />
                    No critical risk observations identified.
                  </p>
                )}
              </div>
            </div>

            {/* Commit Button */}
            <div className="pt-3.5 border-t border-cyber-border/20 flex justify-end">
              <button
                onClick={commitReport}
                className="flex items-center gap-1.5 bg-brand-action hover:bg-brand-action/90 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all cursor-pointer shadow-sm"
              >
                <span>Commit assessment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
