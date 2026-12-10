/** Shift 9: Blue Shift. A supply-chain attack through the MSP, an insider, and the long night. */
import type { Mission } from '$lib/mission/types'

const m: Mission[] = [
  {
    id: '9.1', shift: 9, title: 'Hunt', type: 'SIEM', pace: 'calm', view: ['D'], objectives: ['4.8', '4.3', '2.1'], place: 'noc', bg: 'noc',
    brief: [
      { who: 'efua', text: 'The finance ISAC shared a report: an MSP tool abused at two banks.' },
      { who: 'efua', expr: 'stern', text: 'No alert has fired here. Assume one should have. Hunt.' },
    ],
    stages: [
      {
        kind: 'siem', scenario: 'hunt', app: 'lantern', prompt: 'Turn the report into a hypothesis. Look for the heartbeat.',
        questions: [
          { text: 'One finance workstation sends 185 bytes to the same domain every 60 seconds. What is that?', options: ['Beaconing to command and control', 'Normal updates', 'A backup job', 'DNS caching'], answer: 0, concept: 'beaconing', why: 'Regular, small, identical: a heartbeat.' },
          { text: 'Where did the lead for this hunt come from?', options: ['A threat feed from an ISAC', 'A vulnerability scan', 'A pen test', 'An SLA'], answer: 0, concept: 'threat-feed', why: 'Shared intelligence from a sector ISAC.' },
          { text: 'Searching for threats before any alert fires is:', options: ['Threat hunting', 'Incident recovery', 'Patching', 'Auditing'], answer: 0, concept: 'threat-hunting', why: 'Proactive, hypothesis-driven.' },
        ],
        action: { label: 'Isolate WS-FIN-009 and block the domain', concept: 'containment' },
      },
    ],
    win: [{ who: 'efua', text: 'Found it with no alert to help. That is the job.' }],
    debrief: [
      { concept: 'threat-hunting', icon: 'search', line: 'Start from a hypothesis, look where alerts do not.', lens: 'Intel-driven hunting.' },
      { concept: 'beaconing', icon: 'flow', line: 'Same host, same size, same interval.', lens: 'A classic C2 indicator.' },
      { concept: 'threat-feed', icon: 'lantern', line: 'Others\' incidents become your hunting leads.', lens: 'ISACs, OSINT, vendor and dark web feeds.' },
    ],
  },
  {
    id: '9.2', shift: 9, title: 'Who Is Harmattan?', type: 'GRC', pace: 'calm', view: ['D', 'M'], objectives: ['2.1'], place: 'office', bg: 'board',
    brief: [{ who: 'efua', text: 'Pin every clue on the board. Who are we really fighting?' }],
    stages: [
      {
        kind: 'sort', app: 'scene', prompt: 'Attribute each clue to an actor type.',
        bins: [
          { id: 'crime', label: 'Organized crime', icon: 'cedi', tone: 'amber' },
          { id: 'nation', label: 'Nation-state', icon: 'globe', tone: 'coral' },
          { id: 'insider', label: 'Insider', icon: 'user', tone: 'cyan' },
          { id: 'hack', label: 'Hacktivist', icon: 'warn', tone: 'jade' },
        ],
        items: [
          { id: 'a', text: 'Ransom demands in cryptocurrency', bin: 'crime', concept: 'organized-crime', why: 'Money is the motive.' },
          { id: 'b', text: 'Tooling seen in years-long espionage elsewhere', bin: 'nation', concept: 'nation-state', why: 'Patient, well-resourced.' },
          { id: 'c', text: 'Knew our MSP admin hours exactly', bin: 'insider', concept: 'insider-threat', why: 'Inside knowledge.' },
          { id: 'd', text: 'Defacement message about fees', bin: 'hack', concept: 'hacktivist', why: 'Ideological message.' },
          { id: 'e', text: 'Sells stolen card data on forums', bin: 'crime', concept: 'organized-crime', why: 'Financial gain.' },
          { id: 'f', text: 'Contractor account active at 3 a.m.', bin: 'insider', concept: 'insider-threat', why: 'Trusted access misused.' },
        ],
      },
      {
        kind: 'quiz', app: 'scene', prompt: 'Profile.',
        questions: [
          { text: 'Which attribute separates a nation-state from an unskilled attacker most?', options: ['Resources, funding and sophistication', 'Use of email', 'Time zone', 'Choice of target name'], answer: 0, concept: 'actor-attributes', why: 'Attributes: internal/external, resources, sophistication.' },
          { text: 'A disgruntled employee deleting data on the way out is driven by:', options: ['Revenge', 'Espionage', 'War', 'Philosophy'], answer: 0, concept: 'motivations', why: 'Motivations include revenge, money, ideology, espionage, disruption.' },
        ],
      },
    ],
    win: [{ who: 'efua', expr: 'worried', text: 'Criminal crew, inside help, and something bigger behind them. Grey Heron.' }],
    debrief: [
      { concept: 'threat-actors', icon: 'skull', line: 'Who they are predicts what they want and how long they will stay.', lens: 'Nation-state, organized crime, hacktivist, insider, unskilled, shadow IT.' },
      { concept: 'motivations', icon: 'target', line: 'Money, espionage, ideology, revenge, disruption, war.', lens: 'Match motive to actor.' },
    ],
  },
  {
    id: '9.3', shift: 9, title: 'The Update', type: 'EDR', pace: 'frantic', view: ['D'], objectives: ['2.2', '2.3', '4.1', '5.3'], place: 'noc', bg: 'noc',
    brief: [
      { who: 'kwame', expr: 'panic', text: 'Northgate\'s tool is pushing an update to every endpoint. It is signed!' },
      { who: 'efua', expr: 'stern', text: 'Signed by whom? Stop it first. Ask questions while it is stopped.' },
    ],
    stages: [
      {
        kind: 'graph', mode: 'contain', app: 'sentry', prompt: 'The update spreads from the MSP agent server. Isolate to protect payments.', concept: 'containment', speed: 2000,
        start: 'msp',
        nodes: [
          { id: 'msp', label: 'MSP agent server', icon: 'server', x: 8, y: 50 },
          { id: 'fin', label: 'Finance PCs', icon: 'laptop', x: 30, y: 20 },
          { id: 'ops', label: 'Ops PCs', icon: 'laptop', x: 30, y: 80 },
          { id: 'ad', label: 'Directory server', icon: 'user', x: 54, y: 50 },
          { id: 'pay', label: 'Payments switch', icon: 'cedi', x: 80, y: 25, critical: true },
          { id: 'db', label: 'Card database', icon: 'database', x: 86, y: 75, critical: true },
        ],
        edges: [['msp', 'fin'], ['msp', 'ops'], ['msp', 'ad'], ['fin', 'ad'], ['ops', 'ad'], ['ad', 'pay'], ['ad', 'db']],
      },
      {
        kind: 'quiz', app: 'sentry', prompt: 'Verify.',
        questions: [
          { text: 'The update is validly signed with Northgate\'s certificate. What does that prove?', options: ['It came from Northgate\'s signing key, not that it is safe', 'It is safe', 'It is from Microsoft', 'Nothing at all'], answer: 0, concept: 'code-signing', why: 'A stolen or abused key signs malware too.' },
          { text: 'An attack delivered through a trusted vendor\'s software is a:', options: ['Supply chain attack', 'Watering hole', 'Evil twin', 'Brute force'], answer: 0, concept: 'supply-chain', why: 'The vendor is the way in.' },
          { text: 'First thing to do about Northgate\'s access?', options: ['Revoke the MSP\'s access until verified', 'Send them a questionnaire', 'Renew the contract', 'Nothing'], answer: 0, concept: 'msp-risk', why: 'Cut the trusted channel being abused.' },
          { text: 'Comparing the update\'s hash with the vendor\'s published value checks:', options: ['Integrity', 'Availability', 'Non-repudiation only', 'Confidentiality'], answer: 0, concept: 'hashing', why: 'Hash comparison detects tampering.' },
        ],
      },
    ],
    win: [{ who: 'kwame', expr: 'relief', text: 'Payments untouched. Northgate\'s tool is offline.' }],
    debrief: [
      { concept: 'supply-chain', icon: 'network', line: 'Trust the vendor, inherit the vendor\'s breach.', lens: 'Software providers and MSPs are attack vectors.' },
      { concept: 'malicious-update', icon: 'bug', line: 'Even signed updates can be hostile.', lens: 'Verify hashes, monitor behaviour, stage rollouts.' },
      { concept: 'vendor-monitoring', icon: 'search', line: 'Watch vendors continuously, not once at signing.', lens: 'Third-party risk management.' },
    ],
  },
  {
    id: '9.4', shift: 9, title: 'Insider', type: 'IAM', pace: 'frantic', view: ['D'], objectives: ['4.5', '4.6', '5.6'], place: 'noc', bg: 'noc',
    brief: [
      { who: 'efua', text: 'UBA flagged Fiifi Quaye\'s account. Everything he touched tonight.' },
      { who: 'fiifi', expr: 'smug', text: 'I am just doing routine maintenance.' },
    ],
    stages: [
      {
        kind: 'siem', scenario: 'insider', app: 'lantern', prompt: 'Follow f.quaye\'s activity.',
        questions: [
          { text: 'He usually works 9 to 5 on two servers. Tonight: 3 a.m., forty servers, large uploads. Which tool flagged it?', options: ['UBA (user behaviour analytics)', 'NAC', 'WAF', 'SCAP'], answer: 0, concept: 'uba', why: 'UBA baselines normal behaviour.' },
          { text: 'Large uploads to an unknown file-sharing site. Which control blocks it?', options: ['DLP with web filtering', 'Full-disk encryption', 'A UPS', 'Code signing'], answer: 0, concept: 'dlp', why: 'DLP inspects content leaving; web filters block destinations.' },
          { text: 'Which behaviour is the strongest insider indicator here?', options: ['Out-of-hours access to systems outside his role', 'Logging in at 9 a.m.', 'Using his own laptop', 'Changing his password'], answer: 0, concept: 'anomalous-behavior', why: 'Unusual time and scope.' },
        ],
        action: { label: 'Block uploads at the proxy', concept: 'web-filter' },
      },
      {
        kind: 'choice', bg: 'noc', prompt: 'Fiifi is still logged in.', cast: ['efua', 'fiifi'],
        decisions: [
          {
            lead: [{ who: 'efua', expr: 'stern', text: 'How do we remove him?' }],
            options: [
              { label: 'Disable all his accounts and keys at once, then legal hold his data', icon: 'block', score: 1, concept: 'provisioning', effect: 'Access gone, evidence kept', reply: [{ who: 'fiifi', expr: 'stern', text: '…Session expired? Ah.' }] },
              { label: 'Delete his account and mailbox', icon: 'trash', score: 0, concept: 'legal-hold', effect: 'Evidence destroyed', reply: [{ who: 'efua', expr: 'stern', text: 'That mailbox was evidence.' }] },
              { label: 'Ask him politely to log off', icon: 'user', score: 0, concept: 'insider-threat', effect: 'He uploads one more archive', reply: [{ who: 'fiifi', expr: 'smug', text: 'Of course. In a minute.' }] },
            ],
          },
          {
            lead: [{ who: 'efua', text: 'How do we stop the next contractor holding admin rights all the time?' }],
            options: [
              { label: 'PAM with just-in-time admin, approved per task', icon: 'clock', score: 1, concept: 'jit', effect: 'No standing admin rights', reply: [{ who: 'efua', text: 'Rights for an hour, logged, then gone.' }] },
              { label: 'Make contractors sign another form', icon: 'file', score: 0.5, concept: 'pam', effect: 'Paper, not control', reply: [{ who: 'efua', text: 'Useful, but it would not have stopped tonight.' }] },
            ],
          },
        ],
      },
    ],
    win: [{ who: 'efua', text: 'Every account, token and key revoked in one minute. Evidence preserved.' }],
    debrief: [
      { concept: 'uba', icon: 'user', line: 'Know normal; flag what breaks it.', lens: 'UBA spots insiders and compromised accounts.' },
      { concept: 'provisioning', icon: 'keyring', line: 'Offboarding removes everything, at once.', lens: 'De-provision all accounts, tokens and keys.' },
      { concept: 'jit', icon: 'clock', line: 'No standing privilege.', lens: 'PAM with just-in-time access.' },
    ],
  },
  {
    id: '9.5', shift: 9, title: 'Blue Shift', type: 'BOSS', pace: 'frantic', view: ['D', 'M'], objectives: ['4.8', '2.4', '4.5', '5.4'], place: 'noc', bg: 'noc', boss: true,
    meter: { label: 'SikaRail standing', unit: 'pct', start: 100, perSec: 0.2, icon: 'shield' },
    brief: [
      { who: 'harmattan', text: 'Fiifi was a key. Not the only one. Good night, SikaRail.' },
      { who: 'kwame', expr: 'panic', text: 'Stuffing on the portal, a flood at the edge, and something on the directory server.' },
      { who: 'efua', expr: 'stern', text: 'All of it, in order. You know how.' },
    ],
    stages: [
      {
        kind: 'sort', app: 'lantern', prompt: 'Triage the alerts. What first?',
        bins: [
          { id: 'now', label: 'Act now', icon: 'bolt', tone: 'coral' },
          { id: 'next', label: 'Next', icon: 'clock', tone: 'amber' },
          { id: 'watch', label: 'Monitor', icon: 'eye', tone: 'cyan' },
        ],
        items: [
          { id: 'a', text: 'New domain admin created on the directory server', bin: 'now', concept: 'privilege-escalation', why: 'Highest impact: domain control.' },
          { id: 'b', text: 'Credential stuffing on the portal, MFA holding', bin: 'next', concept: 'credential-stuffing', why: 'Controls are working; watch closely.' },
          { id: 'c', text: 'DDoS absorbed by upstream scrubbing', bin: 'watch', concept: 'ddos', why: 'Already mitigated; likely a distraction.' },
          { id: 'd', text: 'Beacon from a second workstation', bin: 'now', concept: 'beaconing', why: 'Active foothold.' },
        ],
      },
      {
        kind: 'siem', scenario: 'cleared', app: 'lantern', prompt: 'Directory server: find the account and the cleared log.',
        questions: [
          { text: 'An attacker made a new admin and then cleared the log. Your move?', options: ['Disable the account and reset privileged credentials', 'Restart the server', 'Wait for more evidence', 'Email the attacker'], answer: 0, concept: 'containment', why: 'Remove access, then investigate from central logs.' },
          { text: 'Central logs still show the activity because:', options: ['Logs were forwarded to the SIEM before the clear', 'The attacker forgot', 'Logs cannot be cleared', 'Backups run hourly'], answer: 0, concept: 'log-aggregation', why: 'Off-box logging survives local tampering.' },
        ],
        action: { label: 'Disable the rogue admin and isolate the beacon host', concept: 'containment' },
      },
      {
        kind: 'choice', bg: 'noc', prompt: 'Dawn. Nii and the regulator want answers.', cast: ['nii', 'efua'],
        decisions: [
          {
            lead: [{ who: 'nii', expr: 'worried', text: 'Customer data may have reached Fiifi\'s upload site. Do we tell anyone?' }],
            options: [
              { label: 'Notify the regulator and affected customers within the deadline', icon: 'post', score: 1, concept: 'compliance-reporting', effect: 'Trust kept', reply: [{ who: 'nii', text: 'Then we say it plainly, today.' }] },
              { label: 'Wait until we are certain, maybe weeks', icon: 'clock', score: 0, concept: 'non-compliance', effect: 'Deadline missed; fines', reply: [{ who: 'efua', expr: 'stern', text: 'The law gives us a deadline, not a choice.' }] },
            ],
          },
          {
            lead: [{ who: 'efua', text: 'Last call. What makes sure this never repeats?' }],
            options: [
              { label: 'Root cause analysis and lessons learned, then fund the fixes', icon: 'search', score: 1, concept: 'lessons-learned', effect: 'The plan improves', reply: [{ who: 'efua', expr: 'happy', text: 'Then the night was worth it.' }] },
              { label: 'Fire Northgate and move on', icon: 'close', score: 0.5, concept: 'root-cause', effect: 'Symptom treated', reply: [{ who: 'efua', text: 'Necessary, not sufficient. Why could one contractor do so much?' }] },
            ],
          },
        ],
      },
    ],
    win: [
      { who: 'efua', expr: 'happy', text: 'Sun\'s up. Systems up. Harmattan out.' },
      { who: 'efua', text: 'You walked in as a new analyst. You are leaving as one of us.' },
    ],
    lose: [{ who: 'efua', expr: 'worried', text: 'Not this time. Breathe, then go again.' }],
    debrief: [
      { concept: 'ir-process', icon: 'flow', line: 'Triage, contain, eradicate, recover, report, learn.', lens: 'Prioritise by impact, not noise.' },
      { concept: 'compliance-reporting', icon: 'post', line: 'Notification is an obligation with a clock.', lens: 'Regulators and data subjects.' },
      { concept: 'lessons-learned', icon: 'file', line: 'The last phase is the one that makes you stronger.', lens: 'Feed findings back into preparation.' },
    ],
  },
]
export default m
