/** Shift 8: The Auditors. Risk, vendors, governance, cloud, automation, assets, compliance, ICS. */
import type { Mission } from '$lib/mission/types'

const m: Mission[] = [
  {
    id: '8.1', shift: 8, title: 'Risk Ledger', type: 'GRC', pace: 'calm', view: ['M'], objectives: ['5.2'], place: 'meeting', bg: 'meeting',
    brief: [{ who: 'grace', text: 'The board wants risk in cedis, not adjectives.' }],
    stages: [
      {
        kind: 'calc', formula: 'ale', app: 'ledger', prompt: 'Branch till fraud: slide the numbers.',
        sliders: [
          { id: 'av', label: 'Asset value', min: 50000, max: 500000, step: 10000, value: 200000, fmt: 'cedi' },
          { id: 'ef', label: 'Exposure factor (share lost per incident)', min: 0.05, max: 1, step: 0.05, value: 0.25, fmt: 'pct' },
          { id: 'aro', label: 'Incidents per year (ARO)', min: 0.1, max: 6, step: 0.1, value: 2, fmt: 'num' },
        ],
        question: { text: 'SLE is GH₵50,000 and it happens twice a year. A control costs GH₵30,000 a year and halves ARO. Worth it?', options: ['Yes: it saves GH₵50,000 a year for GH₵30,000', 'No: controls never pay', 'Only if ARO is above 10', 'Cannot tell'], answer: 0, concept: 'ale', why: 'ALE drops from 100k to 50k; saving 50k for 30k.' },
      },
      {
        kind: 'sort', app: 'ledger', prompt: 'Pick a strategy for each risk.',
        bins: [
          { id: 'mit', label: 'Mitigate', icon: 'shield', tone: 'cyan' },
          { id: 'tr', label: 'Transfer', icon: 'arrowRight', tone: 'amber' },
          { id: 'acc', label: 'Accept', icon: 'check', tone: 'jade' },
          { id: 'av', label: 'Avoid', icon: 'block', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'Buy cyber insurance for breach costs', bin: 'tr', concept: 'transfer', why: 'Shifts financial impact.' },
          { id: 'b', text: 'Add MFA to stop account takeover', bin: 'mit', concept: 'mitigate', why: 'Reduces likelihood.' },
          { id: 'c', text: 'Drop the crypto-wallet feature entirely', bin: 'av', concept: 'avoid', why: 'Stop the risky activity.' },
          { id: 'd', text: 'Tiny risk, fix costs more than the loss', bin: 'acc', concept: 'accept', why: 'Within appetite; documented.' },
        ],
      },
      {
        kind: 'quiz', app: 'ledger', prompt: 'Register language.',
        questions: [
          { text: 'High, medium, low ratings without cedi figures are:', options: ['Qualitative', 'Quantitative', 'Residual', 'Inherent'], answer: 0, concept: 'qualitative', why: 'Ratings, not numbers.' },
          { text: 'The single person accountable for a risk is the:', options: ['Risk owner', 'Data custodian', 'Auditor', 'Vendor'], answer: 0, concept: 'risk-owner', why: 'Each register entry needs an owner.' },
          { text: 'How much risk the board is willing to pursue for growth is its:', options: ['Risk appetite', 'Risk register', 'KRI', 'SLE'], answer: 0, concept: 'risk-appetite', why: 'Tolerance is the acceptable variation around it.' },
        ],
      },
    ],
    win: [{ who: 'grace', expr: 'happy', text: 'Numbers I can take to the board. Thank you.' }],
    debrief: [
      { concept: 'ale', icon: 'cedi', line: 'SLE = value × exposure. ALE = SLE × ARO.', lens: 'Compare ALE saved with control cost.' },
      { concept: 'transfer', icon: 'arrowRight', line: 'Mitigate, transfer, accept, avoid.', lens: 'Insurance transfers; it does not remove the risk.' },
      { concept: 'risk-appetite', icon: 'chart', line: 'Appetite: how much you want. Tolerance: how far you will stretch.', lens: 'Both set by leadership.' },
    ],
  },
  {
    id: '8.2', shift: 8, title: 'Vendor Day', type: 'GRC', pace: 'calm', view: ['M'], objectives: ['5.3'], place: 'meeting', bg: 'meeting',
    brief: [{ who: 'grace', text: 'Three vendors, one afternoon. Match the paperwork and spot trouble.' }],
    stages: [
      {
        kind: 'slots', app: 'ledger', prompt: 'Match each situation to its agreement.',
        slots: [
          { id: 'a', label: 'Cloud host must restore service in 4 hours', accept: ['sla'], concept: 'sla', why: 'Service level agreement.' },
          { id: 'b', label: 'Umbrella terms for all future projects', accept: ['msa'], concept: 'msa', why: 'Master service agreement.' },
          { id: 'c', label: 'This project\'s deliverables and dates', accept: ['sow'], concept: 'sow', why: 'Statement of work.' },
          { id: 'd', label: 'Non-binding intent to cooperate with a partner bank', accept: ['mou'], concept: 'mou', why: 'Memorandum of understanding.' },
          { id: 'e', label: 'Shared profits and duties in a joint venture', accept: ['bpa'], concept: 'bpa', why: 'Business partners agreement.' },
          { id: 'f', label: 'We may inspect their controls', accept: ['rta'], concept: 'right-to-audit', why: 'Right-to-audit clause.' },
        ],
        tiles: [{ id: 'sla', text: 'SLA' }, { id: 'msa', text: 'MSA' }, { id: 'sow', text: 'SOW' }, { id: 'mou', text: 'MOU' }, { id: 'bpa', text: 'BPA' }, { id: 'rta', text: 'Right-to-audit clause' }, { id: 'nda', text: 'NDA' }],
      },
      {
        kind: 'spot', mode: 'doc', app: 'ledger', prompt: 'Flag the problems in the vendor file.',
        doc: {
          title: 'Vendor file · Northgate MSP', meta: 'Questionnaire, references, notes',
          lines: [
            'Questionnaire: "Do you use MFA for admin access?" → [[Left blank|blank]]',
            'Independent audit report: [[expired 2023|audit]]',
            'Note: procurement lead is [[the brother of Northgate\'s director|coi]]',
            'Insurance certificate: [[valid to 2027|ok1]]',
            'Subcontractors: [[undisclosed|sub]]',
          ],
        },
        targets: [
          { id: 'blank', label: 'Unanswered control question', bad: true, concept: 'questionnaires', why: 'A blank is a no until proven otherwise.' },
          { id: 'audit', label: 'Stale independent assessment', bad: true, concept: 'vendor-assessment', why: 'Assessments must be current.' },
          { id: 'coi', label: 'Conflict of interest', bad: true, concept: 'conflict-of-interest', why: 'Decision-maker has a personal stake.' },
          { id: 'sub', label: 'Hidden supply chain', bad: true, concept: 'supply-chain-analysis', why: 'You inherit their subcontractors\' risk.' },
          { id: 'ok1', label: 'Valid insurance', bad: false, concept: 'due-diligence', why: 'Fine.' },
        ],
      },
    ],
    win: [{ who: 'grace', text: 'Northgate goes on probation. And procurement gets a new lead for this one.' }],
    debrief: [
      { concept: 'sla', icon: 'clock', line: 'SLA: measurable service promises. MSA: umbrella. SOW: one job.', lens: 'MOU/MOA: intent; BPA: partnership.' },
      { concept: 'right-to-audit', icon: 'search', line: 'Without it, you cannot check what you pay for.', lens: 'Key vendor contract clause.' },
      { concept: 'conflict-of-interest', icon: 'warn', line: 'Personal stakes bend judgement.', lens: 'Disclose and recuse.' },
    ],
  },
  {
    id: '8.3', shift: 8, title: 'Who Owns This?', type: 'GRC', pace: 'calm', view: ['M'], objectives: ['5.1'], place: 'office', bg: 'office',
    brief: [{ who: 'auditor', text: 'Abena Kyei, external audit. Show me who is responsible for what.' }],
    stages: [
      {
        kind: 'sort', app: 'ledger', prompt: 'Place each role.',
        bins: [
          { id: 'own', label: 'Data owner', icon: 'user', tone: 'amber' },
          { id: 'ctl', label: 'Controller', icon: 'gear', tone: 'cyan' },
          { id: 'proc', label: 'Processor', icon: 'cloud', tone: 'jade' },
          { id: 'cus', label: 'Custodian', icon: 'database', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'Grace: accountable for finance data, sets its classification', bin: 'own', concept: 'data-owner', why: 'Senior, accountable.' },
          { id: 'b', text: 'SikaRail decides why customer data is collected', bin: 'ctl', concept: 'data-controller', why: 'Determines purpose and means.' },
          { id: 'c', text: 'Payroll vendor handles staff data on our instructions', bin: 'proc', concept: 'data-processor', why: 'Acts for the controller.' },
          { id: 'd', text: 'Kwame runs the backups and access lists', bin: 'cus', concept: 'data-custodian', why: 'Day-to-day care.' },
        ],
      },
      {
        kind: 'sort', app: 'ledger', prompt: 'Shelve each document.',
        bins: [
          { id: 'pol', label: 'Policy', icon: 'file', tone: 'amber', sub: 'what and why' },
          { id: 'std', label: 'Standard', icon: 'check', tone: 'cyan', sub: 'mandatory specifics' },
          { id: 'proc', label: 'Procedure', icon: 'flow', tone: 'jade', sub: 'step by step' },
          { id: 'gui', label: 'Guideline', icon: 'bulb', tone: 'mist', sub: 'advice' },
        ],
        items: [
          { id: 'a', text: '"All data must be protected according to its classification."', bin: 'pol', concept: 'policies', why: 'High-level intent.' },
          { id: 'b', text: '"Passwords: minimum 14 characters, MFA required."', bin: 'std', concept: 'standards', why: 'Specific and mandatory.' },
          { id: 'c', text: '"1. Open the console. 2. Disable the account. 3. Log the ticket."', bin: 'proc', concept: 'procedures', why: 'Steps.' },
          { id: 'd', text: '"Consider a passphrase you can remember."', bin: 'gui', concept: 'guidelines', why: 'Recommended, not required.' },
          { id: 'e', text: '"Staff may not use company systems for personal trading."', bin: 'pol', concept: 'aup', why: 'Acceptable use policy.' },
        ],
      },
    ],
    win: [{ who: 'auditor', text: 'Clear owners, clear documents. Noted favourably.' }],
    debrief: [
      { concept: 'data-controller', icon: 'gear', line: 'Controller decides why. Processor does it for them.', lens: 'Owner is accountable; custodian looks after it.' },
      { concept: 'standards', icon: 'check', line: 'Policy: intent. Standard: mandatory detail. Procedure: steps. Guideline: advice.', lens: 'Only guidelines are optional.' },
    ],
  },
  {
    id: '8.4', shift: 8, title: 'Cloud Lift', type: 'NET', pace: 'build', view: ['A', 'D'], objectives: ['3.1', '2.3'], place: 'server', bg: 'server-room',
    brief: [
      { who: 'adaeze', text: 'The new app goes to the cloud next month. Templates are ready.' },
      { who: 'ines', expr: 'amused', text: 'First, let me look for your open buckets.' },
    ],
    stages: [
      {
        kind: 'sort', app: 'loom', prompt: 'Who secures it? Customer or provider?',
        bins: [
          { id: 'cus', label: 'Customer', icon: 'user', tone: 'amber' },
          { id: 'prov', label: 'Provider', icon: 'cloud', tone: 'cyan' },
        ],
        items: [
          { id: 'a', text: 'IaaS: patching the guest OS', bin: 'cus', concept: 'iaas', why: 'Customer owns OS and up.' },
          { id: 'b', text: 'IaaS: physical data centre', bin: 'prov', concept: 'shared-responsibility', why: 'Always the provider.' },
          { id: 'c', text: 'PaaS: application code', bin: 'cus', concept: 'paas', why: 'Customer owns the app.' },
          { id: 'd', text: 'PaaS: runtime and OS patching', bin: 'prov', concept: 'paas', why: 'Provider runs the platform.' },
          { id: 'e', text: 'SaaS: who gets access to the data', bin: 'cus', concept: 'saas', why: 'Customers always own data and access.' },
          { id: 'f', text: 'SaaS: the application itself', bin: 'prov', concept: 'saas', why: 'Provider runs everything else.' },
        ],
      },
      {
        kind: 'spot', mode: 'doc', app: 'sonar', prompt: 'Review the infrastructure template before deploy.',
        doc: {
          title: 'app-stack template', meta: 'infrastructure as code',
          lines: [
            'bucket "customer-docs": [[public read: true|pub]]',
            'bucket "customer-docs": [[encryption: enabled|ok1]]',
            'database "ledger": [[admin password: "changeme"|pw]]',
            'firewall "app": [[allow 0.0.0.0/0 on port 22|ssh]]',
            'function "notify": [[serverless, runs on events|ok2]]',
            'logs: [[shipped to central SIEM|ok3]]',
          ],
        },
        targets: [
          { id: 'pub', label: 'Public storage bucket', bad: true, concept: 'misconfiguration', why: 'Open buckets leak data to anyone.' },
          { id: 'pw', label: 'Hard-coded default password', bad: true, concept: 'default-creds', why: 'Secrets in templates leak with the code.' },
          { id: 'ssh', label: 'SSH open to the internet', bad: true, concept: 'misconfiguration', why: 'Admin ports must be restricted.' },
          { id: 'ok1', label: 'Encryption on', bad: false, concept: 'data-at-rest', why: 'Good.' },
          { id: 'ok2', label: 'Serverless function', bad: false, concept: 'serverless', why: 'Fine.' },
          { id: 'ok3', label: 'Central logging', bad: false, concept: 'log-aggregation', why: 'Good.' },
        ],
      },
      {
        kind: 'quiz', app: 'sonar', prompt: 'Cloud calls.',
        questions: [
          { text: 'Why define infrastructure as code?', options: ['Repeatable, reviewable, scannable builds', 'It is cheaper hardware', 'It removes the need for security', 'It hides the config'], answer: 0, concept: 'iac', why: 'You can scan the template before it exists.' },
          { text: 'Small independent services that each do one job are:', options: ['Microservices', 'A monolith', 'An air gap', 'A hypervisor'], answer: 0, concept: 'microservices', why: 'Smaller blast radius, more interfaces to secure.' },
        ],
      },
    ],
    win: [{ who: 'adaeze', expr: 'happy', text: 'Template fixed before it existed. That is the IaC dream.' }],
    debrief: [
      { concept: 'shared-responsibility', icon: 'cloud', line: 'The provider secures the cloud; you secure what you put in it.', lens: 'Data and access are always the customer\'s.' },
      { concept: 'misconfiguration', icon: 'warn', line: 'Most cloud breaches are settings, not exploits.', lens: 'Open buckets, open ports, default secrets.' },
      { concept: 'iac', icon: 'code', line: 'Templates you can review and scan.', lens: 'Infrastructure as code.' },
    ],
  },
  {
    id: '8.5', shift: 8, title: 'Autopilot', type: 'AUTO', pace: 'build', view: ['D'], objectives: ['4.7'], place: 'noc', bg: 'noc',
    brief: [{ who: 'kwame', text: 'Phishing reports take us 40 minutes each. Can a machine do it?' }],
    stages: [
      {
        kind: 'order', app: 'relay', prompt: 'Wire the SOAR playbook for a reported phish.', concept: 'playbook',
        steps: [
          { id: '1', text: 'Trigger: user clicks "Report phish"', icon: 'post' },
          { id: '2', text: 'Extract links and sender', icon: 'search' },
          { id: '3', text: 'Check them against threat intel', icon: 'lantern' },
          { id: '4', text: 'If malicious: pull the email from every inbox', icon: 'trash' },
          { id: '5', text: 'Block the domain; open a ticket for review', icon: 'block' },
        ],
      },
      {
        kind: 'quiz', app: 'relay', prompt: 'Response time: 40 minutes to 40 seconds. Then the intel feed goes down.',
        questions: [
          { text: 'The whole playbook stopped because one feed failed. What is that?', options: ['A single point of failure', 'A false positive', 'Technical debt', 'A guardrail'], answer: 0, concept: 'automation-risks', why: 'Automation can fail all at once.' },
          { text: 'Which is a benefit of automation?', options: ['Consistent, fast response and less analyst fatigue', 'No need for analysts ever', 'Zero cost', 'No maintenance'], answer: 0, concept: 'automation-benefits', why: 'Speed, consistency, scale.' },
          { text: 'A rule that stops the playbook deleting more than 50 emails without approval is a:', options: ['Guardrail', 'Backdoor', 'KRI', 'Honeypot'], answer: 0, concept: 'guardrails', why: 'Limits automated actions.' },
        ],
      },
    ],
    win: [{ who: 'kwame', expr: 'relief', text: 'Forty seconds, with a guardrail. I can sleep.' }],
    debrief: [
      { concept: 'soar', icon: 'flow', line: 'Playbooks that act in seconds.', lens: 'SOAR: orchestration, automation, response.' },
      { concept: 'automation-risks', icon: 'warn', line: 'Complexity, cost, single points of failure, technical debt.', lens: 'Plan for automation failing.' },
      { concept: 'guardrails', icon: 'shield', line: 'Limits that keep automation safe.', lens: 'Approval gates for big actions.' },
    ],
  },
  {
    id: '8.6', shift: 8, title: 'Asset Graveyard', type: 'AUDIT', pace: 'calm', view: ['D'], objectives: ['4.2', '2.1'], place: 'server', bg: 'server-room',
    brief: [{ who: 'kwame', text: 'The inventory says 212 devices. The scan found 229.' }],
    stages: [
      {
        kind: 'spot', mode: 'doc', app: 'sonar', prompt: 'Reconcile the scan against the inventory.',
        doc: {
          title: 'Scan vs inventory', meta: 'device · in inventory? · owner',
          lines: [
            '[[NAS "marketing-share" · not in inventory · unknown owner|nas]]',
            '[[Wi-Fi router in finance · not in inventory|rtr]]',
            '[[SR-LT-0417 · in inventory · Kwame|ok1]]',
            '[[Old file server · in inventory · retired 2024 but still online|old]]',
            '[[pay-gateway-01 · in inventory · Adaeze|ok2]]',
          ],
        },
        targets: [
          { id: 'nas', label: 'Unapproved storage', bad: true, concept: 'shadow-it', why: 'Shadow IT: unknown, unpatched, unowned.' },
          { id: 'rtr', label: 'Unapproved router', bad: true, concept: 'shadow-it', why: 'A rogue network device.' },
          { id: 'old', label: 'Zombie server', bad: true, concept: 'asset-inventory', why: 'Retired on paper, alive on the network.' },
          { id: 'ok1', label: 'Known laptop', bad: false, concept: 'asset-inventory', why: 'Fine.' },
          { id: 'ok2', label: 'Known gateway', bad: false, concept: 'ownership', why: 'Fine.' },
        ],
      },
      {
        kind: 'sort', app: 'sonar', prompt: 'Old drives. Sanitize, destroy, or keep?',
        bins: [
          { id: 'san', label: 'Sanitize and reuse', icon: 'reset', tone: 'cyan' },
          { id: 'des', label: 'Destroy + certificate', icon: 'trash', tone: 'coral' },
          { id: 'keep', label: 'Retain', icon: 'lock', tone: 'amber' },
        ],
        items: [
          { id: 'a', text: 'Staff laptop SSD going to a new hire', bin: 'san', concept: 'sanitization', why: 'Reuse internally after sanitizing.' },
          { id: 'b', text: 'Card database drives leaving the company', bin: 'des', concept: 'destruction', why: 'Destroy and get a certificate.' },
          { id: 'c', text: 'Drive under legal hold', bin: 'keep', concept: 'data-retention', why: 'Must be preserved.' },
          { id: 'd', text: 'Failed drive from the payments HSM host', bin: 'des', concept: 'certification-disposal', why: 'Destroy; keep the disposal certificate.' },
        ],
      },
    ],
    win: [{ who: 'kwame', text: 'Inventory matches the network for the first time since I joined.' }],
    debrief: [
      { concept: 'asset-inventory', icon: 'file', line: 'You cannot protect what you do not know you have.', lens: 'Inventory, ownership, enumeration.' },
      { concept: 'shadow-it', icon: 'warn', line: 'Unapproved kit, unpatched and unwatched.', lens: 'Found by reconciling scans with inventory.' },
      { concept: 'sanitization', icon: 'reset', line: 'Sanitize to reuse; destroy when it leaves; certify it.', lens: 'Disposal certificates prove it was done.' },
    ],
  },
  {
    id: '8.7', shift: 8, title: 'The Regulator Calls', type: 'GRC', pace: 'calm', view: ['M'], objectives: ['5.4', '5.5', '4.4'], place: 'meeting', bg: 'meeting',
    brief: [{ who: 'auditor', text: 'Your Central Payments Authority examination is next week. Show me evidence.' }],
    stages: [
      {
        kind: 'sort', app: 'ledger', prompt: 'File each finding under the rule it touches.',
        bins: [
          { id: 'pci', label: 'PCI DSS', icon: 'cedi', tone: 'amber', sub: 'card data' },
          { id: 'gdpr', label: 'Privacy law', icon: 'user', tone: 'cyan', sub: 'GDPR, data subjects' },
          { id: 'retain', label: 'Inventory & retention', icon: 'database', tone: 'jade', sub: 'what you hold, how long' },
          { id: 'care', label: 'Due care', icon: 'shield', tone: 'coral', sub: 'reasonable protection' },
        ],
        items: [
          { id: 'c1', text: 'Card numbers found in a test database', bin: 'pci', concept: 'pci-dss', why: 'Cardholder data outside the protected zone.' },
          { id: 'c2', text: 'Branch card terminals never scanned', bin: 'pci', concept: 'pci-dss', why: 'PCI DSS requires regular scans.' },
          { id: 'c3', text: 'A customer in Germany asks what data you hold on her', bin: 'gdpr', concept: 'data-subject', why: 'A data subject access request.' },
          { id: 'c4', text: 'No consent records for marketing emails to EU users', bin: 'gdpr', concept: 'gdpr', why: 'GDPR needs a lawful basis, such as consent.' },
          { id: 'c5', text: 'Nobody knows which systems hold customer IDs', bin: 'retain', concept: 'data-inventory', why: 'You cannot protect what you have not inventoried.' },
          { id: 'c6', text: 'Call recordings kept forever "just in case"', bin: 'retain', concept: 'data-inventory', why: 'Keep data only as long as needed.' },
          { id: 'c7', text: 'Patches applied on schedule, with records', bin: 'care', concept: 'due-care', why: 'Acting as a reasonable organisation would.' },
          { id: 'c8', text: 'Staff trained every year, attendance logged', bin: 'care', concept: 'due-care', why: 'Ongoing, evidenced protection.' },
        ],
      },
      {
        kind: 'quiz', app: 'ledger', prompt: 'Prepare the evidence pack.',
        questions: [
          { text: 'You need proof servers match a security benchmark, automatically. Which tool?', options: ['SCAP-based compliance scan', 'Port scanner', 'Packet capture', 'Honeypot'], answer: 0, concept: 'scap', why: 'SCAP checks configuration against benchmarks.' },
          { text: 'A customer asks you to delete all their personal data. Which right?', options: ['Right to be forgotten', 'Legal hold', 'Data sovereignty', 'Due care'], answer: 0, concept: 'right-to-be-forgotten', why: 'Erasure on request, unless law requires keeping it.' },
          { text: 'Grace signs that controls are operating as described. This is:', options: ['Attestation', 'Penetration testing', 'Accounting', 'Tokenization'], answer: 0, concept: 'attestation', why: 'Formal statement backed by evidence.' },
          { text: 'An independent firm examining you for the regulator is an:', options: ['External audit', 'Internal audit', 'Self-assessment', 'Tabletop'], answer: 0, concept: 'external-audit', why: 'Independent, external.' },
          { text: 'Missing a mandatory breach report deadline can lead to:', options: ['Fines and sanctions', 'Nothing', 'Free extensions', 'Higher credit ratings'], answer: 0, concept: 'non-compliance', why: 'Fines, sanctions, reputational damage, loss of licence.' },
        ],
      },
    ],
    win: [{ who: 'auditor', text: 'Your evidence is organised. That alone is unusual.' }],
    debrief: [
      { concept: 'scap', icon: 'check', line: 'Scan configs against benchmarks, automatically.', lens: 'SCAP and CIS-style benchmarks.' },
      { concept: 'attestation', icon: 'cert', line: 'Someone accountable signs that it is true.', lens: 'Internal and external attestation.' },
      { concept: 'non-compliance', icon: 'warn', line: 'Fines, sanctions, reputation, licence.', lens: 'Consequences of non-compliance.' },
      { concept: 'pci-dss', icon: 'cedi', line: 'Touch card data and PCI DSS applies to you.', lens: 'GDPR protects people; PCI DSS protects card data.' },
    ],
  },
  {
    id: '8.8', shift: 8, title: 'Smart Building', type: 'MAP', pace: 'build', view: ['D'], objectives: ['3.1', '4.1', '2.3'], place: 'campus', bg: 'campus',
    brief: [{ who: 'yaw', text: 'New cooling and door controllers. The vendor says they cannot be patched.' }],
    stages: [
      {
        kind: 'graph', mode: 'contain', app: 'loom', prompt: 'An attacker is on the guest Wi-Fi. Cut their path to the building systems.', concept: 'isolation', speed: 2400,
        start: 'guest',
        nodes: [
          { id: 'guest', label: 'Guest Wi-Fi', icon: 'wifi', x: 10, y: 50 },
          { id: 'lan', label: 'Staff LAN', icon: 'user', x: 32, y: 30 },
          { id: 'iot', label: 'Smart TVs', icon: 'mobile', x: 32, y: 75 },
          { id: 'bms', label: 'Building mgmt server', icon: 'server', x: 58, y: 50 },
          { id: 'hvac', label: 'Cooling controller', icon: 'gear', x: 84, y: 25, critical: true },
          { id: 'door', label: 'Door controller', icon: 'door', x: 84, y: 75, critical: true },
        ],
        edges: [['guest', 'lan'], ['guest', 'iot'], ['lan', 'bms'], ['iot', 'bms'], ['bms', 'hvac'], ['bms', 'door']],
      },
      {
        kind: 'quiz', app: 'loom', prompt: 'Embedded systems.',
        questions: [
          { text: 'The cooling plant controller is a SCADA system. Best protection when it cannot be patched?', options: ['Isolate or air-gap it', 'Expose it for vendor support', 'Ignore it', 'Give it guest Wi-Fi'], answer: 0, concept: 'ics-scada', why: 'Segment and isolate what you cannot patch.' },
          { text: 'A system that must respond within strict time limits, like a door controller, runs a:', options: ['Real-time operating system', 'Hypervisor', 'Container', 'SaaS app'], answer: 0, concept: 'rtos', why: 'RTOS guarantees timing.' },
          { text: 'A system with no network connection to anything is:', options: ['Air-gapped', 'Segmented', 'Clustered', 'Load balanced'], answer: 0, concept: 'air-gap', why: 'Physical separation.' },
        ],
      },
    ],
    win: [{ who: 'yaw', expr: 'happy', text: 'Doors and cooling on their own network. The attacker hit a wall.' }],
    debrief: [
      { concept: 'ics-scada', icon: 'gear', line: 'Physical processes, long lifespans, rare patches.', lens: 'Isolate ICS/SCADA.' },
      { concept: 'embedded', icon: 'mobile', line: 'Small devices, weak defaults, hard to update.', lens: 'IoT, embedded, RTOS.' },
      { concept: 'air-gap', icon: 'block', line: 'No connection is the strongest segmentation.', lens: 'Air gaps can still be crossed by USB.' },
    ],
  },
  {
    id: '8.9', shift: 8, title: 'Audit Day', type: 'BOSS', pace: 'frantic', view: ['M', 'D'], objectives: ['5.4', '5.3', '4.8', '5.2'], place: 'meeting', bg: 'meeting', boss: true,
    meter: { label: 'Auditor confidence', unit: 'pct', start: 100, perSec: 0.2, icon: 'badge' },
    brief: [
      { who: 'auditor', text: 'Let us begin with your vendor oversight.' },
      { who: 'grace', expr: 'worried', text: 'Northgate just emailed: they had a breach. Our data may be in it.' },
      { who: 'efua', expr: 'stern', text: 'Two clocks. Handle both. Calmly.' },
    ],
    stages: [
      {
        kind: 'order', app: 'ledger', prompt: 'Vendor breach response, in order.', concept: 'ir-process',
        steps: [
          { id: '1', text: 'Revoke Northgate\'s access to our systems', icon: 'block' },
          { id: '2', text: 'Find out what data they held', icon: 'search' },
          { id: '3', text: 'Preserve their notice and logs as evidence', icon: 'file' },
          { id: '4', text: 'Notify the regulator within the deadline', icon: 'post' },
          { id: '5', text: 'Brief the board with risk in cedis', icon: 'chart' },
        ],
      },
      {
        kind: 'choice', bg: 'meeting', prompt: 'The auditor saw the email.', cast: ['auditor', 'grace'],
        decisions: [
          {
            lead: [{ who: 'auditor', text: 'Is something happening I should know about?' }],
            options: [
              { label: 'Yes: explain the vendor breach and your response', icon: 'check', score: 1, concept: 'compliance-reporting', effect: 'Confidence rises', reply: [{ who: 'auditor', text: 'Transparency and a working process. That is what I am here to see.' }] },
              { label: 'No, nothing at all', icon: 'mute', score: 0, concept: 'non-compliance', effect: 'She finds out anyway', reply: [{ who: 'auditor', text: 'I will note that you withheld a reportable event.' }] },
            ],
          },
          {
            lead: [{ who: 'auditor', text: 'How did you choose Northgate, and how do you monitor them?' }],
            options: [
              { label: 'Due diligence, questionnaires, right-to-audit, ongoing monitoring', icon: 'search', score: 1, concept: 'vendor-monitoring', effect: 'Evidence on file', reply: [{ who: 'auditor', text: 'And the conflict of interest you flagged last month. Good.' }] },
              { label: 'They were cheapest', icon: 'cedi', score: 0, concept: 'due-diligence', effect: 'Finding raised', reply: [{ who: 'auditor', text: 'Price is not an assessment.' }] },
            ],
          },
        ],
      },
    ],
    win: [{ who: 'auditor', text: 'One minor finding. For a day like today, remarkable.' }],
    lose: [{ who: 'efua', expr: 'worried', text: 'Too many findings. We prepare and go again.' }],
    debrief: [
      { concept: 'compliance-reporting', icon: 'post', line: 'Report on time, internally and externally.', lens: 'Regulators expect timely breach notification.' },
      { concept: 'vendor-monitoring', icon: 'search', line: 'Assess before signing, monitor after.', lens: 'Third-party risk management.' },
      { concept: 'risk-reporting', icon: 'chart', line: 'Boards need impact in money and time.', lens: 'Risk reporting to leadership.' },
    ],
  },
]
export default m
