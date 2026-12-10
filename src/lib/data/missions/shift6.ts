/**
 * Shift 6: Red Shift. An authorised, scoped penetration test with Baobab Red. Everything here is
 * conceptual and exam-level: techniques are named and their trade-offs shown, never performed.
 */
import type { Mission } from '$lib/mission/types'

const m: Mission[] = [
  {
    id: '6.1', shift: 6, title: 'The Paperwork', type: 'PEN', pace: 'calm', view: ['A', 'M'], objectives: ['5.5', '5.3'], place: 'meeting', bg: 'meeting',
    brief: [
      { who: 'ines', text: 'Two weeks against the new agent branches. Nothing happens until the paper is signed.' },
      { who: 'efua', text: 'Skip a step and legal halts the job.' },
    ],
    stages: [
      {
        kind: 'sort', app: 'ledger', prompt: 'In scope or out?',
        bins: [
          { id: 'in', label: 'In scope', icon: 'target', tone: 'coral' },
          { id: 'out', label: 'Out of scope', icon: 'block', tone: 'mist' },
        ],
        items: [
          { id: 'a', text: 'Branch network 10.40.0.0/16', bin: 'in', concept: 'rules-of-engagement', why: 'Named in the scope.' },
          { id: 'b', text: 'Agent phones (test devices)', bin: 'in', concept: 'rules-of-engagement', why: 'Test devices listed.' },
          { id: 'c', text: 'The live card switch', bin: 'out', concept: 'rules-of-engagement', why: 'Production payments excluded.' },
          { id: 'd', text: 'Customers\' personal phones', bin: 'out', concept: 'rules-of-engagement', why: 'Never in scope.' },
          { id: 'e', text: 'Branch 12 building (physical, after hours)', bin: 'in', concept: 'physical-pentest', why: 'Physical test agreed for one branch.' },
          { id: 'f', text: 'The MSP\'s own servers', bin: 'out', concept: 'msp-risk', why: 'Third party: needs their own permission.' },
        ],
      },
      {
        kind: 'slots', app: 'ledger', prompt: 'Assemble the engagement pack.',
        slots: [
          { id: 'roe', label: 'Targets, hours, stop conditions', accept: ['roe'], concept: 'rules-of-engagement', why: 'The rules of engagement.' },
          { id: 'sow', label: 'Deliverables and dates', accept: ['sow'], concept: 'sow', why: 'Statement of work.' },
          { id: 'nda', label: 'Keep findings secret', accept: ['nda'], concept: 'nda', why: 'Non-disclosure agreement.' },
          { id: 'env', label: 'What testers are told', accept: ['part'], concept: 'partially-known', why: 'Network ranges given, no credentials: partially known.' },
        ],
        tiles: [
          { id: 'roe', text: 'Rules of engagement' }, { id: 'sow', text: 'Statement of work' }, { id: 'nda', text: 'NDA' }, { id: 'part', text: 'Partially known environment' },
          { id: 'sla', text: 'SLA' }, { id: 'mou', text: 'MOU' }, { id: 'unk', text: 'Unknown environment' },
        ],
      },
      {
        kind: 'quiz', app: 'ledger', prompt: 'Environment types.',
        questions: [
          { text: 'Testers get full network diagrams, source code and accounts. Which type?', options: ['Known environment', 'Unknown environment', 'Partially known', 'Bug bounty'], answer: 0, concept: 'known-env', why: 'Formerly white box.' },
          { text: 'Testers start with only the company name. Which type?', options: ['Unknown environment', 'Known environment', 'Partially known', 'Tabletop'], answer: 0, concept: 'unknown-env', why: 'Formerly black box.' },
        ],
      },
    ],
    win: [{ who: 'ines', expr: 'amused', text: 'Signed in triplicate. Now the fun part.' }],
    debrief: [
      { concept: 'rules-of-engagement', icon: 'file', line: 'What, when, how far, and when to stop.', lens: 'No RoE, no test.' },
      { concept: 'partially-known', icon: 'eye', line: 'Known, partially known, unknown: how much testers are told.', lens: 'Old names: white, grey, black box.' },
      { concept: 'sow', icon: 'file', line: 'SOW: the deliverables. NDA: the silence. MSA: the umbrella terms.', lens: 'Agreement types are exam favourites.' },
    ],
  },
  {
    id: '6.2', shift: 6, title: 'Footprints', type: 'PEN', pace: 'calm', view: ['A'], objectives: ['5.5', '4.3'], place: 'lab', bg: 'board',
    brief: [{ who: 'ines', text: 'Recon with a stealth meter. Quiet first. Loud only when it pays.' }],
    stages: [
      {
        kind: 'graph', mode: 'route', app: 'scene', prompt: 'Reach the branch network map without tripping the meter.', concept: 'passive-recon',
        start: 'start', goal: 'map',
        nodes: [
          { id: 'start', label: 'Desk', icon: 'laptop', x: 10, y: 50 },
          { id: 'osint', label: 'Public sources', icon: 'search', x: 32, y: 25 },
          { id: 'feeds', label: 'Threat feeds', icon: 'lantern', x: 32, y: 75 },
          { id: 'dns', label: 'Branch hostnames', icon: 'globe', x: 58, y: 30 },
          { id: 'hosts', label: 'Live hosts', icon: 'network', x: 58, y: 72 },
          { id: 'map', label: 'Network map', icon: 'map', x: 86, y: 50 },
        ],
        edges: [['start', 'osint'], ['start', 'feeds'], ['osint', 'dns'], ['feeds', 'hosts'], ['dns', 'map'], ['hosts', 'map'], ['osint', 'hosts']],
        moves: {
          osint: [{ label: 'Read job posts and staff profiles', noise: 0.02, concept: 'passive-recon' }, { label: 'Call branches pretending to be IT', noise: 0.4, concept: 'active-recon' }],
          feeds: [{ label: 'Check public threat feeds for our ranges', noise: 0.02, concept: 'threat-feed' }],
          dns: [{ label: 'Search certificate logs', noise: 0.03, concept: 'passive-recon' }, { label: 'Ask their DNS for every record', noise: 0.3, concept: 'active-recon' }],
          hosts: [{ label: 'Fast scan of the whole range', noise: 0.6, concept: 'active-recon' }, { label: 'Slow scan of a few ports', noise: 0.25, concept: 'active-recon' }],
          map: [{ label: 'Combine the notes', noise: 0, concept: 'osint' }, { label: 'Scan every port on every host', noise: 0.7, concept: 'active-recon' }],
        },
      },
    ],
    win: [{ who: 'ines', text: 'Map built, meter green. Patience is a technique.' }],
    debrief: [
      { concept: 'passive-recon', icon: 'eye', line: 'Passive leaves no footprints on their systems.', lens: 'OSINT, certificate logs, threat feeds.' },
      { concept: 'active-recon', icon: 'target', line: 'Scans and calls touch the target: detectable.', lens: 'Active steps must be in the RoE.' },
      { concept: 'threat-feed', icon: 'lantern', line: 'Shared intelligence about known bad activity.', lens: 'OSINT, ISACs, vendor and dark web feeds.' },
    ],
  },
  {
    id: '6.3', shift: 6, title: 'Knock Knock', type: 'PEN', pace: 'build', view: ['A'], objectives: ['2.2', '2.3'], place: 'branch', bg: 'branch',
    brief: [{ who: 'ines', expr: 'amused', text: 'The scan came back. Read me the weak spots.' }],
    stages: [
      {
        kind: 'spot', mode: 'doc', app: 'sonar', prompt: 'Flag the findings worth reporting.',
        doc: {
          title: 'Branch 12 scan', meta: 'host · service · notes',
          lines: [
            '10.40.12.5 · camera web panel · [[login accepts the factory password|cam]]',
            '10.40.12.9 · till PC · [[OS vendor support ended 2020|eol]]',
            '10.40.12.9 · till PC · [[file sharing port open to the whole branch|smb]]',
            '10.40.12.20 · router · [[firmware from 2017, known flaws|fw]]',
            '10.40.12.30 · printer · [[TLS 1.3 web panel, password changed|ok1]]',
            '10.40.12.2 · switch · [[SSH only, current firmware|ok2]]',
          ],
        },
        targets: [
          { id: 'cam', label: 'Default credentials', bad: true, concept: 'default-creds', why: 'Factory passwords are public.' },
          { id: 'eol', label: 'Unsupported OS', bad: true, concept: 'eol', why: 'No more security patches.' },
          { id: 'smb', label: 'Unneeded open port', bad: true, concept: 'open-ports', why: 'An exposed service is attack surface.' },
          { id: 'fw', label: 'Old firmware', bad: true, concept: 'firmware-vuln', why: 'Firmware needs patching too.' },
          { id: 'ok1', label: 'Hardened printer', bad: false, concept: 'hardening', why: 'Done right.' },
          { id: 'ok2', label: 'Hardened switch', bad: false, concept: 'hardening', why: 'Done right.' },
        ],
      },
      {
        kind: 'quiz', app: 'sonar', prompt: 'Why it matters.',
        questions: [
          { text: 'The till runs an OS with no vendor updates. Best fix if it cannot be replaced yet?', options: ['Isolate it and restrict what it can reach', 'Ignore it', 'Give it a static IP', 'Rename it'], answer: 0, concept: 'legacy', why: 'Compensate for legacy systems by isolating them.' },
          { text: 'IoT cameras most often fall to:', options: ['Default credentials and old firmware', 'Quantum attacks', 'Birthday attacks', 'Key escrow'], answer: 0, concept: 'iot', why: 'Cheap devices ship weak.' },
        ],
      },
    ],
    win: [{ who: 'ines', text: 'Four findings, all fixable. That is a good report.' }],
    debrief: [
      { concept: 'default-creds', icon: 'keyring', line: 'Factory passwords are on the internet.', lens: 'Change defaults at deployment.' },
      { concept: 'eol', icon: 'warn', line: 'End-of-life means no more fixes, ever.', lens: 'Replace or isolate legacy systems.' },
      { concept: 'firmware-vuln', icon: 'bug', line: 'Routers and cameras need updates too.', lens: 'Firmware vulnerabilities on embedded devices.' },
    ],
  },
  {
    id: '6.4', shift: 6, title: 'Foothold', type: 'PEN', pace: 'frantic', view: ['A'], objectives: ['2.4', '5.5'], place: 'branch', bg: 'branch',
    brief: [{ who: 'ines', text: 'Three ways in, all in scope. Choose, and own the risk of being seen.' }],
    stages: [
      {
        kind: 'choice', bg: 'branch', prompt: 'Pick the entry path.', cast: ['ines', 'yaw'],
        decisions: [
          {
            lead: [{ who: 'ines', text: 'Phish a branch agent, use the camera\'s default login, or clone a staff badge after hours?' }],
            options: [
              { label: 'Camera default login, then report it', icon: 'camera', score: 1, concept: 'default-creds', effect: 'Quiet. Low detection risk', reply: [{ who: 'ines', expr: 'smug', text: 'Logged in with the factory password. Noted, screenshotted, reported.' }] },
              { label: 'Clone a staff badge (RFID) for the physical test', icon: 'badge', score: 0.5, concept: 'rfid-cloning', effect: 'Works, but Yaw\'s guard spots you', reply: [{ who: 'yaw', expr: 'stern', text: 'My guard stopped her at the back door. Good, that is his job.' }] },
              { label: 'Phish an agent who is not in the scope list', icon: 'post', score: 0, concept: 'rules-of-engagement', effect: 'Engagement halted by legal', reply: [{ who: 'ines', expr: 'stern', text: 'Not in scope. We stop, we apologise, we report it.' }] },
            ],
          },
        ],
      },
      {
        kind: 'quiz', app: 'scene', prompt: 'Physical layer.',
        questions: [
          { text: 'Copying a proximity badge\'s signal to make a duplicate is:', options: ['RFID cloning', 'Tailgating', 'Shoulder surfing', 'Bluejacking'], answer: 0, concept: 'rfid-cloning', why: 'Cloned badges defeat simple readers.' },
          { text: 'Which control most reduces the damage of a cloned badge?', options: ['Badge plus PIN at sensitive doors', 'Bigger badges', 'Brighter lights', 'Longer lanyards'], answer: 0, concept: 'mfa', why: 'A second factor at the door.' },
        ],
      },
    ],
    win: [{ who: 'ines', text: 'Foothold, by the book. Now: up and across.' }],
    debrief: [
      { concept: 'physical-pentest', icon: 'door', line: 'Testing doors and guards is part of security testing.', lens: 'Physical penetration tests need explicit scope.' },
      { concept: 'rfid-cloning', icon: 'badge', line: 'Simple badges can be copied from a short distance.', lens: 'Use badge plus PIN for sensitive areas.' },
    ],
  },
  {
    id: '6.5', shift: 6, title: 'Up and Across', type: 'PEN', pace: 'frantic', view: ['A'], objectives: ['2.4', '2.3'], place: 'lab', bg: 'lab',
    brief: [
      { who: 'ines', text: 'From the camera to the branch server. Quiet steps keep the blue team asleep.' },
      { who: 'kwame', text: 'I am the blue team. I am not asleep.' },
    ],
    stages: [
      {
        kind: 'graph', mode: 'route', app: 'scene', prompt: 'Reach the branch server. Every loud step fills Kwame\'s meter.', concept: 'lateral-movement',
        hint: 'Prefer techniques that reuse what you already have over noisy ones.',
        start: 'cam', goal: 'srv',
        nodes: [
          { id: 'cam', label: 'Camera', icon: 'camera', x: 10, y: 50 },
          { id: 'till', label: 'Till PC', icon: 'laptop', x: 34, y: 28 },
          { id: 'lap', label: 'Manager laptop', icon: 'laptop', x: 34, y: 74 },
          { id: 'vm', label: 'VM host', icon: 'server', x: 62, y: 28 },
          { id: 'jmp', label: 'Admin share', icon: 'network', x: 62, y: 74 },
          { id: 'srv', label: 'Branch server', icon: 'database', x: 88, y: 50, critical: true },
        ],
        edges: [['cam', 'till'], ['cam', 'lap'], ['till', 'vm'], ['lap', 'jmp'], ['vm', 'srv'], ['jmp', 'srv'], ['till', 'lap']],
        moves: {
          till: [{ label: 'Exploit the unsupported OS (concept)', noise: 0.3, concept: 'os-vuln' }, { label: 'Guess passwords repeatedly', noise: 0.6, concept: 'brute-force' }],
          lap: [{ label: 'Reuse a captured login token', noise: 0.15, concept: 'credential-replay' }],
          vm: [{ label: 'Break out of a guest VM to the host (concept)', noise: 0.45, concept: 'vm-escape' }],
          jmp: [{ label: 'Escalate to local admin through a misconfigured service', noise: 0.2, concept: 'privilege-escalation' }],
          srv: [{ label: 'Use the admin rights you now hold', noise: 0.1, concept: 'lateral-movement' }, { label: 'Read data left behind in reused memory (concept)', noise: 0.3, concept: 'resource-reuse' }],
        },
      },
      {
        kind: 'quiz', app: 'scene', prompt: 'Name the moves.',
        questions: [
          { text: 'Going from a standard user to administrator on the same machine is:', options: ['Privilege escalation', 'Lateral movement', 'Pivoting', 'Persistence'], answer: 0, concept: 'privilege-escalation', why: 'Up, not across.' },
          { text: 'Moving from the laptop to the server with stolen credentials is:', options: ['Lateral movement', 'Privilege escalation', 'Reconnaissance', 'Cleanup'], answer: 0, concept: 'lateral-movement', why: 'Across the network.' },
          { text: 'Using one compromised host as a stepping stone into another network segment is:', options: ['Pivoting', 'Persistence', 'Exfiltration', 'Spraying'], answer: 0, concept: 'pivoting', why: 'The host becomes a relay.' },
          { text: 'Planting a way back in that survives a reboot is:', options: ['Persistence', 'Cleanup', 'Pivoting', 'Recon'], answer: 0, concept: 'persistence', why: 'Pen testers document and then remove it.' },
        ],
      },
    ],
    win: [{ who: 'kwame', expr: 'worried', text: 'She was on the server for an hour before I noticed. Write that down.' }],
    debrief: [
      { concept: 'privilege-escalation', icon: 'unlock', line: 'Up: more rights on the same host.', lens: 'Least privilege limits it.' },
      { concept: 'lateral-movement', icon: 'route', line: 'Across: host to host.', lens: 'Segmentation and monitoring limit it.' },
      { concept: 'credential-replay', icon: 'keyring', line: 'Captured tokens reused to log in again.', lens: 'Short-lived tokens and MFA blunt replay.' },
    ],
  },
  {
    id: '6.6', shift: 6, title: 'Leave No Trace', type: 'PEN', pace: 'calm', view: ['A', 'M'], objectives: ['5.5', '4.3'], place: 'office', bg: 'office',
    brief: [{ who: 'ines', text: 'We clean up exactly what we touched. Then the report.' }],
    stages: [
      {
        kind: 'order', app: 'ledger', prompt: 'Close out the engagement.', concept: 'cleanup',
        steps: [
          { id: '1', text: 'Remove test accounts and persistence', icon: 'trash' },
          { id: '2', text: 'Restore any changed settings', icon: 'reset' },
          { id: '3', text: 'Confirm with the client contact', icon: 'phone' },
          { id: '4', text: 'Write the report', icon: 'file' },
          { id: '5', text: 'Debrief and retest after fixes', icon: 'sonar' },
        ],
        why: 'The RoE requires leaving systems as you found them.',
      },
      {
        kind: 'slots', app: 'ledger', prompt: 'Assemble one finding for the report.',
        slots: [
          { id: 'title', label: 'Finding', accept: ['t'], concept: 'vuln-reporting', why: 'Clear and specific.' },
          { id: 'sev', label: 'Severity', accept: ['s'], concept: 'cvss', why: 'Scored consistently.' },
          { id: 'ev', label: 'Evidence', accept: ['e'], concept: 'vuln-reporting', why: 'Reproducible proof.' },
          { id: 'fix', label: 'Remediation', accept: ['f'], concept: 'vuln-reporting', why: 'Actionable fix.' },
          { id: 'exec', label: 'Executive summary', accept: ['x'], concept: 'vuln-reporting', why: 'Business impact, no jargon.' },
        ],
        tiles: [
          { id: 't', text: 'Branch cameras accept factory passwords' }, { id: 's', text: 'High (CVSS 8.8)' }, { id: 'e', text: 'Screenshot, timestamp, host list' },
          { id: 'f', text: 'Change passwords; isolate cameras' }, { id: 'x', text: 'Attackers could watch and reach tills' }, { id: 'l', text: 'lol cameras' }, { id: 'n', text: 'See attached 400-page scan' },
        ],
      },
    ],
    win: [{ who: 'ines', expr: 'happy', text: 'No red pen. That is rare.' }],
    debrief: [
      { concept: 'cleanup', icon: 'trash', line: 'Remove everything you added. Prove it.', lens: 'Cleanup is part of the RoE.' },
      { concept: 'vuln-reporting', icon: 'file', line: 'Finding, severity, evidence, fix, and a summary a CEO reads.', lens: 'Reports drive remediation.' },
    ],
  },
  {
    id: '6.7', shift: 6, title: 'Purple Hour', type: 'SIEM', pace: 'calm', view: ['D'], objectives: ['4.4', '4.8', '5.5'], place: 'noc', bg: 'noc',
    brief: [
      { who: 'efua', text: 'Back to blue. Replay your own attack in Lantern.' },
      { who: 'ines', text: 'Find me. Then write the rules that would have.' },
    ],
    stages: [
      {
        kind: 'siem', scenario: 'purple', app: 'lantern', prompt: 'Find each step of the test in the logs.',
        questions: [
          { text: 'Several steps produced logs but no alert fired. What do you do?', options: ['Tune or write detections for them', 'Delete the logs', 'Lower all thresholds to zero', 'Nothing'], answer: 0, concept: 'alert-tuning', why: 'Turn missed steps into detections.' },
          { text: 'Red and blue working together in real time is called:', options: ['Purple teaming (integrated)', 'Bug bounty', 'Tabletop', 'Shadow IT'], answer: 0, concept: 'offensive-defensive', why: 'Offensive and defensive, integrated.' },
          { text: 'Looking for attacker activity that triggered nothing, on purpose, is:', options: ['Threat hunting', 'Vulnerability scanning', 'Patching', 'Auditing'], answer: 0, concept: 'threat-hunting', why: 'Hunting assumes something got past the alerts.' },
        ],
      },
    ],
    win: [{ who: 'ines', expr: 'amused', text: 'Two new detections. Next time I get caught at step two.' }],
    debrief: [
      { concept: 'alert-tuning', icon: 'lantern', line: 'Too noisy, people ignore it. Too quiet, attackers walk past.', lens: 'Tune to cut false positives without blind spots.' },
      { concept: 'offensive-defensive', icon: 'flow', line: 'Red attacks, blue defends, purple learns from both.', lens: 'Integrated testing.' },
    ],
  },
  {
    id: '6.8', shift: 6, title: 'Live Fire', type: 'BOSS', pace: 'frantic', view: ['A', 'D'], objectives: ['5.5', '1.2'], place: 'lab', bg: 'lab', boss: true,
    meter: { label: 'Lab not breached', unit: 'pct', start: 100, perSec: 0.22, icon: 'target' },
    brief: [
      { who: 'ines', expr: 'smug', text: 'Final exercise. I attack your lab. You get traps.' },
      { who: 'efua', text: 'Make her trip something.' },
    ],
    stages: [
      {
        kind: 'sort', app: 'sentry', prompt: 'Plant your deception. Match each trap to what it is.',
        bins: [
          { id: 'pot', label: 'Honeypot', icon: 'server', tone: 'amber' },
          { id: 'net', label: 'Honeynet', icon: 'network', tone: 'cyan' },
          { id: 'tok', label: 'Honeytoken', icon: 'keyring', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'A fake "backup-server" that alerts when touched', bin: 'pot', concept: 'honeypot', why: 'One decoy system.' },
          { id: 'b', text: 'A whole fake branch subnet of decoys', bin: 'net', concept: 'honeynet', why: 'A network of honeypots.' },
          { id: 'c', text: 'A fake admin password in a config file', bin: 'tok', concept: 'honeytoken', why: 'Planted data that alerts on use.' },
          { id: 'd', text: 'A fake customer record that alerts if exported', bin: 'tok', concept: 'honeytoken', why: 'Planted data.' },
        ],
      },
      {
        kind: 'graph', mode: 'contain', app: 'sentry', prompt: 'She is in. Isolate the path before she reaches the lab vault.', concept: 'containment', speed: 2400,
        start: 'pot1',
        nodes: [
          { id: 'pot1', label: 'Honeypot (tripped!)', icon: 'warn', x: 10, y: 50 },
          { id: 'ws1', label: 'Lab PC 1', icon: 'laptop', x: 32, y: 25 },
          { id: 'ws2', label: 'Lab PC 2', icon: 'laptop', x: 32, y: 75 },
          { id: 'hv', label: 'Hypervisor', icon: 'server', x: 58, y: 50 },
          { id: 'bk', label: 'Backup NAS', icon: 'database', x: 84, y: 25, critical: true },
          { id: 'vault', label: 'Lab vault', icon: 'lock', x: 84, y: 75, critical: true },
        ],
        edges: [['pot1', 'ws1'], ['pot1', 'ws2'], ['ws1', 'hv'], ['ws2', 'hv'], ['hv', 'bk'], ['hv', 'vault']],
      },
    ],
    win: [{ who: 'ines', expr: 'amused', text: 'Your honeytoken got me. I will deny it in the pub.' }],
    lose: [{ who: 'ines', expr: 'smug', text: 'I reached the vault. Rematch?' }],
    debrief: [
      { concept: 'honeypot', icon: 'server', line: 'A decoy nobody should touch; any touch is an alert.', lens: 'Honeypot, honeynet, honeyfile, honeytoken.' },
      { concept: 'honeytoken', icon: 'keyring', line: 'Fake data that shouts when used.', lens: 'Great for catching insiders and intruders.' },
      { concept: 'containment', icon: 'block', line: 'Cut the path, not every cable.', lens: 'Contain fast, preserve evidence.' },
    ],
  },
]
export default m
