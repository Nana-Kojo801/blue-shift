/** Shift 7: Ransom Season. Incident response, malware, forensics and resilience. */
import type { Mission } from '$lib/mission/types'

const m: Mission[] = [
  {
    id: '7.1', shift: 7, title: 'Patient Zero', type: 'EDR', pace: 'calm', view: ['D'], objectives: ['2.4'], place: 'lab', bg: 'lab',
    brief: [{ who: 'efua', text: 'Sentry quarantined six samples tonight. Name each by what it does.' }],
    stages: [
      {
        kind: 'sort', app: 'sentry', prompt: 'Watch the behaviour. Name the malware.',
        bins: [
          { id: 'ran', label: 'Ransomware', icon: 'lock', tone: 'coral' },
          { id: 'worm', label: 'Worm', icon: 'network', tone: 'amber' },
          { id: 'troj', label: 'Trojan', icon: 'file', tone: 'cyan' },
          { id: 'root', label: 'Rootkit', icon: 'eye', tone: 'jade' },
        ],
        items: [
          { id: 'a', text: 'Encrypts every file it can reach, drops a note', bin: 'ran', concept: 'ransomware', why: 'Encrypt and extort.' },
          { id: 'b', text: 'Spreads over file sharing to new hosts alone', bin: 'worm', concept: 'worm', why: 'Self-propagating, no user action.' },
          { id: 'c', text: 'A "free invoice viewer" that opens a back door', bin: 'troj', concept: 'trojan', why: 'Disguised as something useful.' },
          { id: 'd', text: 'Hides its processes by changing the kernel', bin: 'root', concept: 'rootkit', why: 'Conceals itself at a deep level.' },
          { id: 'e', text: 'Deletes backups, then encrypts the file server', bin: 'ran', concept: 'ransomware', why: 'Modern ransomware targets backups first.' },
        ],
      },
      {
        kind: 'sort', app: 'sentry', prompt: 'Four more samples.',
        bins: [
          { id: 'key', label: 'Keylogger', icon: 'code', tone: 'coral' },
          { id: 'spy', label: 'Spyware', icon: 'eye', tone: 'amber' },
          { id: 'bomb', label: 'Logic bomb', icon: 'clock', tone: 'cyan' },
          { id: 'bloat', label: 'Bloatware', icon: 'trash', tone: 'mist' },
        ],
        items: [
          { id: 'a', text: 'Records every key typed at the till', bin: 'key', concept: 'keylogger', why: 'Captures keystrokes.' },
          { id: 'b', text: 'Quietly sends browsing and location data out', bin: 'spy', concept: 'spyware', why: 'Covert monitoring.' },
          { id: 'c', text: 'Wipes payroll if one admin is ever removed', bin: 'bomb', concept: 'logic-bomb', why: 'Triggers on a condition.' },
          { id: 'd', text: 'Preinstalled trial apps nobody asked for', bin: 'bloat', concept: 'bloatware', why: 'Unwanted software that widens attack surface.' },
          { id: 'e', text: 'Sleeps until 1 March, then formats drives', bin: 'bomb', concept: 'logic-bomb', why: 'Date-triggered: a logic bomb.' },
        ],
      },
    ],
    win: [{ who: 'efua', text: 'Behaviour first, names second. That is how Sentry thinks too.' }],
    debrief: [
      { concept: 'worm', icon: 'network', line: 'Worms spread alone. Viruses need a host program and a user.', lens: 'Self-propagation is the worm clue.' },
      { concept: 'rootkit', icon: 'eye', line: 'If the OS lies to you, suspect a rootkit.', lens: 'Kernel-level concealment.' },
      { concept: 'logic-bomb', icon: 'clock', line: 'Dormant until a condition or date.', lens: 'Often planted by insiders.' },
    ],
  },
  {
    id: '7.2', shift: 7, title: 'Contain It', type: 'IR', pace: 'frantic', view: ['D'], objectives: ['4.8'], place: 'noc', bg: 'noc',
    brief: [
      { who: 'kwame', expr: 'panic', text: 'Finance laptop is encrypting shares. It is spreading desk to desk!' },
      { who: 'efua', expr: 'stern', text: 'Isolate. Do not power anything off. Protect the file server and backups.' },
    ],
    stages: [
      {
        kind: 'graph', mode: 'contain', app: 'sentry', prompt: 'Isolate hosts to stop the spread.', concept: 'containment', speed: 2200,
        start: 'fin1',
        nodes: [
          { id: 'fin1', label: 'Finance 1', icon: 'laptop', x: 10, y: 40 },
          { id: 'fin2', label: 'Finance 2', icon: 'laptop', x: 22, y: 78 },
          { id: 'hr', label: 'HR laptop', icon: 'laptop', x: 30, y: 15 },
          { id: 'sw', label: 'Floor switch', icon: 'network', x: 44, y: 50 },
          { id: 'ops', label: 'Ops laptop', icon: 'laptop', x: 60, y: 15 },
          { id: 'fs', label: 'File server', icon: 'server', x: 72, y: 60, critical: true },
          { id: 'bk', label: 'Backup server', icon: 'database', x: 90, y: 30, critical: true },
        ],
        edges: [['fin1', 'fin2'], ['fin1', 'hr'], ['fin1', 'sw'], ['fin2', 'sw'], ['hr', 'sw'], ['sw', 'ops'], ['sw', 'fs'], ['fs', 'bk'], ['ops', 'bk']],
      },
      {
        kind: 'quiz', app: 'sentry', prompt: 'Next moves.',
        questions: [
          { text: 'Why isolate rather than pull the power?', options: ['Memory holds evidence that power-off destroys', 'It is faster', 'Power-off spreads it', 'Policy says so, no reason'], answer: 0, concept: 'order-of-volatility', why: 'RAM is volatile evidence.' },
          { text: 'The malware calls home to one domain. What do you do?', options: ['Block the domain at DNS and the firewall', 'Email the domain owner', 'Ignore it', 'Rename the laptop'], answer: 0, concept: 'containment', why: 'Cut command and control.' },
          { text: 'Which phase are you in right now?', options: ['Containment', 'Preparation', 'Lessons learned', 'Recovery'], answer: 0, concept: 'ir-process', why: 'Detect, analyse, contain, eradicate, recover.' },
        ],
      },
    ],
    win: [{ who: 'kwame', expr: 'relief', text: 'File server untouched. Three laptops isolated, still powered.' }],
    debrief: [
      { concept: 'containment', icon: 'block', line: 'Stop the spread first; clean up after.', lens: 'Isolate hosts, disable accounts, block C2.' },
      { concept: 'ir-process', icon: 'flow', line: 'Prepare, detect, analyse, contain, eradicate, recover, learn.', lens: 'Know the order.' },
    ],
  },
  {
    id: '7.3', shift: 7, title: 'Bag and Tag', type: 'FOR', pace: 'calm', view: ['D'], objectives: ['4.8'], place: 'lab', bg: 'lab',
    brief: [{ who: 'efua', text: 'Police may get involved. Collect evidence so it stands up in court.' }],
    stages: [
      {
        kind: 'order', app: 'sentry', prompt: 'Capture in order of volatility, most volatile first.', concept: 'order-of-volatility',
        steps: [
          { id: '1', text: 'CPU registers and cache', icon: 'gear' },
          { id: '2', text: 'RAM: running processes and connections', icon: 'flow' },
          { id: '3', text: 'Temporary files and swap', icon: 'file' },
          { id: '4', text: 'Disk image (via write blocker)', icon: 'database' },
          { id: '5', text: 'Remote logs', icon: 'lantern' },
          { id: '6', text: 'Backups and archives', icon: 'server' },
        ],
      },
      {
        kind: 'quiz', app: 'sentry', prompt: 'Chain of custody.',
        questions: [
          { text: 'After imaging the disk, how do you prove the copy is identical?', options: ['Hash both and compare', 'Look at file counts', 'Boot from the copy', 'Ask the suspect'], answer: 0, concept: 'acquisition', why: 'Matching hashes prove integrity.' },
          { text: 'Every hand-off of the evidence bag is signed and timed. This record is the:', options: ['Chain of custody', 'Legal hold', 'SOW', 'Risk register'], answer: 0, concept: 'chain-of-custody', why: 'It proves no tampering.' },
          { text: 'Lawyers order you to stop deleting related email. This is a:', options: ['Legal hold', 'E-discovery', 'Retention policy', 'Exception'], answer: 0, concept: 'legal-hold', why: 'Preservation for litigation.' },
          { text: 'Collecting electronic records requested in a lawsuit is:', options: ['E-discovery', 'Threat hunting', 'Sanitization', 'Tokenization'], answer: 0, concept: 'e-discovery', why: 'Electronic discovery.' },
        ],
      },
    ],
    win: [{ who: 'efua', text: 'Hashes match, every signature in place. That evidence will hold.' }],
    debrief: [
      { concept: 'order-of-volatility', icon: 'flow', line: 'Grab what disappears first.', lens: 'Registers, RAM, temp, disk, logs, backups.' },
      { concept: 'chain-of-custody', icon: 'file', line: 'Who had it, when, and why, unbroken.', lens: 'A gap can make evidence inadmissible.' },
      { concept: 'legal-hold', icon: 'lock', line: 'Stop normal deletion when litigation looms.', lens: 'Overrides retention schedules.' },
    ],
  },
  {
    id: '7.4', shift: 7, title: 'Follow the Logs', type: 'SIEM', pace: 'calm', view: ['D'], objectives: ['4.9', '2.4'], place: 'noc', bg: 'noc',
    brief: [{ who: 'kwame', text: 'Domain controller logs have a hole in them around 02:00.' }],
    stages: [
      {
        kind: 'siem', scenario: 'cleared', app: 'lantern', prompt: 'Correlate the sources. Find the cleared log and what happened before it.',
        questions: [
          { text: 'Event 1102 appears on the server. What does it mean?', options: ['The security log was cleared', 'A user logged in', 'A patch installed', 'The disk is full'], answer: 0, concept: 'missing-logs', why: 'Log clearing is a strong indicator of compromise.' },
          { text: 'A new admin account (4720) and group change (4732) just before the clear. What is the attacker doing?', options: ['Creating persistence, then hiding it', 'Patching', 'Running backups', 'Nothing unusual'], answer: 0, concept: 'persistence', why: 'Create access, then cover tracks.' },
          { text: 'Where else can you still see the activity?', options: ['Logs already forwarded to the SIEM, and firewall logs', 'Nowhere', 'The Recycle Bin', 'The printer'], answer: 0, concept: 'log-aggregation', why: 'Central log collection survives local clearing.' },
        ],
        action: { label: 'Disable svc-backup2 and the new admin', concept: 'containment' },
      },
    ],
    win: [{ who: 'kwame', text: 'The SIEM kept copies. They cleared nothing that mattered.' }],
    debrief: [
      { concept: 'missing-logs', icon: 'warn', line: 'A gap or a clear is evidence in itself.', lens: 'Indicators: missing logs, out-of-cycle logging.' },
      { concept: 'log-aggregation', icon: 'lantern', line: 'Forward logs off the box before attackers reach them.', lens: 'Central SIEM, many sources.' },
    ],
  },
  {
    id: '7.5', shift: 7, title: 'Restore Point', type: 'DR', pace: 'build', view: ['D'], objectives: ['3.4', '5.2'], place: 'server', bg: 'server-room',
    brief: [
      { who: 'grace', text: 'We can lose at most 4 hours of transactions and be down 8 hours. Can you deliver that?' },
      { who: 'kwame', expr: 'worried', text: 'Our backups run once a day...' },
    ],
    stages: [
      {
        kind: 'calc', formula: 'rpo', app: 'ledger', prompt: 'Tune the backup plan to meet Grace\'s targets.',
        sliders: [
          { id: 'every', label: 'Backup every', min: 1, max: 24, step: 1, value: 24, unit: 'h' },
          { id: 'restore', label: 'Time to restore', min: 1, max: 24, step: 1, value: 12, unit: 'h' },
          { id: 'rpo', label: 'RPO target', min: 1, max: 24, step: 1, value: 4, unit: 'h' },
          { id: 'rto', label: 'RTO target', min: 1, max: 24, step: 1, value: 8, unit: 'h' },
        ],
        question: { text: 'Backups every 24 h with an RPO of 4 h. What is wrong?', options: ['Up to 24 h of data could be lost', 'Restore takes too long', 'Nothing', 'RTO is too short'], answer: 0, concept: 'rpo', why: 'Worst-case data loss equals the backup interval.' },
      },
      {
        kind: 'sort', app: 'ledger', prompt: 'Match each method to what it gives you.',
        bins: [
          { id: 'snap', label: 'Snapshots', icon: 'camera', tone: 'cyan' },
          { id: 'rep', label: 'Replication', icon: 'reset', tone: 'amber' },
          { id: 'jour', label: 'Journaling', icon: 'file', tone: 'jade' },
          { id: 'off', label: 'Offsite / offline copy', icon: 'building', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'Fast point-in-time copy of a VM', bin: 'snap', concept: 'snapshots', why: 'Quick restore points.' },
          { id: 'b', text: 'Second database kept in sync live', bin: 'rep', concept: 'replication', why: 'Near-zero data loss, but copies mistakes too.' },
          { id: 'c', text: 'Log of every change, replayable', bin: 'jour', concept: 'journaling', why: 'Roll forward to a moment.' },
          { id: 'd', text: 'Encrypted copy ransomware cannot reach', bin: 'off', concept: 'offsite', why: 'Offline, offsite backups survive ransomware.' },
        ],
      },
    ],
    win: [{ who: 'grace', text: 'Hourly snapshots, offline weekly copies. I can sign that.' }],
    debrief: [
      { concept: 'rpo', icon: 'database', line: 'RPO: how much data you can lose. Set by backup frequency.', lens: 'RTO: how long you can be down.', confused: 'RPO is data; RTO is time.' },
      { concept: 'offsite', icon: 'building', line: 'Keep one copy where ransomware cannot reach.', lens: 'Offline or immutable backups.' },
      { concept: 'replication', icon: 'reset', line: 'Replication copies corruption too.', lens: 'It is not a backup on its own.' },
    ],
  },
  {
    id: '7.6', shift: 7, title: 'Dumsor', type: 'DR', pace: 'build', view: ['D'], objectives: ['3.4'], place: 'server', bg: 'server-room',
    brief: [
      { who: 'yaw', text: 'Grid is unstable this week. Lights will go. Servers must not.' },
      { who: 'kwame', text: 'Design it before the power cut, not during.' },
    ],
    stages: [
      {
        kind: 'order', app: 'relay', prompt: 'The grid fails. Put the response in time order.', concept: 'ups',
        steps: [
          { id: '1', text: 'UPS takes the load instantly', icon: 'bolt' },
          { id: '2', text: 'Generator starts and warms up', icon: 'power' },
          { id: '3', text: 'Generator takes over from the UPS', icon: 'bolt' },
          { id: '4', text: 'If the outage runs long, fail over to the warm site', icon: 'building' },
        ],
      },
      {
        kind: 'sort', app: 'relay', prompt: 'Match each resilience choice.',
        bins: [
          { id: 'hot', label: 'Hot site', icon: 'bolt', tone: 'coral', sub: 'ready now' },
          { id: 'warm', label: 'Warm site', icon: 'clock', tone: 'amber', sub: 'hours' },
          { id: 'cold', label: 'Cold site', icon: 'building', tone: 'cyan', sub: 'days' },
          { id: 'ha', label: 'High availability', icon: 'network', tone: 'jade' },
        ],
        items: [
          { id: 'a', text: 'Fully equipped, data in sync, switch in minutes', bin: 'hot', concept: 'hot-warm-cold', why: 'Most expensive, fastest.' },
          { id: 'b', text: 'Hardware ready, data restored from backup', bin: 'warm', concept: 'hot-warm-cold', why: 'Middle ground.' },
          { id: 'c', text: 'Power and space only', bin: 'cold', concept: 'hot-warm-cold', why: 'Cheapest, slowest.' },
          { id: 'd', text: 'Two servers in a cluster, one takes over', bin: 'ha', concept: 'clustering', why: 'Clustering for availability.' },
          { id: 'e', text: 'Load balancer across three web servers', bin: 'ha', concept: 'load-balancer', why: 'Spreads load and survives one failing.' },
        ],
      },
      {
        kind: 'quiz', app: 'relay', prompt: 'Design choices.',
        questions: [
          { text: 'Putting the backup site in Kumasi, far from Accra, is:', options: ['Geographic dispersion', 'Platform diversity', 'Clustering', 'Multi-cloud'], answer: 0, concept: 'geographic-dispersion', why: 'One regional disaster cannot take both.' },
          { text: 'Running on two cloud providers so one outage cannot stop you is:', options: ['Multi-cloud', 'SD-WAN', 'Air gap', 'Journaling'], answer: 0, concept: 'multi-cloud', why: 'Avoids a single provider failure.' },
        ],
      },
    ],
    win: [{ who: 'yaw', expr: 'happy', text: 'Lights out at 19:12. Servers did not blink.' }],
    debrief: [
      { concept: 'ups', icon: 'bolt', line: 'UPS bridges seconds to minutes; generators carry hours.', lens: 'UPS first, then generator.' },
      { concept: 'hot-warm-cold', icon: 'building', line: 'Hot: now. Warm: hours. Cold: days.', lens: 'Cost rises with readiness.' },
      { concept: 'geographic-dispersion', icon: 'map', line: 'Far enough apart that one event cannot hit both.', lens: 'Site resilience.' },
    ],
  },
  {
    id: '7.7', shift: 7, title: 'Tabletop', type: 'SCENE', pace: 'calm', view: ['M'], objectives: ['3.4', '4.8', '5.1'], place: 'meeting', bg: 'meeting',
    brief: [{ who: 'efua', text: 'Exercise only. Nii, Grace, Kwame: a scenario, no systems touched.' }],
    stages: [
      {
        kind: 'choice', bg: 'meeting', prompt: 'Inject 1: ransom note on the file server.', cast: ['nii', 'grace'],
        decisions: [
          {
            lead: [{ who: 'nii', expr: 'worried', text: 'Do we pay? Who decides?' }],
            options: [
              { label: 'Follow the IR plan: incident lead decides with legal and execs', icon: 'file', score: 1, concept: 'ir-process', effect: 'Roles were clear', reply: [{ who: 'efua', text: 'That is why we wrote the plan.' }] },
              { label: 'Whoever is most senior in the room', icon: 'user', score: 0, concept: 'tabletop', effect: 'Gap found: roles undefined', reply: [{ who: 'grace', expr: 'worried', text: 'And if Nii is on a plane?' }] },
            ],
          },
          {
            lead: [{ who: 'grace', text: 'Inject 2: a journalist calls asking about "the hack".' }],
            options: [
              { label: 'Refer to the agreed communications contact', icon: 'phone', score: 1, concept: 'ir-process', effect: 'One voice, accurate', reply: [{ who: 'grace', text: 'Good. No speculation from the help desk.' }] },
              { label: 'Kwame answers, he knows the details', icon: 'user', score: 0, concept: 'tabletop', effect: 'Details leak to the press', reply: [{ who: 'kwame', expr: 'panic', text: 'I should not be on the phone to journalists.' }] },
            ],
          },
        ],
      },
      {
        kind: 'sort', app: 'ledger', prompt: 'Which exercise is which?',
        bins: [
          { id: 'tt', label: 'Tabletop', icon: 'user', tone: 'cyan' },
          { id: 'sim', label: 'Simulation', icon: 'play', tone: 'amber' },
          { id: 'fo', label: 'Failover test', icon: 'reset', tone: 'coral' },
          { id: 'par', label: 'Parallel processing', icon: 'flow', tone: 'jade' },
        ],
        items: [
          { id: 'a', text: 'Talk through a scenario around a table', bin: 'tt', concept: 'tabletop', why: 'Discussion only.' },
          { id: 'b', text: 'Practise with realistic fake alerts in a lab', bin: 'sim', concept: 'simulation', why: 'Hands-on without production.' },
          { id: 'c', text: 'Actually switch production to the backup site', bin: 'fo', concept: 'failover', why: 'Real switchover.' },
          { id: 'd', text: 'Run the backup site alongside live and compare', bin: 'par', concept: 'parallel-processing', why: 'Both run at once.' },
        ],
      },
    ],
    win: [{ who: 'nii', text: 'Two gaps found on paper instead of in a real crisis. Worth the morning.' }],
    debrief: [
      { concept: 'tabletop', icon: 'user', line: 'Talk it through and find the gaps cheaply.', lens: 'Discussion-based, no systems touched.' },
      { concept: 'failover', icon: 'reset', line: 'Only a real failover proves the backup site works.', lens: 'Tabletop, simulation, parallel, failover: rising realism.' },
    ],
  },
  {
    id: '7.8', shift: 7, title: 'Ransom Night', type: 'BOSS', pace: 'frantic', view: ['D', 'M'], objectives: ['4.8', '2.4', '3.4'], place: 'noc', bg: 'noc', boss: true,
    brief: [
      { who: 'kwame', expr: 'panic', text: '02:14. Files are being renamed on the finance share. It is spreading.' },
      { who: 'harmattan', text: 'Your files are ours. Your backups too. Pay before sunrise.' },
      { who: 'efua', expr: 'stern', text: 'Everything we practised. Now.' },
    ],
    stages: [
      { kind: 'custom', component: 'ransomware', prompt: 'Stop the spread.', concept: 'containment' },
      {
        kind: 'order', app: 'ledger', prompt: 'After containment: finish the response.', concept: 'ir-process',
        steps: [
          { id: '1', text: 'Eradicate: remove malware, close the entry point', icon: 'trash' },
          { id: '2', text: 'Recover: restore from the offline backup', icon: 'database' },
          { id: '3', text: 'Verify systems are clean before reconnecting', icon: 'sonar' },
          { id: '4', text: 'Root cause analysis', icon: 'search' },
          { id: '5', text: 'Lessons learned meeting and plan updates', icon: 'file' },
        ],
      },
      {
        kind: 'quiz', app: 'ledger', prompt: 'Root cause.',
        questions: [
          { text: 'The entry point was a phished VPN login with no MFA. What is the root cause?', options: ['VPN allowed password-only logins', 'Kwame was tired', 'The malware was clever', 'Bad luck'], answer: 0, concept: 'root-cause', why: 'Fix the control gap, not the symptom.' },
          { text: 'Why hold a lessons-learned meeting?', options: ['To improve the plan and controls', 'To assign blame', 'It is optional', 'To close the ticket'], answer: 0, concept: 'lessons-learned', why: 'Feeds back into preparation.' },
        ],
      },
    ],
    win: [
      { who: 'efua', expr: 'happy', text: 'Restored by 06:40. Not one cedi paid.' },
      { who: 'nii', expr: 'relief', text: 'The practice paid off.' },
    ],
    lose: [{ who: 'efua', expr: 'worried', text: 'Too much was lost. Reset and run it again.' }],
    debrief: [
      { concept: 'containment', icon: 'block', line: 'Isolate fast, keep evidence, protect backups.', lens: 'Containment before eradication.' },
      { concept: 'root-cause', icon: 'search', line: 'Ask why until you reach a control you can fix.', lens: 'RCA prevents recurrence.' },
      { concept: 'lessons-learned', icon: 'file', line: 'The incident ends when the plan improves.', lens: 'Final phase of IR.' },
    ],
  },
]
export default m
