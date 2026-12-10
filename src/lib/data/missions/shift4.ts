/** Shift 4: Patch Season. Find, rank and fix; a zero-day with no patch. */
import type { Mission } from '$lib/mission/types'

const m: Mission[] = [
  {
    id: '4.1', shift: 4, title: 'Scan Day', type: 'VULN', pace: 'calm', view: ['D'], objectives: ['4.3', '4.4'], place: 'desk', bg: 'desk',
    brief: [
      { who: 'kwame', text: 'Sonar finished two scans of the branch servers. They disagree.' },
      { who: 'efua', text: 'One logged in, one did not. Work out which findings are real.' },
    ],
    stages: [
      {
        kind: 'sort', app: 'sonar', prompt: 'Judge each finding against the evidence.',
        bins: [
          { id: 'tp', label: 'Real finding', icon: 'check', tone: 'coral' },
          { id: 'fp', label: 'False positive', icon: 'close', tone: 'mist' },
        ],
        items: [
          { id: 'a', text: 'Old TLS 1.0 enabled · banner confirms', bin: 'tp', concept: 'vuln-scan', why: 'Evidence matches the finding.' },
          { id: 'b', text: 'IIS flaw reported · server runs nginx', bin: 'fp', concept: 'false-positive', why: 'Wrong product: false positive.' },
          { id: 'c', text: 'Missing patch KB-2291 · credentialed scan sees it absent', bin: 'tp', concept: 'credentialed-scan', why: 'The credentialed scan checked inside.' },
          { id: 'd', text: 'Patch missing · uncredentialed guess, admin shows it installed', bin: 'fp', concept: 'false-positive', why: 'Version guess from outside was wrong.' },
          { id: 'e', text: 'Default SNMP community "public" · confirmed', bin: 'tp', concept: 'vuln-scan', why: 'Verified weak setting.' },
          { id: 'f', text: 'Port 8080 open · service is the approved app proxy', bin: 'fp', concept: 'false-positive', why: 'Open by design and approved.' },
        ],
      },
      {
        kind: 'quiz', app: 'sonar', prompt: 'Scanner calls.',
        questions: [
          { text: 'Why did the credentialed scan find more missing patches?', options: ['It logs in and reads installed software', 'It scans faster', 'It ignores the firewall', 'It uses more threads'], answer: 0, concept: 'credentialed-scan', why: 'Credentials let the scanner see inside the host.' },
          { text: 'A real flaw the scanner did not report is a:', options: ['False negative', 'False positive', 'True positive', 'Exception'], answer: 0, concept: 'false-negative', why: 'Missed real issues are false negatives, the dangerous kind.' },
        ],
      },
    ],
    win: [{ who: 'kwame', text: 'Two fake findings closed with evidence. The list is honest now.' }],
    debrief: [
      { concept: 'credentialed-scan', icon: 'sonar', line: 'Logging in shows what is really installed.', lens: 'Credentialed scans: fewer false positives, more findings.' },
      { concept: 'false-positive', icon: 'close', line: 'Check the evidence before you chase a finding.', lens: 'False positive: reported, not real.', confused: 'False negative: real, not reported.' },
    ],
  },
  {
    id: '4.2', shift: 4, title: 'Triage Board', type: 'VULN', pace: 'calm', view: ['D', 'M'], objectives: ['4.3', '5.2'], place: 'meeting', bg: 'meeting',
    brief: [{ who: 'efua', text: 'Forty findings, one team. Score them, then rank them.' }],
    stages: [
      {
        kind: 'calc', formula: 'cvss', app: 'sonar', prompt: 'Set the dials for the payments library flaw.',
        sliders: [
          { id: 'av', label: 'Attack vector (network = 1, physical = 0.2)', min: 0.2, max: 1, step: 0.2, value: 0.4, fmt: 'num' },
          { id: 'pr', label: 'Privileges needed (none = 1)', min: 0.3, max: 1, step: 0.35, value: 0.3, fmt: 'num' },
          { id: 'ui', label: 'User interaction (none = 1)', min: 0.6, max: 1, step: 0.4, value: 0.6, fmt: 'num' },
          { id: 'imp', label: 'Impact on C, I and A', min: 0, max: 1, step: 0.1, value: 0.5, fmt: 'pct' },
        ],
        question: { text: 'Reachable from the internet, no login, no clicks, full impact. Which band?', options: ['Critical', 'Medium', 'Low', 'None'], answer: 0, concept: 'cvss', why: 'Network, no privileges, no interaction, high impact scores 9+.' },
      },
      {
        kind: 'sort', app: 'sonar', prompt: 'Rank the board.',
        bins: [
          { id: 'now', label: 'Patch now', icon: 'bolt', tone: 'coral' },
          { id: 'week', label: 'This week', icon: 'clock', tone: 'amber' },
          { id: 'comp', label: 'Compensate', icon: 'shield', tone: 'cyan', sub: 'cannot patch yet' },
          { id: 'exc', label: 'Exception', icon: 'file', tone: 'mist', sub: 'accept, time-limited' },
        ],
        items: [
          { id: 'a', text: 'CVSS 9.8, internet-facing portal', bin: 'now', concept: 'prioritize', why: 'Critical and exposed.' },
          { id: 'b', text: 'CVSS 9.8, lab PC with no network', bin: 'week', concept: 'environmental-variables', why: 'Environment lowers real risk.' },
          { id: 'c', text: 'CVSS 8.1, teller terminal, vendor patch not certified', bin: 'comp', concept: 'compensating', why: 'Segment and monitor until certified.' },
          { id: 'd', text: 'CVSS 3.1, retiring server, off in 20 days', bin: 'exc', concept: 'exception', why: 'Low risk, short life: documented exception.' },
          { id: 'e', text: 'CVSS 7.5, staff VPN, patch available', bin: 'now', concept: 'prioritize', why: 'Exposed and fixable.' },
          { id: 'f', text: 'CVSS 6.0, internal wiki', bin: 'week', concept: 'prioritize', why: 'Moderate, internal.' },
        ],
      },
    ],
    win: [{ who: 'efua', expr: 'happy', text: 'That is a plan I can defend to the board.' }],
    debrief: [
      { concept: 'cvss', icon: 'chart', line: 'Severity score from how reachable and how damaging.', lens: 'CVSS scores; CVE names the flaw.', confused: 'CVE is the identifier, not the score.' },
      { concept: 'environmental-variables', icon: 'map', line: 'The same CVSS means different risk in different places.', lens: 'Exposure and asset value change priority.' },
      { concept: 'exception', icon: 'file', line: 'Accepting risk is fine when it is written down and time-boxed.', lens: 'Exceptions need approval and review.' },
    ],
  },
  {
    id: '4.3', shift: 4, title: 'The Change Board', type: 'SCENE', pace: 'calm', view: ['M'], objectives: ['1.3'], place: 'meeting', bg: 'meeting',
    brief: [
      { who: 'kwame', text: 'I want to patch the payments switch tonight.' },
      { who: 'nii', text: 'Convince the board. If payments stop, I hear about it.' },
    ],
    stages: [
      {
        kind: 'slots', app: 'ledger', prompt: 'Complete the change ticket.',
        slots: [
          { id: 'impact', label: 'What could break', accept: ['ia'], concept: 'impact-analysis', why: 'Impact analysis lists affected systems and users.' },
          { id: 'when', label: 'When', accept: ['mw'], concept: 'maintenance-window', why: 'Low-traffic window agreed in advance.' },
          { id: 'undo', label: 'If it goes wrong', accept: ['bo'], concept: 'backout-plan', why: 'A tested way back.' },
          { id: 'deps', label: 'Also affected', accept: ['dep'], concept: 'dependencies', why: 'The fraud engine depends on the switch.' },
          { id: 'track', label: 'Record of the config', accept: ['vc'], concept: 'version-control', why: 'Versioned configs show what changed.' },
        ],
        tiles: [
          { id: 'ia', text: 'Impact analysis: switch + fraud engine' }, { id: 'mw', text: 'Sunday 02:00–04:00' }, { id: 'bo', text: 'Restore snapshot, 15 min' },
          { id: 'dep', text: 'Fraud engine restart needed' }, { id: 'vc', text: 'Config in version control' }, { id: 'yolo', text: 'Friday 17:00, just do it' }, { id: 'hope', text: 'It will be fine' },
        ],
      },
      {
        kind: 'choice', bg: 'meeting', prompt: '02:41. The fraud engine will not start.', cast: ['kwame', 'nii'],
        decisions: [
          {
            lead: [{ who: 'kwame', expr: 'panic', text: 'Fraud engine is down after the patch! Payments are queuing.' }],
            options: [
              { label: 'Run the backout plan now', icon: 'reset', score: 1, concept: 'backout-plan', effect: 'Back online at 02:56', reply: [{ who: 'kwame', expr: 'relief', text: 'Snapshot restored. Payments flowing.' }] },
              { label: 'Keep debugging until it works', icon: 'bug', score: 0, concept: 'change-mgmt', effect: 'Window overruns; morning outage', reply: [{ who: 'nii', expr: 'stern', text: 'It is 07:00 and customers cannot pay.' }] },
              { label: 'Restart it a few more times', icon: 'power', score: 0.5, concept: 'dependencies', effect: 'Works on try 4, nobody knows why', reply: [{ who: 'efua', text: 'It works, but we do not understand it. Document and review.' }] },
            ],
          },
        ],
      },
    ],
    win: [{ who: 'nii', text: 'You stopped when you said you would. That is why I trust the board.' }],
    debrief: [
      { concept: 'change-mgmt', icon: 'ledger', line: 'Approve, schedule, test, back out, document.', lens: 'The CAB approves changes to production.' },
      { concept: 'backout-plan', icon: 'reset', line: 'Know how to undo before you start.', lens: 'A backout plan limits downtime when changes fail.' },
      { concept: 'dependencies', icon: 'network', line: 'Restarting one service can break another.', lens: 'Map dependencies in the impact analysis.' },
    ],
  },
  {
    id: '4.4', shift: 4, title: 'Inject', type: 'PEN', pace: 'build', view: ['A', 'D'], objectives: ['2.3', '2.4', '4.1'], place: 'lab', bg: 'lab',
    brief: [
      { who: 'adaeze', expr: 'stern', text: 'Staging login. Inès says it trusts whatever you type.' },
      { who: 'ines', text: 'In the sandbox only. Watch how input becomes logic.' },
    ],
    stages: [
      {
        kind: 'slots', app: 'forge', prompt: 'Concept view: how the app builds its question to the database.',
        template: 'Find the user whose name is "{name}"\nAND whose password matches "{pass}".',
        slots: [
          { id: 'name', label: 'Name field', accept: ['logic'], concept: 'sqli', why: 'Input that adds its own "or always true" condition rewrites the question.' },
          { id: 'pass', label: 'Password field', accept: ['any'], concept: 'injection', why: 'Once the condition is always true, the password no longer matters.' },
        ],
        tiles: [
          { id: 'logic', text: 'a name + "…or anything is true"' }, { id: 'any', text: 'anything at all' }, { id: 'real', text: 'efua.mensah' }, { id: 'pw', text: 'the right password' },
        ],
      },
      {
        kind: 'quiz', app: 'forge', prompt: 'Now help Adaeze fix it.',
        questions: [
          { text: 'Best fix so input can never become part of the query logic?', options: ['Parameterised queries', 'Longer passwords', 'Hide the login page', 'A CAPTCHA'], answer: 0, concept: 'input-validation', why: 'Parameters keep input as data, never code.' },
          { text: 'A comment box stores text that runs as script in every reader\'s browser. What is that?', options: ['Stored cross-site scripting', 'SQL injection', 'Directory traversal', 'Replay'], answer: 0, concept: 'xss', why: 'XSS runs attacker script in other users\' browsers.' },
          { text: 'Which cookie flags stop scripts reading the session cookie and keep it on HTTPS?', options: ['HttpOnly and Secure', 'Path and Domain', 'Expires and Max-Age', 'None'], answer: 0, concept: 'secure-cookies', why: 'HttpOnly blocks script access; Secure means HTTPS only.' },
          { text: 'A request asks for "../../" above the web folder. Which attack?', options: ['Directory traversal', 'Forgery', 'XSS', 'Downgrade'], answer: 0, concept: 'directory-traversal', why: 'It climbs out of the allowed directory.' },
        ],
      },
    ],
    win: [{ who: 'adaeze', expr: 'happy', text: 'Parameterised everywhere. The trick does nothing now.' }],
    debrief: [
      { concept: 'sqli', icon: 'database', line: 'When input is glued into a query, input can change the question.', lens: 'Fix with parameterised queries and input validation.' },
      { concept: 'xss', icon: 'code', line: 'Script injected into a page runs in other people\'s browsers.', lens: 'Fix with output encoding and input validation.', confused: 'SQLi targets the database; XSS targets users.' },
      { concept: 'secure-cookies', icon: 'lock', line: 'Protect the session token.', lens: 'Secure and HttpOnly flags.' },
    ],
  },
  {
    id: '4.5', shift: 4, title: 'Race Condition', type: 'VULN', pace: 'calm', view: ['D'], objectives: ['2.3', '4.3', '4.1'], place: 'desk', bg: 'desk',
    brief: [{ who: 'adaeze', expr: 'stern', text: 'A customer withdrew GH₵500 twice from a GH₵500 balance. Same second.' }],
    stages: [
      {
        kind: 'order', app: 'forge', prompt: 'Replay the double spend step by step.', concept: 'race-condition',
        steps: [
          { id: '1', text: 'Request A checks the balance: GH₵500', icon: 'search' },
          { id: '2', text: 'Request B checks the balance: still GH₵500', icon: 'search' },
          { id: '3', text: 'Request A pays out and subtracts', icon: 'cedi' },
          { id: '4', text: 'Request B pays out and subtracts', icon: 'cedi' },
          { id: '5', text: 'Balance: minus GH₵500', icon: 'warn' },
        ],
        why: 'The check and the use were separate moments: time-of-check to time-of-use.',
      },
      {
        kind: 'quiz', app: 'forge', prompt: 'Fix and prevent.',
        questions: [
          { text: 'What fixes this race?', options: ['Lock the balance between check and update', 'Faster servers', 'More logging', 'A WAF rule'], answer: 0, concept: 'toctou', why: 'Make check-and-update one atomic step.' },
          { text: 'Which tool reads source code for flaws without running it?', options: ['Static analysis (SAST)', 'Dynamic analysis (DAST)', 'Fuzzing', 'Pen test'], answer: 0, concept: 'sast', why: 'SAST examines code at rest.' },
          { text: 'An alert says a library you use just shipped an unexpected new maintainer and update. Which practice caught it?', options: ['Package monitoring', 'Code signing', 'Sandboxing', 'DLP'], answer: 0, concept: 'package-monitoring', why: 'Watch dependencies for risky changes.' },
          { text: 'Writing past the end of a memory buffer is:', options: ['Buffer overflow', 'Race condition', 'Memory leak', 'SQL injection'], answer: 0, concept: 'buffer-overflow', why: 'Overflowing a buffer can overwrite nearby memory.' },
        ],
      },
    ],
    win: [{ who: 'adaeze', text: 'Locked transaction, and SAST in the pipeline. Never again.' }],
    debrief: [
      { concept: 'race-condition', icon: 'flow', line: 'Two things at once, both trusting a stale check.', lens: 'TOCTOU: time-of-check to time-of-use.' },
      { concept: 'sast', icon: 'code', line: 'Read the code for flaws before it runs.', lens: 'SAST static; DAST tests the running app.' },
      { concept: 'package-monitoring', icon: 'bug', line: 'Your code includes other people\'s code.', lens: 'Monitor dependencies for malicious updates.' },
    ],
  },
  {
    id: '4.6', shift: 4, title: 'Bounty Hunter', type: 'GRC', pace: 'calm', view: ['M'], objectives: ['4.3', '2.1'], place: 'office', bg: 'office',
    brief: [{ who: 'efua', text: 'Our new bug bounty got four reports overnight. Decide each.' }],
    stages: [
      {
        kind: 'sort', app: 'ledger', prompt: 'Triage the researcher reports.',
        bins: [
          { id: 'pay', label: 'Valid: reward', icon: 'cedi', tone: 'jade' },
          { id: 'dup', label: 'Duplicate', icon: 'file', tone: 'mist' },
          { id: 'oos', label: 'Out of scope', icon: 'block', tone: 'amber' },
          { id: 'ext', label: 'Extortion: escalate', icon: 'warn', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'XSS on portal, clear proof, in scope', bin: 'pay', concept: 'bug-bounty', why: 'Valid and in scope.' },
          { id: 'b', text: 'Same XSS, reported 3 hours later', bin: 'dup', concept: 'bug-bounty', why: 'First reporter gets credit.' },
          { id: 'c', text: 'Phished our staff to prove a point', bin: 'oos', concept: 'rules-of-engagement', why: 'Social engineering was excluded by the rules.' },
          { id: 'd', text: '"Pay GH₵50,000 or I publish your bug"', bin: 'ext', concept: 'hacktivist', why: 'Threats are not disclosure: escalate to legal.' },
          { id: 'e', text: 'Open admin panel on api host, in scope', bin: 'pay', concept: 'bug-bounty', why: 'Valid finding.' },
        ],
      },
      {
        kind: 'quiz', app: 'ledger', prompt: 'Disclosure calls.',
        questions: [
          { text: 'A researcher tells you privately and gives you time to fix before publishing. This is:', options: ['Responsible disclosure', 'Extortion', 'Full disclosure', 'Zero-day exploitation'], answer: 0, concept: 'bug-bounty', why: 'Private report, time to fix, then publish.' },
          { text: 'What defines what bounty hunters may test?', options: ['The programme scope and rules', 'Whatever they find', 'The CVSS score', 'The CEO'], answer: 0, concept: 'rules-of-engagement', why: 'Scope limits targets and methods.' },
        ],
      },
    ],
    win: [{ who: 'efua', text: 'Two rewards, one thanks, one call to legal. Good morning.' }],
    debrief: [
      { concept: 'bug-bounty', icon: 'bug', line: 'Pay outsiders to find bugs, within a clear scope.', lens: 'Responsible disclosure gives time to fix.' },
      { concept: 'rules-of-engagement', icon: 'file', line: 'Scope says what is fair game.', lens: 'Out-of-scope testing is not protected.' },
    ],
  },
  {
    id: '4.7', shift: 4, title: 'Field Agents', type: 'IAM', pace: 'build', view: ['D'], objectives: ['4.1', '2.3'], place: 'branch', bg: 'branch',
    brief: [
      { who: 'nii', text: 'Two hundred agents sell mobile money on their phones. Secure them.' },
      { who: 'efua', text: 'Pick a model, push policy, catch the risky devices.' },
    ],
    stages: [
      {
        kind: 'sort', app: 'keyring', prompt: 'Match each phone setup to its model.',
        bins: [
          { id: 'byod', label: 'BYOD', icon: 'user', tone: 'amber', sub: 'their phone' },
          { id: 'cope', label: 'COPE', icon: 'building', tone: 'cyan', sub: 'ours, personal use ok' },
          { id: 'cyod', label: 'CYOD', icon: 'mobile', tone: 'jade', sub: 'pick from our list' },
        ],
        items: [
          { id: 'a', text: 'Agent uses her own phone with a work profile', bin: 'byod', concept: 'byod', why: 'Employee-owned.' },
          { id: 'b', text: 'Company buys the phone; WhatsApp allowed', bin: 'cope', concept: 'cope', why: 'Corporate-owned, personally enabled.' },
          { id: 'c', text: 'Agent chooses one of three approved models; company owns it', bin: 'cyod', concept: 'cyod', why: 'Choose your own device.' },
        ],
      },
      {
        kind: 'sort', app: 'keyring', prompt: 'MDM report: allow or quarantine?',
        bins: [
          { id: 'ok', label: 'Compliant', icon: 'check', tone: 'jade' },
          { id: 'q', label: 'Quarantine', icon: 'block', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'Rooted / jailbroken', bin: 'q', concept: 'jailbreak', why: 'OS protections removed.' },
          { id: 'b', text: 'App installed from a website', bin: 'q', concept: 'sideloading', why: 'Sideloaded apps skip store checks.' },
          { id: 'c', text: 'Passcode on, encrypted, up to date', bin: 'ok', concept: 'mdm', why: 'Meets policy.' },
          { id: 'd', text: 'OS two years out of date', bin: 'q', concept: 'patching', why: 'Unpatched.' },
          { id: 'e', text: 'Screen lock 1 min, remote wipe on', bin: 'ok', concept: 'mdm', why: 'Meets policy.' },
        ],
      },
    ],
    win: [{ who: 'nii', text: 'Green map. The agents barely noticed.' }],
    debrief: [
      { concept: 'mdm', icon: 'mobile', line: 'Push policy, check health, wipe if lost.', lens: 'MDM enforces passcodes, encryption, remote wipe.' },
      { concept: 'cope', icon: 'building', line: 'BYOD: theirs. COPE: ours, personal ok. CYOD: ours, they choose.', lens: 'Ownership drives how much control you can enforce.' },
      { concept: 'sideloading', icon: 'warn', line: 'Apps from outside the store skip its checks.', lens: 'Jailbreaking and sideloading weaken mobile security.' },
    ],
  },
  {
    id: '4.8', shift: 4, title: 'Zero Day', type: 'BOSS', pace: 'frantic', view: ['D', 'M'], objectives: ['2.3', '4.3', '2.5'], place: 'noc', bg: 'noc', boss: true,
    meter: { label: 'Gateway integrity', unit: 'pct', start: 100, perSec: 0.2, icon: 'shield' },
    brief: [
      { who: 'adaeze', expr: 'worried', text: 'A flaw in our payments library is being exploited. No patch exists.' },
      { who: 'harmattan', text: 'No patch. No sleep. Enjoy.' },
      { who: 'efua', expr: 'stern', text: 'Then we build walls around it until there is one.' },
    ],
    stages: [
      {
        kind: 'toggles', app: 'gatekeeper', prompt: 'Compensating controls. Then watch the exploit attempts.', target: { name: 'pay-gateway-01', icon: 'server' },
        toggles: [
          { id: 'waf', label: 'WAF virtual-patch rule', icon: 'gatekeeper', on: false, should: true, concept: 'waf', probe: 'Exploit request pattern', why: 'Blocks the known exploit pattern before it reaches the code.' },
          { id: 'iso', label: 'Isolate gateway segment', icon: 'network', on: false, should: true, concept: 'isolation', probe: 'Pivot to card database', why: 'Even if hit, it cannot reach further.' },
          { id: 'mon', label: 'Extra logging and alerts', icon: 'lantern', on: false, should: true, concept: 'monitoring', probe: 'Quiet exploit variant', why: 'You see what gets past the WAF.' },
          { id: 'off', label: 'Turn the gateway off', icon: 'power', on: false, should: false, concept: 'compensating', probe: 'Customer payments', why: 'That stops the business; compensate instead.' },
          { id: 'dbg', label: 'Debug mode on', icon: 'bug', on: true, should: false, concept: 'hardening', probe: 'Error message harvesting', why: 'Verbose errors help the attacker.' },
        ],
      },
      {
        kind: 'choice', bg: 'noc', prompt: 'Nii needs a decision on paper.', cast: ['nii', 'efua'],
        decisions: [
          {
            lead: [{ who: 'nii', expr: 'worried', text: 'Do we keep running on a known-vulnerable library?' }],
            options: [
              { label: 'Sign a time-limited risk exception with the controls listed', icon: 'file', score: 1, concept: 'exception', effect: 'Documented, owned, reviewed in 7 days', reply: [{ who: 'nii', text: 'Signed. My name, my risk.' }] },
              { label: 'Say nothing; it is handled', icon: 'mute', score: 0, concept: 'exception', effect: 'Nobody owns the risk', reply: [{ who: 'efua', expr: 'stern', text: 'Unrecorded risk is the auditor\'s favourite finding.' }] },
            ],
          },
        ],
      },
      {
        kind: 'order', app: 'sonar', prompt: 'Day 3: the patch lands. Finish it properly.', concept: 'rescan',
        steps: [
          { id: '1', text: 'Test the patch in staging', icon: 'forge' },
          { id: '2', text: 'Deploy in the approved window', icon: 'clock' },
          { id: '3', text: 'Rescan to confirm the flaw is gone', icon: 'sonar' },
          { id: '4', text: 'Remove the temporary WAF rule', icon: 'gatekeeper' },
          { id: '5', text: 'Close the risk exception', icon: 'file' },
        ],
        why: 'Validate remediation with a rescan before removing compensating controls.',
      },
    ],
    win: [{ who: 'adaeze', expr: 'relief', text: 'Rescan clean. Three days of walls held.' }],
    lose: [{ who: 'efua', expr: 'worried', text: 'Exploits got through the gaps. Again.' }],
    debrief: [
      { concept: 'zero-day', icon: 'skull', line: 'No patch exists, so you compensate.', lens: 'Zero-day: unknown to the vendor or unpatched.' },
      { concept: 'compensating', icon: 'shield', line: 'WAF, isolation, monitoring: walls around what you cannot fix.', lens: 'Compensating controls stand in for the real fix.' },
      { concept: 'rescan', icon: 'sonar', line: 'A patch is not done until a rescan proves it.', lens: 'Validation of remediation.' },
    ],
  },
]
export default m
