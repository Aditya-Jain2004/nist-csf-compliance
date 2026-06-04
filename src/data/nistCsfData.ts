export interface NistControl {
  id: string;
  name: string;
  description: string;
  requirements: string[];
  guidelines: string;
  complianceStatus: 'Compliant' | 'Partially Compliant' | 'Non-Compliant' | 'Not Started';
  claims: string;
  uploadedFiles: string[];
  findings: string[];
  score: number; // 0 to 100
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  owner: string;
  dueDate: string;
  remediationStatus: 'Open' | 'In Progress' | 'Under Review' | 'Mitigated';
  affectedAssets?: number;
  businessImpact?: string;
}

export interface NistCategory {
  id: string; // e.g. GV.OC
  name: string;
  description: string;
  controls: NistControl[];
}

export interface NistFunction {
  id: 'GV' | 'ID' | 'PR' | 'DE' | 'RS' | 'RC';
  name: string; // e.g. GOVERN
  fullName: string; // e.g. GOVERN (GV)
  description: string;
  color: string; // Tailwind color class
  textColor: string;
  borderColor: string;
  categories: NistCategory[];
}

export const initialNistData: NistFunction[] = [
  {
    id: 'GV',
    name: 'GOVERN',
    fullName: 'Govern (GV)',
    description: 'Establish and monitor the organization\'s cybersecurity risk management strategy, expectations, and policy.',
    color: 'bg-violet-600',
    textColor: 'text-violet-450',
    borderColor: 'border-violet-950',
    categories: [
      {
        id: 'GV.OC',
        name: 'Organizational Context',
        description: 'The organization’s mission, stakeholder expectations, and legal, regulatory, and contractual requirements are understood.',
        controls: [
          {
            id: 'GV.OC-01',
            name: 'Organizational Mission & Cybersecurity Alignment',
            description: 'The organization\'s mission, objectives, and stakeholders are understood and used to inform cybersecurity risk decisions.',
            requirements: [
              'Documentation showing alignment of cybersecurity goals with business objectives.',
              'Approval of security strategy by the board or executive leadership.',
              'Periodic reviews of business strategy to update security risk profiles.'
            ],
            guidelines: 'Upload your Corporate Charter, Cybersecurity Strategic Plan, or Executive Board Risk Assessment Minutes.',
            complianceStatus: 'Compliant',
            claims: 'Our Cybersecurity Strategic Plan (v3.2) is aligned directly with our corporate goals of delivering secure financial services. Executive board meeting minutes from Q1 2026 show formal approval of the current risk profile and security strategies by the board of directors.',
            uploadedFiles: ['corporate-security-strategy-2026.pdf', 'board-minutes-q1.pdf'],
            findings: [
              'Excellent documentation of business objective mapping.',
              'Board approval signature confirmed on page 14.',
              'No gaps identified for this control.'
            ],
            score: 100,
            severity: 'Low',
            owner: 'Sarah Connor (Governance)',
            dueDate: '2026-06-30',
            remediationStatus: 'Mitigated',
            affectedAssets: 0,
            businessImpact: 'Low operational disruption risk'
          },
          {
            id: 'GV.OC-02',
            name: 'Legal, Regulatory & Contractual Identification',
            description: 'Legal, regulatory, and contractual requirements regarding cybersecurity are identified, understood, and documented.',
            requirements: [
              'Comprehensive registry of applicable compliance frameworks (e.g., GDPR, HIPAA, SOC 2, PCI-DSS).',
              'Internal audit schedule checking alignment with local and global privacy regulations.',
              'Legal team sign-off on cybersecurity privacy compliance reviews.'
            ],
            guidelines: 'Provide your Regulatory Compliance Mapping Document or Legal Privacy Assessment Report.',
            complianceStatus: 'Partially Compliant',
            claims: 'We maintain a mapping sheet of SOC 2 and GDPR requirements. However, the legal privacy review has not been updated since the new regional privacy law went into effect in January 2026.',
            uploadedFiles: ['compliance-matrix-v1.xlsx'],
            findings: [
              'Partially mapped controls for GDPR and SOC 2.',
              'Gap: Missing updated registry for CCPA/CPRA and recent state-level compliance mandates.',
              'Gap: No formal review or sign-off by legal counsel in the last 12 months.'
            ],
            score: 60,
            severity: 'High',
            owner: 'Marcus Aurelius (Legal/Compliance)',
            dueDate: '2026-05-25', // Overdue (Today is 2026-06-04)
            remediationStatus: 'In Progress',
            affectedAssets: 84,
            businessImpact: 'Regulatory fines and compliance violations'
          }
        ]
      },
      {
        id: 'GV.RM',
        name: 'Risk Management Strategy',
        description: 'The organization’s priorities, constraints, risk tolerances, and assumptions are established.',
        controls: [
          {
            id: 'GV.RM-01',
            name: 'Cybersecurity Risk Tolerance & Appetite',
            description: 'The organization\'s risk appetite and risk tolerance statements are defined, approved, and communicated.',
            requirements: [
              'Formally documented Risk Appetite Statement.',
              'Risk thresholds set for different system tiers (e.g. Critical, High, Medium, Low).',
              'Evidence of risk tolerance guidelines disseminated to project managers and system owners.'
            ],
            guidelines: 'Provide your enterprise Risk Appetite Statement and Tiered Asset Risk Threshold guidelines.',
            complianceStatus: 'Not Started',
            claims: '',
            uploadedFiles: [],
            findings: [
              'No claim or files provided.',
              'Gap: Risk Appetite Statement has not been drafted or approved.'
            ],
            score: 0,
            severity: 'Critical',
            owner: 'David Vance (Risk Management)',
            dueDate: '2026-07-01',
            remediationStatus: 'Open',
            affectedAssets: 153,
            businessImpact: 'Misaligned corporate safety objectives'
          }
        ]
      }
    ]
  },
  {
    id: 'ID',
    name: 'IDENTIFY',
    fullName: 'Identify (ID)',
    description: 'Understand the cybersecurity risk to organizational systems, assets, data, and capabilities.',
    color: 'bg-blue-600',
    textColor: 'text-blue-450',
    borderColor: 'border-blue-950',
    categories: [
      {
        id: 'ID.AM',
        name: 'Asset Management',
        description: 'Assets (e.g., data, devices, software, facilities, and services) are identified and managed.',
        controls: [
          {
            id: 'ID.AM-01',
            name: 'Physical Device Inventory',
            description: 'A complete inventory of physical devices and systems within the organization is maintained.',
            requirements: [
              'Automated IT Asset Management (ITAM) tool or active inventory database.',
              'Inventory includes MAC addresses, IP addresses, physical location, owner, and device criticalities.',
              'Monthly scanning and reconciliation processes are scheduled and executed.'
            ],
            guidelines: 'Provide your IT Asset Inventory Report, active network scanning reports, or CMDB data export.',
            complianceStatus: 'Compliant',
            claims: 'We run a Jamf + Lansweeper CMDB that auto-discovers all connected systems. Scans are run weekly and synchronized with our ServiceNow ITAM portal. Reports are generated dynamically and reviewed monthly.',
            uploadedFiles: ['lansweeper-inventory-report-may2026.csv'],
            findings: [
              'Confirmed CMDB list contains 2,450 active nodes.',
              'Includes MAC addresses, owners, locations, and asset categorization.',
              'No gaps identified.'
            ],
            score: 100,
            severity: 'Medium',
            owner: 'Alex Rivera (IT Ops)',
            dueDate: '2026-06-15',
            remediationStatus: 'Mitigated',
            affectedAssets: 0,
            businessImpact: 'Unmapped shadow hardware risk'
          },
          {
            id: 'ID.AM-02',
            name: 'Software and Applications Inventory',
            description: 'An inventory of active software platforms and applications is maintained.',
            requirements: [
              'Software inventory database showcasing vendor, version, patch status, and system host.',
              'List of approved/authorized software policies.',
              'Removal of unauthorized shadow IT detected on network.'
            ],
            guidelines: 'Provide a list of authorized software or reports from endpoint agent monitors.',
            complianceStatus: 'Partially Compliant',
            claims: 'We use MDM policies to block unauthorized app installs on corporate laptops. We maintain an approved software sheet, but it relies on manual updating and is frequently outdated.',
            uploadedFiles: ['approved-software-list-2025.xlsx'],
            findings: [
              'Approved software policy is active.',
              'Gap: Software inventory is manually updated, risking shadow software usage.',
              'Gap: Missing automated software version mapping and vulnerability correlation.'
            ],
            score: 50,
            severity: 'Medium',
            owner: 'Alex Rivera (IT Ops)',
            dueDate: '2026-09-01',
            remediationStatus: 'In Progress',
            affectedAssets: 41,
            businessImpact: 'Shadow SaaS applications and licensing liability'
          }
        ]
      },
      {
        id: 'ID.RA',
        name: 'Risk Assessment',
        description: 'The organization understands the cybersecurity risk to organizational operations, assets, and individuals.',
        controls: [
          {
            id: 'ID.RA-01',
            name: 'Vulnerability Identification & Scanning',
            description: 'Asset vulnerabilities are identified, recorded, and correlated with threat intelligence.',
            requirements: [
              'Weekly automated internal/external vulnerability scans (e.g. Nessus, Qualys).',
              'Integration with a threat intelligence feed for priority patching.',
              'Service Level Agreements (SLAs) for patching critical (7 days) and high (30 days) findings.'
            ],
            guidelines: 'Provide your vulnerability scan reports, vulnerability management policy, or remediation logs.',
            complianceStatus: 'Partially Compliant',
            claims: 'We use Qualys for weekly vulnerability scanning of external networks. Internal systems are scanned monthly. Critical findings are patched within 14 days, and highs within 45 days.',
            uploadedFiles: ['qualys-external-scan-summary.pdf', 'vulnerability-mgmt-policy.pdf'],
            findings: [
              'Vulnerability scan configurations verified.',
              'Gap: Remediation SLAs (14 days for Critical, 45 days for High) fail to meet standard requirements (7 days and 30 days respectively).',
              'Gap: Internal scans are run monthly instead of weekly.'
            ],
            score: 65,
            severity: 'High',
            owner: 'Jane Doe (SecOps)',
            dueDate: '2026-07-30',
            remediationStatus: 'In Progress',
            affectedAssets: 212,
            businessImpact: 'Unpatched public CVE exploitation'
          }
        ]
      }
    ]
  },
  {
    id: 'PR',
    name: 'PROTECT',
    fullName: 'Protect (PR)',
    description: 'Safeguard to ensure delivery of critical infrastructure services.',
    color: 'bg-emerald-600',
    textColor: 'text-emerald-455',
    borderColor: 'border-emerald-950',
    categories: [
      {
        id: 'PR.AA',
        name: 'Identity Management and Access Control',
        description: 'Access to physical and logical assets is limited to authorized users, processes, and devices.',
        controls: [
          {
            id: 'PR.AA-02',
            name: 'Multi-Factor Authentication (MFA)',
            description: 'Multi-factor authentication is implemented for all administrative and remote system access.',
            requirements: [
              'Enforced MFA for all corporate email, VPN, and cloud consoles.',
              'MFA must use secure protocols (e.g., FIDO2 keys, authenticator apps; SMS/Email MFA is discouraged).',
              'Active configuration rules showing enforcement on identity providers (Okta, Entra ID).'
            ],
            guidelines: 'Provide your Identity Provider (IdP) configuration screenshots, MFA policy document, or authentication logs.',
            complianceStatus: 'Non-Compliant',
            claims: 'We have MFA enabled for some remote employees via SMS. Administrative access to cloud infrastructure relies on passwords with some administrators using Google Authenticator on a voluntary basis.',
            uploadedFiles: ['remote-access-policy.pdf'],
            findings: [
              'MFA is not universally enforced.',
              'Gap: SMS-based MFA is insecure and prone to SIM-swapping.',
              'Gap: MFA is not enforced for cloud console administrative accounts.',
              'Gap: No active configuration export showing mandatory enrollment.'
            ],
            score: 25,
            severity: 'Critical',
            owner: 'Jane Doe (SecOps)',
            dueDate: '2026-05-20', // Overdue (Today is 2026-06-04)
            remediationStatus: 'Open',
            affectedAssets: 412,
            businessImpact: 'Credential compromise and admin account hijacking'
          }
        ]
      },
      {
        id: 'PR.DS',
        name: 'Data Security',
        description: 'Data is managed consistent with the organization’s risk strategy to protect confidentiality, integrity, and availability.',
        controls: [
          {
            id: 'PR.DS-01',
            name: 'Data-at-Rest Protection',
            description: 'Data-at-rest is protected using encryption and access controls.',
            requirements: [
              'Enforced AES-256 bit encryption on all endpoints, laptops, and database servers.',
              'Key management procedure detailing rotation and segregation of duties.',
              'MDM reports verifying compliance of disk encryption on all remote endpoints.'
            ],
            guidelines: 'Provide Endpoint Encryption reports, Database Encryption configuration files, or Key Management Procedures.',
            complianceStatus: 'Compliant',
            claims: 'All corporate MacBooks use FileVault 2, and Windows laptops use BitLocker, enforced via MS Intune and Jamf. Cloud databases use AWS KMS managed keys with AES-256. Keys are rotated automatically every 95 days.',
            uploadedFiles: ['endpoint-encryption-compliance-report.pdf', 'aws-kms-rotation-policy.json'],
            findings: [
              'BitLocker and FileVault enforcement confirmed at 99.8%.',
              'AWS KMS key rotation schedule verified.',
              'No gaps identified.'
            ],
            score: 100,
            severity: 'High',
            owner: 'Michael Chen (Cloud Arch)',
            dueDate: '2026-07-05',
            remediationStatus: 'Mitigated',
            affectedAssets: 0,
            businessImpact: 'Physical device theft and data exposure'
          }
        ]
      }
    ]
  },
  {
    id: 'DE',
    name: 'DETECT',
    fullName: 'Detect (DE)',
    description: 'Define the appropriate activities to identify the occurrence of a cybersecurity event.',
    color: 'bg-amber-600',
    textColor: 'text-amber-455',
    borderColor: 'border-amber-950',
    categories: [
      {
        id: 'DE.CM',
        name: 'Security Continuous Monitoring',
        description: 'The network and physical environments are monitored to identify cybersecurity events.',
        controls: [
          {
            id: 'DE.CM-01',
            name: 'Network & Endpoint Monitoring (SIEM)',
            description: 'Security logs from endpoints, servers, and network devices are collected and analyzed continuously.',
            requirements: [
              'Central SIEM (Security Information and Event Management) collector ingest configuration.',
              '24/7/365 monitoring coverage, either via internal SOC or Managed MSSP.',
              'Defined list of high-priority alerting rules and ingestion logs.'
            ],
            guidelines: 'Provide your SIEM config summary, SOC SLA agreements, or MSSP service coverage reports.',
            complianceStatus: 'Partially Compliant',
            claims: 'We forward Windows Event Logs and Firewall logs to a central Splunk instance. We review alerts during business hours (9 AM - 5 PM EST, Mon-Fri).',
            uploadedFiles: ['splunk-ingest-dashboard.pdf'],
            findings: [
              'SIEM tool is active and receiving telemetry.',
              'Gap: Missing 24/7/365 monitoring coverage. System logs are unmonitored during nights and weekends.',
              'Gap: No coverage for cloud SaaS application logs (e.g., Office365, Slack).'
            ],
            score: 55,
            severity: 'High',
            owner: 'John Carter (SOC Lead)',
            dueDate: '2026-05-15', // Overdue (Today is 2026-06-04)
            remediationStatus: 'In Progress',
            affectedAssets: 2481,
            businessImpact: 'Delayed detection of active persistent threat intrusions'
          }
        ]
      }
    ]
  },
  {
    id: 'RS',
    name: 'RESPOND',
    fullName: 'Respond (RS)',
    description: 'Take action regarding a detected cybersecurity incident.',
    color: 'bg-rose-600',
    textColor: 'text-rose-455',
    borderColor: 'border-rose-955',
    categories: [
      {
        id: 'RS.MA',
        name: 'Incident Response Planning',
        description: 'Response processes and procedures are maintained and tested to ensure timely response to cybersecurity events.',
        controls: [
          {
            id: 'RS.MA-01',
            name: 'Incident Response Plan (IRP)',
            description: 'An incident response plan is established, maintained, and communicated.',
            requirements: [
              'Written Incident Response Plan detailing containment, eradication, and recovery steps.',
              'Incident response team roles and contact roster defined.',
              'Annual incident tabletop exercises conducted and documented.'
            ],
            guidelines: 'Provide your Incident Response Plan (IRP) document or Tabletop Exercise summary reports.',
            complianceStatus: 'Compliant',
            claims: 'We maintain a formal IRP (v2.4) with detailed playbooks for Ransomware, Phishing, and Cloud Account Takeover. Our last tabletop exercise was conducted on October 14, 2025, and a debrief report was compiled.',
            uploadedFiles: ['incident-response-plan-v2.4.pdf', 'tabletop-exercise-oct2025.pdf'],
            findings: [
              'Comprehensive IRP document with clear escalation pathways.',
              'Tabletop exercise report contains realistic scenarios and feedback points.',
              'No gaps identified.'
            ],
            score: 100,
            severity: 'Medium',
            owner: 'Clara Oswald (Incident Resp)',
            dueDate: '2026-08-01',
            remediationStatus: 'Mitigated',
            affectedAssets: 0,
            businessImpact: 'Uncoordinated response to security breaches'
          }
        ]
      }
    ]
  },
  {
    id: 'RC',
    name: 'RECOVER',
    fullName: 'Recover (RC)',
    description: 'Maintain plans for resilience and restore any capabilities or services that were impaired due to a cybersecurity incident.',
    color: 'bg-teal-600',
    textColor: 'text-teal-455',
    borderColor: 'border-teal-950',
    categories: [
      {
        id: 'RC.RP',
        name: 'Recovery Planning',
        description: 'Recovery processes and procedures are execution-ready and resilient.',
        controls: [
          {
            id: 'RC.RP-01',
            name: 'Disaster Recovery and Business Continuity Planning',
            description: 'Recovery plans are incorporated into business continuity and disaster recovery strategies.',
            requirements: [
              'Formal Disaster Recovery (DR) and Business Continuity Plan (BCP).',
              'Backups are encrypted, isolated (immutable/air-gapped), and tested quarterly for recovery.',
              'Defined Recovery Time Objectives (RTO) and Recovery Point Objectives (RPO).'
            ],
            guidelines: 'Provide your DR Plan, backup restoration logs, or BCP document.',
            complianceStatus: 'Partially Compliant',
            claims: 'We perform daily automated backups of all critical VM images and cloud databases to a separate S3 bucket. We test database restores once a year.',
            uploadedFiles: ['backup-policy-v1.pdf'],
            findings: [
              'Daily backups are active and stored in segregated S3 storage.',
              'Gap: Restores are only tested annually; best practice and policy require quarterly restoration drills.',
              'Gap: Immutable/air-gapped backup locks are not implemented, leaving backups vulnerable to ransomware.',
              'Gap: No formal Disaster Recovery Plan (DRP) detailing step-by-step restoration sequences exists.'
            ],
            score: 50,
            severity: 'Critical',
            owner: 'Arthur Dent (Disaster Recovery)',
            dueDate: '2026-07-10',
            remediationStatus: 'In Progress',
            affectedAssets: 153,
            businessImpact: 'Permanent data loss from ransomware payloads'
          }
        ]
      }
    ]
  }
];
