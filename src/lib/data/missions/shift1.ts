/** Shift 1: First Shift. Onboarding week; by Friday Harmattan knocks. */
import type { Mission } from '$lib/mission/types'

const BOT = '203.0.113.'
const m: Mission[] = [
  {
    id: '1.1', shift: 1, title: 'Badge In', type: 'AUDIT', pace: 'calm', view: ['D'], objectives: ['1.1', '1.2'], place: 'lobby', bg: 'lobby',
    brief: [
      { who: 'yaw', text: 'Morning. Before you touch a keyboard, walk the lobby with me.' },
      { who: 'yaw', expr: 'stern', text: 'Find what a stranger would use to get in.' },
    ],
    stages: [
      {
        kind: 'spot', mode: 'scene', bg: 'lobby', app: 'scene', prompt: 'Flag the weaknesses. Leave the working controls alone.',
        hint: 'Look for doors, screens and anything that hides a door from a camera.',
        targets: [
          { id: 'door', label: 'Propped side door', x: 83, y: 52, bad: true, concept: 'tailgating', why: 'A propped door bypasses every badge reader in the room.' },
          { id: 'boxes', label: 'Boxes by the door', x: 91, y: 80, bad: true, concept: 'situational-awareness', why: 'Stacked boxes give a "delivery" excuse and block the view of the door.' },
          { id: 'screen', label: 'Unattended reception screen', x: 24, y: 53, bad: true, concept: 'shoulder-surfing', why: 'An unlocked screen facing the lobby shows visitor names to anyone.' },
          { id: 'gates', label: 'Badge turnstiles', x: 72, y: 74, bad: false, concept: 'preventive', why: 'Turnstiles are working preventive controls.' },
          { id: 'cam', label: 'Dome camera', x: 78, y: 13, bad: false, concept: 'detective', why: 'The camera is a working detective control.' },
        ],
      },
      {
        kind: 'sort', app: 'scene', prompt: 'Sort each control by category.',
        bins: [
          { id: 'tech', label: 'Technical', icon: 'server', tone: 'cyan' },
          { id: 'man', label: 'Managerial', icon: 'file', tone: 'amber' },
          { id: 'op', label: 'Operational', icon: 'user', tone: 'jade' },
          { id: 'phys', label: 'Physical', icon: 'fence', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'Badge turnstile', icon: 'badge', bin: 'phys', concept: 'control-categories', why: 'A barrier you can touch.' },
          { id: 'b', text: 'Firewall rule', icon: 'gatekeeper', bin: 'tech', concept: 'technical-control', why: 'Enforced by a system.' },
          { id: 'c', text: 'Guard walks the floor', icon: 'guard', bin: 'op', concept: 'control-categories', why: 'Carried out by people, day to day.' },
          { id: 'd', text: 'Annual risk assessment', icon: 'chart', bin: 'man', concept: 'control-categories', why: 'Oversight and planning are managerial.' },
          { id: 'e', text: 'Full-disk encryption', icon: 'lock', bin: 'tech', concept: 'technical-control', why: 'Software does the work.' },
          { id: 'f', text: 'Awareness training', icon: 'bulb', bin: 'op', concept: 'control-categories', why: 'People-run activity.' },
          { id: 'g', text: 'Security policy', icon: 'file', bin: 'man', concept: 'control-categories', why: 'Policy sets direction: managerial.' },
          { id: 'h', text: 'Bollards at the gate', icon: 'bollard', bin: 'phys', concept: 'control-categories', why: 'Physical barrier.' },
        ],
      },
      {
        kind: 'sort', app: 'scene', prompt: 'Now sort by what each control does.',
        bins: [
          { id: 'pre', label: 'Preventive', icon: 'block', tone: 'cyan', sub: 'stops it' },
          { id: 'det', label: 'Deterrent', icon: 'hand', tone: 'amber', sub: 'discourages it' },
          { id: 'dtc', label: 'Detective', icon: 'eye', tone: 'jade', sub: 'spots it' },
          { id: 'cor', label: 'Corrective', icon: 'reset', tone: 'coral', sub: 'fixes it' },
        ],
        items: [
          { id: 'a', text: '"You are being recorded" sign', icon: 'warn', bin: 'det', concept: 'deterrent', why: 'It discourages; it records nothing.' },
          { id: 'b', text: 'Locked server-room door', icon: 'lock', bin: 'pre', concept: 'preventive', why: 'It stops entry.' },
          { id: 'c', text: 'Motion sensor alarm', icon: 'sensor', bin: 'dtc', concept: 'detective', why: 'It notices activity.' },
          { id: 'd', text: 'Restore from backup', icon: 'database', bin: 'cor', concept: 'corrective', why: 'It puts things right afterwards.' },
          { id: 'e', text: 'Log review', icon: 'lantern', bin: 'dtc', concept: 'detective', why: 'Finds what already happened.' },
          { id: 'f', text: 'Bright perimeter lighting', icon: 'bulb', bin: 'det', concept: 'deterrent', why: 'Intruders avoid being seen.' },
          { id: 'g', text: 'Patch a hacked server', icon: 'reset', bin: 'cor', concept: 'corrective', why: 'Fixes the hole after the event.' },
          { id: 'h', text: 'Badge turnstile', icon: 'badge', bin: 'pre', concept: 'preventive', why: 'Blocks people without a badge.' },
        ],
      },
    ],
    win: [{ who: 'yaw', expr: 'happy', text: 'Good eyes. I will have that door fixed by lunch.' }],
    debrief: [
      { concept: 'control-categories', icon: 'fence', line: 'Category is who or what does the work: technical, managerial, operational, physical.', lens: 'A guard is operational; the fence is physical.', confused: 'Type (preventive, detective) is what it does, not who does it.' },
      { concept: 'deterrent', icon: 'warn', line: 'A sign discourages. It does not stop or record anything.', lens: 'Warning signs and lighting are classic deterrents.', confused: 'Preventive controls physically or technically stop the act.' },
      { concept: 'tailgating', icon: 'door', line: 'A propped door undoes every reader in the building.', lens: 'Access control vestibules stop tailgating.' },
    ],
  },
  {
    id: '1.2', shift: 1, title: 'Desk Setup', type: 'AUDIT', pace: 'build', view: ['D'], objectives: ['2.5', '4.1'], place: 'desk', bg: 'desk',
    brief: [
      { who: 'kwame', text: 'Your laptop, fresh from the box. Defaults everywhere.' },
      { who: 'efua', text: 'Harden it. Then we test it.' },
    ],
    stages: [
      {
        kind: 'toggles', app: 'sentry', prompt: 'Flip the settings, then run the probe.', target: { name: 'SR-LT-0417', icon: 'laptop' },
        hint: 'Every setting that adds an open door should be off. Every protection should be on.',
        toggles: [
          { id: 'edr', label: 'EDR agent', icon: 'sentry', on: false, should: true, concept: 'edr', probe: 'Malware dropper', why: 'EDR spots and stops malicious behaviour.' },
          { id: 'fw', label: 'Host firewall', icon: 'gatekeeper', on: false, should: true, concept: 'host-firewall', probe: 'Inbound file-share scan', why: 'The host firewall drops unsolicited inbound traffic.' },
          { id: 'fde', label: 'Full-disk encryption', icon: 'lock', on: false, should: true, concept: 'fde', probe: 'Laptop stolen from a car', why: 'A stolen disk is unreadable without the key.' },
          { id: 'rdp', label: 'Remote desktop service', icon: 'laptop', on: true, should: false, concept: 'disable-ports', why: 'Unused remote services are open doors.', probe: 'Remote login guessing' },
          { id: 'def', label: 'Keep vendor admin password', icon: 'keyring', on: true, should: false, concept: 'default-password-change', probe: 'Default password list', why: 'Default credentials are public.' },
          { id: 'upd', label: 'Automatic updates', icon: 'reset', on: false, should: true, concept: 'patching', probe: 'Known exploit, patched last month', why: 'Patches close known holes.' },
          { id: 'bt', label: 'Bluetooth discoverable', icon: 'wifi', on: true, should: false, concept: 'hardening', probe: 'Nearby pairing attempt', why: 'Turn off radios you do not need.' },
        ],
      },
      {
        kind: 'quiz', app: 'sentry', prompt: 'Two quick calls before Efua signs it off.',
        questions: [
          { text: 'Every new laptop must match one documented, hardened configuration. What is that configuration called?', options: ['Secure baseline', 'Risk register', 'Golden ticket', 'Service level agreement'], answer: 0, concept: 'secure-baseline', why: 'Establish the baseline, deploy it, maintain it.' },
          { text: 'Turning off unused services and changing defaults is called:', options: ['Hardening', 'Sandboxing', 'Tokenization', 'Journaling'], answer: 0, concept: 'hardening', why: 'Hardening shrinks the attack surface.' },
        ],
      },
    ],
    win: [{ who: 'efua', expr: 'happy', text: 'Nothing got in. That is the standard from now on.' }],
    debrief: [
      { concept: 'hardening', icon: 'shield', line: 'Fewer services, fewer doors. Turn on protections, turn off extras.', lens: 'Disabling unused ports and services is hardening.' },
      { concept: 'secure-baseline', icon: 'file', line: 'One approved config, applied everywhere, checked over time.', lens: 'Baselines: establish, deploy, maintain.' },
      { concept: 'fde', icon: 'lock', line: 'Encryption protects the data when the device walks away.', lens: 'FDE protects data at rest on lost or stolen devices.' },
    ],
  },
  {
    id: '1.3', shift: 1, title: 'Inbox Zero', type: 'MAIL', pace: 'build', view: ['D'], objectives: ['2.2', '5.6', '4.5'], place: 'desk', bg: 'desk',
    brief: [
      { who: 'selorm', text: 'The quarantine queue is full. I did not want to guess.' },
      { who: 'efua', text: 'Check the headers, not just the words. More will arrive.' },
    ],
    stages: [
      {
        kind: 'mail', app: 'post', prompt: 'Release, mark spam, or report phish.',
        hint: 'Compare the display name with the real address and the Reply-To.',
        messages: [
          { id: 'm1', from: 'SikaRail IT', addr: 'it-support@sikarall.example', subject: 'Password expires today', body: ['Your password expires in 2 hours.', 'Keep it by signing in below.'], link: { text: 'Keep my password', href: 'https://sikarall.example/keep' }, auth: { spf: 'fail', dkim: 'none', dmarc: 'fail' }, verdict: 'phish', concept: 'typosquatting', clue: 'sikarall, not sikarail. SPF and DMARC fail.' },
          { id: 'm2', from: 'Efua Mensah', addr: 'efua.mensah@sikarail.example', subject: 'Welcome aboard', body: ['Glad you are here. Coffee at 10?'], auth: { spf: 'pass', dkim: 'pass', dmarc: 'pass' }, verdict: 'safe', concept: 'phishing', clue: 'Internal sender, all checks pass, no ask.' },
          { id: 'm3', from: 'Mega Prize Desk', addr: 'win@prizes.example', subject: 'You won a phone!!!', body: ['Claim your phone now. Limited stock.'], auth: { spf: 'pass', dkim: 'none', dmarc: 'none' }, verdict: 'spam', concept: 'phishing', clue: 'Unwanted bulk mail, no targeting: spam.' },
          { id: 'm4', from: 'Nii Lamptey', addr: 'nii.lamptey@sikarail.example', replyTo: 'nii.ceo@freemail.example', subject: 'Quick favour', body: ['Are you at your desk?', 'I need gift cards for a client. Keep it quiet.'], auth: { spf: 'pass', dkim: 'fail', dmarc: 'fail' }, verdict: 'phish', concept: 'impersonation', clue: 'Reply-To goes to a free webmail. Secrecy plus urgency.' },
          { id: 'm5', from: 'Kasa Notifications', addr: 'noreply@kasa.sikarail.example', subject: 'Kwame mentioned you', body: ['Kwame: "lunch?"'], auth: { spf: 'pass', dkim: 'pass', dmarc: 'pass' }, verdict: 'safe', concept: 'phishing', clue: 'Expected internal notification.' },
          { id: 'm6', from: 'Courier Tracking', addr: 'track@parcel-gh.example', subject: 'Parcel on hold', body: ['Pay GH₵4 customs to release.'], link: { text: 'Pay now', href: 'https://parcel-gh.example/pay' }, auth: { spf: 'pass', dkim: 'pass', dmarc: 'none' }, verdict: 'phish', concept: 'phishing', clue: 'Small fee to steal card details. You expect no parcel.', late: true },
          { id: 'm7', from: 'Adaeze Okafor', addr: 'adaeze.okafor@sikarail.example', subject: 'Code review notes', body: ['Notes from today are in the repo.'], auth: { spf: 'pass', dkim: 'pass', dmarc: 'pass' }, verdict: 'safe', concept: 'phishing', clue: 'Internal, expected, no link to log in.', late: true },
          { id: 'm8', from: 'HR Team', addr: 'hr@sikarail-benefits.example', subject: 'Salary review: sign by 5pm', body: ['Open the attached form to confirm your raise.'], attach: 'Salary_Review.docm', auth: { spf: 'fail', dkim: 'none', dmarc: 'fail' }, verdict: 'phish', concept: 'phishing', clue: 'Lookalike domain and a macro-enabled attachment.', late: true },
        ],
      },
    ],
    win: [{ who: 'selorm', expr: 'happy', text: 'I would have clicked the password one. Noted.' }],
    debrief: [
      { concept: 'phishing', icon: 'post', line: 'Urgency, a link and a lookalike domain: the classic shape.', lens: 'Report phish; do not just delete it.' },
      { concept: 'typosquatting', icon: 'globe', line: 'One swapped letter makes a fake domain look real.', lens: 'Typosquatting registers misspelled domains.' },
      { concept: 'dmarc', icon: 'shield', line: 'SPF, DKIM and DMARC failing together is a strong signal.', lens: 'DMARC tells receivers what to do when checks fail.', confused: 'SPF lists allowed senders; DKIM signs the message.' },
    ],
  },
  {
    id: '1.4', shift: 1, title: 'Who Goes There', type: 'IAM', pace: 'calm', view: ['D', 'M'], objectives: ['4.6', '1.2'], place: 'office', bg: 'office',
    brief: [
      { who: 'efua', text: 'Selorm starts on the helpdesk today. Set up his access.' },
      { who: 'selorm', expr: 'happy', text: 'Do I get the cool admin badge?' },
    ],
    stages: [
      {
        kind: 'sort', app: 'keyring', prompt: 'Enrol MFA: sort each factor by type.',
        bins: [
          { id: 'know', label: 'Something you know', icon: 'bulb', tone: 'cyan' },
          { id: 'have', label: 'Something you have', icon: 'keyring', tone: 'amber' },
          { id: 'are', label: 'Something you are', icon: 'finger', tone: 'jade' },
          { id: 'where', label: 'Somewhere you are', icon: 'map', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'PIN', bin: 'know', concept: 'factors', why: 'Memorised.' },
          { id: 'b', text: 'Hardware security key', bin: 'have', concept: 'security-key', why: 'A physical token.' },
          { id: 'c', text: 'Fingerprint', bin: 'are', concept: 'biometrics', why: 'Biometric.' },
          { id: 'd', text: 'GPS location of the phone', bin: 'where', concept: 'factors', why: 'Location-based.' },
          { id: 'e', text: 'Authenticator app code', bin: 'have', concept: 'factors', why: 'Proves you hold the phone.' },
          { id: 'f', text: 'Passphrase', bin: 'know', concept: 'factors', why: 'Memorised.' },
          { id: 'g', text: 'Face scan', bin: 'are', concept: 'biometrics', why: 'Biometric.' },
          { id: 'h', text: 'Smart card', bin: 'have', concept: 'factors', why: 'Something you carry.' },
        ],
      },
      {
        kind: 'choice', bg: 'office', prompt: 'Kwame has a suggestion.', cast: ['kwame', 'selorm'],
        decisions: [
          {
            lead: [{ who: 'kwame', text: 'Just give him Domain Admin. Saves us tickets.' }],
            options: [
              { label: 'Give him the Helpdesk role only', icon: 'user', score: 1, concept: 'rbac', effect: 'Blast radius: small', reply: [{ who: 'kwame', text: 'Fine. Role-based it is.' }] },
              { label: 'Domain Admin, just for this week', icon: 'unlock', score: 0, concept: 'least-privilege', effect: 'Blast radius: the whole domain', reply: [{ who: 'efua', expr: 'stern', text: 'A phished intern with Domain Admin is a breach. No.' }] },
              { label: 'Admin rights only when a ticket needs it', icon: 'clock', score: 0.5, concept: 'jit', effect: 'Better, but he needs no admin yet', reply: [{ who: 'efua', text: 'Just-in-time is good. He does not need admin at all yet.' }] },
            ],
          },
          {
            lead: [{ who: 'selorm', text: 'Can I share Kwame\'s login until my account works?' }],
            options: [
              { label: 'No. Wait for your own account', icon: 'hand', score: 1, concept: 'non-repudiation', effect: 'Every action stays traceable', reply: [{ who: 'selorm', text: 'Makes sense. My name on my actions.' }] },
              { label: 'Fine, just for today', icon: 'user', score: 0, concept: 'aaa', effect: 'Logs now blame Kwame', reply: [{ who: 'kwame', expr: 'panic', text: 'Then every mistake he makes has my name on it!' }] },
            ],
          },
        ],
      },
      {
        kind: 'quiz', app: 'keyring', prompt: 'AAA check.',
        questions: [
          { text: 'Selorm proves who he is with a password and a key. Which part of AAA is that?', options: ['Authentication', 'Authorization', 'Accounting', 'Auditing'], answer: 0, concept: 'aaa', why: 'Authentication proves identity.' },
          { text: 'The system lets him reset passwords but not change firewall rules. Which part?', options: ['Authorization', 'Authentication', 'Accounting', 'Attestation'], answer: 0, concept: 'aaa', why: 'Authorization decides what you may do.' },
          { text: 'A PIN plus a passphrase is how many factor types?', options: ['One', 'Two', 'Three', 'Four'], answer: 0, concept: 'factors', why: 'Both are something you know.' },
        ],
      },
    ],
    win: [{ who: 'selorm', text: 'Helpdesk role and a security key. I feel official.' }],
    debrief: [
      { concept: 'least-privilege', icon: 'lock', line: 'Grant only what the job needs, nothing for convenience.', lens: 'Over-granting widens the blast radius of a compromise.' },
      { concept: 'factors', icon: 'keyring', line: 'MFA means different types, not two of the same.', lens: 'PIN + password is still single-factor.' },
      { concept: 'aaa', icon: 'user', line: 'Prove who (authentication), allow what (authorization), record it (accounting).', lens: 'Shared accounts break accounting.' },
    ],
  },
  {
    id: '1.5', shift: 1, title: 'Noise on the Wire', type: 'SIEM', pace: 'frantic', view: ['D'], objectives: ['2.4', '4.9', '4.4'], place: 'noc', bg: 'noc',
    brief: [
      { who: 'kwame', expr: 'panic', text: 'VPN logins are failing everywhere. Users are calling.' },
      { who: 'efua', text: 'Open Lantern. Find the pattern before we lock everyone out.' },
    ],
    stages: [
      {
        kind: 'siem', scenario: 'spray', app: 'lantern', prompt: 'Group the failures by user, then by source.', timer: 240,
        hint: 'Count distinct users per source IP.',
        questions: [
          { text: 'One source, many users, one or two tries each. What is this?', options: ['Password spraying', 'Brute force', 'Credential stuffing', 'Normal Monday'], answer: 0, concept: 'spraying', why: 'Spraying tries one password across many accounts to dodge lockout.' },
          { text: 'Why did account lockout not stop it?', options: ['Each account saw too few tries to trip the limit', 'Lockout was turned off', 'The attacker had MFA codes', 'The VPN had no logs'], answer: 0, concept: 'account-lockout', why: 'Low-and-slow keeps each account under the threshold.' },
          { text: 'Brute force would look like…', options: ['One user, many tries', 'Many users, one try', 'Many sources, real leaked pairs', 'No failures at all'], answer: 0, concept: 'brute-force', why: 'Brute force hammers one account.' },
        ],
        action: { label: 'Block the source at the VPN', concept: 'firewall-rules' },
      },
      {
        kind: 'sort', app: 'lantern', prompt: 'For the report: which log source shows each clue?',
        bins: [
          { id: 'fw', label: 'Firewall logs', icon: 'shield', tone: 'cyan', sub: 'allowed / denied traffic' },
          { id: 'os', label: 'OS security logs', icon: 'file', tone: 'amber', sub: 'logons, privilege use' },
          { id: 'edr', label: 'Endpoint logs', icon: 'laptop', tone: 'jade', sub: 'processes on a host' },
          { id: 'pcap', label: 'Packet capture', icon: 'network', tone: 'coral', sub: 'full bytes on the wire' },
        ],
        items: [
          { id: 'l1', text: 'VPN port hit 900 times from one IP', bin: 'fw', concept: 'firewall-logs', why: 'Connection attempts by address and port.' },
          { id: 'l2', text: 'Denied traffic to port 3389 from abroad', bin: 'fw', concept: 'firewall-logs', why: 'Firewalls log denies.' },
          { id: 'l3', text: 'Event 4625: failed logon for s.agbeko', bin: 'os', concept: 'os-logs', why: 'Windows Security log.' },
          { id: 'l4', text: 'A user added to Domain Admins at 02:14', bin: 'os', concept: 'os-logs', why: 'Group changes are OS security events.' },
          { id: 'l5', text: 'powershell.exe started by a Word document', bin: 'edr', concept: 'endpoint-logs', why: 'Process ancestry lives on the endpoint.' },
          { id: 'l6', text: 'Which program on a laptop called a strange domain', bin: 'edr', concept: 'endpoint-logs', why: 'EDR ties traffic to the process.' },
          { id: 'l7', text: 'The exact password the attacker typed in cleartext', bin: 'pcap', concept: 'packet-capture', why: 'Only a capture holds the payload.' },
          { id: 'l8', text: 'Rebuild the file sent in one session', bin: 'pcap', concept: 'packet-capture', why: 'Full bytes let you carve files.' },
        ],
      },
    ],
    win: [{ who: 'kwame', expr: 'relief', text: 'Failures stopped. Real users are getting in again.' }],
    debrief: [
      { concept: 'spraying', icon: 'flow', line: 'Wide and shallow: one password, many accounts.', lens: 'Many users from one IP points to spraying.', confused: 'Brute force is narrow and deep: one account, many guesses.' },
      { concept: 'account-lockout', icon: 'lock', line: 'Lockout stops guessing per account, not across accounts.', lens: 'Lockouts are also an indicator of attack.' },
      { concept: 'siem', icon: 'lantern', line: 'The shape of the data is the clue. Group and count.', lens: 'A SIEM correlates logs from many sources.' },
      { concept: 'log-sources', icon: 'file', line: 'Each question has a log that answers it: firewall, OS, endpoint or packets.', lens: 'Only a packet capture holds the payload; flows and logs hold summaries.' },
    ],
  },
  {
    id: '1.6', shift: 1, title: 'Ticket Rush', type: 'SCENE', pace: 'frantic', view: ['D'], objectives: ['1.2', '1.1'], place: 'desk', bg: 'desk',
    brief: [
      { who: 'selorm', expr: 'worried', text: 'The helpdesk queue is exploding. Help me tag them.' },
      { who: 'efua', text: 'Tag by what was hurt. Fast.' },
    ],
    stages: [
      {
        kind: 'sort', conveyor: true, timer: 7, app: 'kasa', prompt: 'What did each ticket hurt? Keys 1 to 4.',
        bins: [
          { id: 'c', label: 'Confidentiality', icon: 'eye', tone: 'cyan', sub: 'who can see it' },
          { id: 'i', label: 'Integrity', icon: 'check', tone: 'amber', sub: 'is it unchanged' },
          { id: 'a', label: 'Availability', icon: 'power', tone: 'jade', sub: 'can we use it' },
          { id: 'n', label: 'Non-repudiation', icon: 'cert', tone: 'coral', sub: 'can they deny it' },
        ],
        items: [
          { id: 't1', text: 'Payroll file emailed to wrong person', icon: 'post', bin: 'c', concept: 'cia', why: 'Disclosure.' },
          { id: 't2', text: 'Website down for 3 hours', icon: 'globe', bin: 'a', concept: 'cia', why: 'Service unusable.' },
          { id: 't3', text: 'Invoice amount changed in transit', icon: 'cedi', bin: 'i', concept: 'cia', why: 'Data altered.' },
          { id: 't4', text: 'Manager denies approving a refund', icon: 'user', bin: 'n', concept: 'non-repudiation', why: 'No proof of who approved.' },
          { id: 't5', text: 'Laptop with customer list stolen', icon: 'laptop', bin: 'c', concept: 'cia', why: 'Data exposed.' },
          { id: 't6', text: 'Ransomware locked the file server', icon: 'skull', bin: 'a', concept: 'cia', why: 'Files unusable.' },
          { id: 't7', text: 'Log file edited to hide a login', icon: 'file', bin: 'i', concept: 'cia', why: 'Records tampered.' },
          { id: 't8', text: 'Unsigned email: "I never sent that"', icon: 'post', bin: 'n', concept: 'non-repudiation', why: 'A digital signature would prove it.' },
          { id: 't9', text: 'Power cut took the branch offline', icon: 'bolt', bin: 'a', concept: 'cia', why: 'Outage.' },
          { id: 't10', text: 'Visitor read a screen over a shoulder', icon: 'eye', bin: 'c', concept: 'cia', why: 'Disclosure.' },
        ],
      },
    ],
    win: [{ who: 'selorm', expr: 'happy', text: 'Queue clear. I can hear myself think.' }],
    debrief: [
      { concept: 'cia', icon: 'shield', line: 'Seen by the wrong people, changed, or unavailable: C, I, A.', lens: 'Hashing protects integrity; encryption protects confidentiality.' },
      { concept: 'non-repudiation', icon: 'cert', line: 'Proof someone did something, so they cannot deny it.', lens: 'Digital signatures give non-repudiation.' },
    ],
  },
  {
    id: '1.7', shift: 1, title: 'Credential Storm', type: 'BOSS', pace: 'frantic', view: ['D'], objectives: ['2.4', '4.6', '4.5', '3.2'], place: 'noc', bg: 'noc', boss: true,
    meter: { label: 'Customer funds safe', unit: 'cedi', start: 250000, perSec: 420, icon: 'cedi' },
    brief: [
      { who: 'nii', expr: 'worried', text: 'Customers say money is leaving their wallets. Right now.' },
      { who: 'harmattan', text: 'Your customers reuse passwords. Thank you for the keys.' },
      { who: 'efua', expr: 'stern', text: 'Find the pattern. Block it. Protect the accounts.' },
    ],
    stages: [
      {
        kind: 'siem', scenario: 'stuffing', app: 'lantern', prompt: 'Find the stuffed accounts in the portal logs.',
        questions: [
          { text: 'Many sources, many users, and some logins succeed first try. What is this?', options: ['Credential stuffing', 'Password spraying', 'Brute force', 'A DDoS'], answer: 0, concept: 'credential-stuffing', why: 'Real pairs from another site\'s breach work first time.' },
          { text: 'One customer logs in from Accra and from Lisbon nine minutes apart. Which indicator?', options: ['Impossible travel', 'Missing logs', 'Resource consumption', 'Blocked content'], answer: 0, concept: 'impossible-travel', why: 'No one travels that fast.' },
        ],
        action: { label: 'Force password reset on stuffed accounts', concept: 'credential-stuffing' },
      },
      {
        kind: 'firewall', app: 'gatekeeper', prompt: 'Block the botnet range at the edge. Keep customers flowing.', concept: 'firewall-rules',
        hint: 'A deny rule only works if it sits above the allow.',
        rules: [
          { id: 'r1', action: 'allow', proto: 'tcp', src: 'WAN', dst: 'DMZ', dport: 443, comment: 'Customer portal' },
        ],
        palette: [
          { id: 'p1', action: 'deny', proto: 'tcp', src: `${BOT}0/24`, dst: 'DMZ', dport: 443, comment: 'Botnet range' },
          { id: 'p2', action: 'deny', proto: 'tcp', src: 'WAN', dst: 'DMZ', dport: 443, comment: 'Block everyone' },
        ],
        flows: [
          { p: { proto: 'tcp', srcZone: 'WAN', srcIp: `${BOT}41`, dstZone: 'DMZ', dstIp: '198.51.100.10', dport: 443 }, want: 'deny', label: 'Bot login', evil: true, w: 3 },
          { p: { proto: 'tcp', srcZone: 'WAN', srcIp: `${BOT}188`, dstZone: 'DMZ', dstIp: '198.51.100.10', dport: 443 }, want: 'deny', label: 'Bot login', evil: true, w: 3 },
          { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '192.0.2.25', dstZone: 'DMZ', dstIp: '198.51.100.10', dport: 443 }, want: 'allow', label: 'Customer in Kumasi', w: 2 },
          { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '192.0.2.140', dstZone: 'DMZ', dstIp: '198.51.100.10', dport: 443 }, want: 'allow', label: 'Customer in Tamale', w: 2 },
        ],
      },
      {
        kind: 'choice', bg: 'noc', prompt: 'Nii wants an answer.', cast: ['nii', 'efua'],
        decisions: [
          {
            lead: [{ who: 'nii', expr: 'worried', text: 'Can we stop this coming back tomorrow from new IPs?' }],
            options: [
              { label: 'Step-up MFA on new devices and payouts', icon: 'keyring', score: 1, concept: 'mfa', effect: 'Stolen passwords stop working alone', reply: [{ who: 'efua', expr: 'happy', text: 'Leaked passwords are useless without the second factor.' }] },
              { label: 'Rate-limit logins at the WAF', icon: 'gatekeeper', score: 0.5, concept: 'waf', effect: 'Slows them, does not stop them', reply: [{ who: 'efua', text: 'Good layer. Add MFA too; bots can go slow.' }] },
              { label: 'Shut the portal until Monday', icon: 'power', score: 0, concept: 'cia', effect: 'Availability: zero', reply: [{ who: 'nii', expr: 'stern', text: 'We are a payments company. We cannot be closed.' }] },
            ],
          },
        ],
      },
    ],
    win: [
      { who: 'nii', expr: 'relief', text: 'Losses stopped. Thank you.' },
      { who: 'efua', text: 'Harmattan signed it. They wanted us to know.' },
    ],
    lose: [{ who: 'efua', expr: 'worried', text: 'They got further than I wanted. We go again.' }],
    debrief: [
      { concept: 'credential-stuffing', icon: 'keyring', line: 'Leaked pairs from elsewhere, tried here. Some just work.', lens: 'Many IPs, many users, some first-try successes.', confused: 'Spraying guesses; stuffing uses real leaked pairs.' },
      { concept: 'impossible-travel', icon: 'globe', line: 'Two logins too far apart in too little time.', lens: 'A classic indicator of account compromise.' },
      { concept: 'mfa', icon: 'shield', line: 'A stolen password alone should never be enough.', lens: 'MFA is the main fix for credential stuffing.' },
    ],
  },
]
export default m
