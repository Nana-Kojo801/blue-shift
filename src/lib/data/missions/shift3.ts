/** Shift 3: The Human Layer. Harmattan stops knocking on ports and starts knocking on people. */
import type { Mission } from '$lib/mission/types'

const m: Mission[] = [
  {
    id: '3.1', shift: 3, title: 'Hold the Door', type: 'SCENE', pace: 'calm', view: ['D'], objectives: ['1.2', '2.2', '5.6'], place: 'lobby', bg: 'lobby',
    brief: [{ who: 'yaw', text: 'Side door, 9:20. A courier with his hands full. Your call.' }],
    stages: [
      {
        kind: 'choice', bg: 'lobby', prompt: 'Someone wants in.', cast: ['courier', 'yaw'],
        decisions: [
          {
            lead: [{ who: 'courier', text: 'Morning boss! Hands full, badge in my pocket. Hold the door?' }],
            options: [
              { label: 'Point him to reception to sign in', icon: 'badge', score: 1, concept: 'tailgating', effect: 'He leaves the boxes and goes', reply: [{ who: 'courier', text: 'Ah, no wahala. I will come back.' }, { who: 'yaw', text: 'He never came back. Interesting.' }] },
              { label: 'Hold it. He looks legit', icon: 'door', score: 0, concept: 'tailgating', effect: 'Camera later: him at the server-room door', reply: [{ who: 'yaw', expr: 'stern', text: 'Camera 4 has him trying the server-room door at 9:31.' }] },
              { label: 'Ask for his company name first', icon: 'user', score: 0.5, concept: 'impersonation', effect: 'He names a real courier firm', reply: [{ who: 'yaw', text: 'Anyone can say a name. Badges and sign-in are the check.' }] },
            ],
          },
        ],
      },
      {
        kind: 'slots', app: 'scene', prompt: 'Design the fix for the side entrance.',
        slots: [
          { id: 'door', label: 'Stop one badge letting two people in', accept: ['vest'], concept: 'access-vestibule', why: 'A vestibule lets one person through at a time.' },
          { id: 'see', label: 'Know who came through', accept: ['cam'], concept: 'video-surveillance', why: 'Cameras record entries for review.' },
          { id: 'rule', label: 'What staff should do', accept: ['policy'], concept: 'awareness', why: 'Staff are told: never hold secure doors.' },
          { id: 'guest', label: 'Deliveries', accept: ['recv'], concept: 'security-guard', why: 'A staffed receiving desk takes parcels outside the secure area.' },
        ],
        tiles: [
          { id: 'vest', text: 'Access control vestibule' }, { id: 'cam', text: 'Camera on the door' }, { id: 'policy', text: '"No holding doors" training' }, { id: 'recv', text: 'Staffed delivery desk' },
          { id: 'sign', text: 'Bigger "staff only" sign' }, { id: 'prop', text: 'Door stop for busy days' },
        ],
      },
    ],
    win: [{ who: 'yaw', expr: 'happy', text: 'Vestibule goes in next month. I will hold you to it.' }],
    debrief: [
      { concept: 'tailgating', icon: 'door', line: 'Kindness is the exploit. Politeness opens doors.', lens: 'Vestibules and badge policy stop tailgating.' },
      { concept: 'access-vestibule', icon: 'vestibule', line: 'Two doors; only one opens at a time.', lens: 'Formerly called a mantrap.' },
      { concept: 'impersonation', icon: 'user', line: 'A uniform and a box are a costume, not an identity.', lens: 'Verify through process, not appearance.' },
    ],
  },
  {
    id: '3.2', shift: 3, title: 'Line 4 Is Ringing', type: 'SCENE', pace: 'calm', view: ['D'], objectives: ['2.2', '5.6'], place: 'desk', bg: 'desk',
    brief: [{ who: 'grace', expr: 'worried', text: 'My assistant took a call from "the regulator". Here is the transcript.' }],
    stages: [
      {
        kind: 'spot', mode: 'doc', app: 'kasa', prompt: 'Flag every red flag in the call.',
        doc: {
          title: 'Call recording · Line 4', meta: '10:42 · caller ID: withheld',
          lines: [
            'Caller: "Good morning, this is [[Mr Owusu from the Central Payments Authority|pretext]]."',
            'Caller: "We have a [[compliance failure that closes you today|urgency]] unless we fix it now."',
            'Caller: "I need the [[login code we just sent to Grace\'s phone|mfa]]."',
            'Caller: "[[Do not involve your IT team|secret]], they caused this."',
            'Caller: "Our office is [[open until 5 if you prefer to call back|callback]]."',
            'Caller: "[[What is your manager\'s name again?|elicit]]"',
          ],
        },
        targets: [
          { id: 'pretext', label: 'Invented authority', bad: true, concept: 'pretexting', why: 'A believable role builds a pretext.' },
          { id: 'urgency', label: 'Manufactured urgency', bad: true, concept: 'vishing', why: 'Pressure stops people checking.' },
          { id: 'mfa', label: 'Asking for an MFA code', bad: true, concept: 'vishing', why: 'No real authority ever needs your code.' },
          { id: 'secret', label: 'Isolate the victim', bad: true, concept: 'impersonation', why: 'Cutting out IT removes the people who would spot it.' },
          { id: 'elicit', label: 'Fishing for names', bad: true, concept: 'pretexting', why: 'Small facts make the next call more convincing.' },
          { id: 'callback', label: 'Offer to call back', bad: false, concept: 'reporting-culture', why: 'Calling back on a known number is good practice, oddly offered here.' },
        ],
      },
      {
        kind: 'quiz', app: 'kasa', prompt: 'What should she have done?',
        questions: [
          { text: 'Best response to an unexpected call asking for a login code?', options: ['Hang up and call back on a number you look up yourself', 'Give the code if they know your name', 'Ask them to email instead', 'Give half the code'], answer: 0, concept: 'vishing', why: 'Verify out of band through a known number.' },
          { text: 'After the call, what should the assistant do?', options: ['Report it to security', 'Delete the call log', 'Keep it quiet to avoid trouble', 'Call the number back'], answer: 0, concept: 'reporting-culture', why: 'Reports let security warn everyone else.' },
        ],
      },
    ],
    win: [{ who: 'grace', text: 'She reported it within ten minutes. I am proud of her.' }],
    debrief: [
      { concept: 'vishing', icon: 'phone', line: 'Phone, authority, urgency, and an ask for a code.', lens: 'Voice phishing; verify by calling back on a known number.' },
      { concept: 'pretexting', icon: 'user', line: 'The story is the weapon.', lens: 'A pretext is the invented scenario behind the ask.' },
    ],
  },
  {
    id: '3.3', shift: 3, title: 'Gone Phishing', type: 'MAIL', pace: 'build', view: ['A', 'M'], objectives: ['5.6', '2.2'], place: 'office', bg: 'office',
    brief: [
      { who: 'efua', text: 'Approved phishing test. Signed off by Nii. Build the lure.' },
      { who: 'ines', expr: 'amused', text: 'Make it good. Bad phish teach nothing.' },
    ],
    stages: [
      {
        kind: 'slots', app: 'post', prompt: 'Assemble the simulated phish.', template: 'From: {sender}\nSubject: {subject}\n\n{hook}\n[ {link} ]',
        slots: [
          { id: 'sender', label: 'Sender', accept: ['s1'], concept: 'typosquatting', why: 'A one-letter lookalike of a trusted sender.' },
          { id: 'subject', label: 'Subject', accept: ['u1'], concept: 'phishing-campaign', why: 'Plausible and timely.' },
          { id: 'hook', label: 'Hook', accept: ['h1'], concept: 'brand-impersonation', why: 'Uses a real internal process for credibility.' },
          { id: 'link', label: 'Link', accept: ['l1'], concept: 'phishing-campaign', why: 'Lands on the training page, not a real credential form.' },
        ],
        tiles: [
          { id: 's1', text: 'payroll@sikarall.example' }, { id: 's2', text: 'prince@lottery.example' },
          { id: 'u1', text: 'December payslip ready' }, { id: 'u2', text: 'URGENT!!! ACT NOW!!!' },
          { id: 'h1', text: 'Your payslip is in the HR portal. Sign in to view it.' }, { id: 'h2', text: 'Dear sir, I am a prince.' },
          { id: 'l1', text: 'View payslip → training page' }, { id: 'l2', text: 'Download payslip.exe' },
        ],
      },
      {
        kind: 'quiz', app: 'post', prompt: 'Results are in: Finance 31%, Ops 12%, IT 4%.',
        questions: [
          { text: 'What should happen to people who clicked?', options: ['Short, immediate training, no blame', 'Public list of names', 'Lose network access', 'Nothing'], answer: 0, concept: 'awareness', why: 'Quick, kind training builds a reporting culture.' },
          { text: 'Which number matters most for next quarter?', options: ['How many people reported it', 'How many opened it', 'How long the email was', 'The time it was sent'], answer: 0, concept: 'awareness-metrics', why: 'Report rate shows people acting, not just avoiding.' },
          { text: 'Why get written approval before a phishing test?', options: ['It is an authorised simulation, not an attack', 'To get a bigger budget', 'Approval is optional', 'So IT can join in'], answer: 0, concept: 'phishing-campaign', why: 'Simulations must be sanctioned and scoped.' },
        ],
      },
    ],
    win: [{ who: 'efua', text: 'Finance gets training this week. Reports doubled already.' }],
    debrief: [
      { concept: 'phishing-campaign', icon: 'post', line: 'Simulated phish measure behaviour and teach, with permission.', lens: 'Campaigns: develop, execute, report, train.' },
      { concept: 'awareness-metrics', icon: 'chart', line: 'Report rate beats click rate as a goal.', lens: 'Track reporting, repeat clickers, and time to report.' },
    ],
  },
  {
    id: '3.4', shift: 3, title: 'Night Watch', type: 'MAP', pace: 'build', view: ['D', 'A'], objectives: ['1.2', '2.4'], place: 'campus', bg: 'campus',
    brief: [
      { who: 'yaw', expr: 'stern', text: 'The north wall is broken and the data hall is dark at night.' },
      { who: 'yaw', text: 'You have a budget. Spend it, then we send someone over the wall.' },
    ],
    stages: [
      { kind: 'campus', app: 'scene', prompt: 'Place controls, then run the intruder.', budget: 40000, win: 'detect-or-stop', concept: 'physical-control', hint: 'Cameras need light, or use IR. Fix the breach or cover it.' },
    ],
    win: [{ who: 'yaw', expr: 'happy', text: 'Caught him on camera before he reached the door. Good night\'s work.' }],
    debrief: [
      { concept: 'physical-control', icon: 'fence', line: 'Layer it: deter, detect, delay, respond.', lens: 'Bollards, fencing, lighting, sensors, guards, vestibules.' },
      { concept: 'lighting', icon: 'bulb', line: 'Light deters and lets cameras see.', lens: 'Lighting is a deterrent that supports detective controls.' },
      { concept: 'sensors', icon: 'sensor', line: 'Infrared, pressure, microwave, ultrasonic: each fits a place.', lens: 'Sensors detect presence in areas cameras miss.' },
    ],
  },
  {
    id: '3.5', shift: 3, title: 'Lost and Found', type: 'EDR', pace: 'calm', view: ['D'], objectives: ['2.2', '2.4', '4.1', '5.6'], place: 'lab', bg: 'lab',
    brief: [
      { who: 'selorm', expr: 'worried', text: 'I found a USB stick labelled "Salaries 2026" and… plugged it in.' },
      { who: 'efua', text: 'Unplug. Bring it to the lab. We detonate it safely.' },
    ],
    stages: [
      {
        kind: 'order', app: 'sentry', prompt: 'Handle the found stick, in order.', concept: 'sandboxing',
        steps: [
          { id: '1', text: 'Isolate Selorm\'s laptop from the network', icon: 'block' },
          { id: '2', text: 'Bring the stick to the lab, bagged', icon: 'usb' },
          { id: '3', text: 'Open it in an isolated sandbox', icon: 'sentry' },
          { id: '4', text: 'Watch what it does', icon: 'eye' },
          { id: '5', text: 'Block what it contacts; scan the laptop', icon: 'shield' },
        ],
        why: 'Contain first, then analyse in a sandbox, then remediate.',
      },
      {
        kind: 'quiz', app: 'sentry', prompt: 'In the sandbox, the stick starts typing commands by itself.',
        questions: [
          { text: 'The "USB stick" registers as a keyboard and types commands. What is it?', options: ['A malicious HID device', 'A normal flash drive', 'Ransomware', 'A logic bomb'], answer: 0, concept: 'removable-media', why: 'Rogue USB devices can pose as keyboards (HID).' },
          { text: 'Why use a sandbox?', options: ['Run untrusted code in isolation and watch it', 'Make it run faster', 'Remove the need for EDR', 'Encrypt it'], answer: 0, concept: 'sandboxing', why: 'Sandboxes contain and observe.' },
          { text: 'Which control would have stopped this on the laptop?', options: ['Block unknown USB devices by policy', 'A longer password', 'WPA3', 'A screen filter'], answer: 0, concept: 'hardening', why: 'Device control blocks unapproved USB.' },
        ],
      },
    ],
    win: [{ who: 'selorm', text: 'Found USB goes to security. Never into a laptop. Got it.' }],
    debrief: [
      { concept: 'removable-media', icon: 'usb', line: 'A dropped stick is bait. Curiosity is the exploit.', lens: 'Baiting with infected or HID devices.' },
      { concept: 'sandboxing', icon: 'sentry', line: 'Detonate in a box you can throw away.', lens: 'Sandboxing isolates untrusted code for analysis.' },
    ],
  },
  {
    id: '3.6', shift: 3, title: 'Lock the Mailroom', type: 'MAIL', pace: 'build', view: ['D'], objectives: ['4.5'], place: 'server', bg: 'server-room',
    brief: [
      { who: 'adaeze', text: 'Anyone can send mail "from" sikarail.example right now.' },
      { who: 'efua', text: 'Publish the records. Make spoofers bounce.' },
    ],
    stages: [
      {
        kind: 'slots', app: 'post', prompt: 'Build the DNS TXT records.', mono: true,
        template: 'sikarail.example  TXT  "v=spf1 {spf} {all}"\nsel1._domainkey   TXT  "v=DKIM1; k=rsa; p={dkim}"\n_dmarc            TXT  "v=DMARC1; p={policy}; rua={rua}"',
        slots: [
          { id: 'spf', label: 'Allowed senders', accept: ['inc'], concept: 'spf', why: 'SPF lists the servers allowed to send for the domain.' },
          { id: 'all', label: 'Everything else', accept: ['hard'], concept: 'spf', why: '-all says fail anything not listed.' },
          { id: 'dkim', label: 'DKIM key', accept: ['pub'], concept: 'dkim', why: 'Publish the public key; the private key signs.' },
          { id: 'policy', label: 'DMARC policy', accept: ['reject'], concept: 'dmarc', why: 'p=reject tells receivers to bounce failures.' },
          { id: 'rua', label: 'Reports', accept: ['mailto'], concept: 'dmarc', why: 'Aggregate reports show who sends as you.' },
        ],
        tiles: [
          { id: 'inc', text: 'include:mail.sikarail.example' }, { id: 'hard', text: '-all' }, { id: 'soft', text: '+all' },
          { id: 'pub', text: 'MIIBIjANBgkq…(public key)' }, { id: 'priv', text: '(private key)' },
          { id: 'reject', text: 'reject' }, { id: 'none', text: 'none' }, { id: 'mailto', text: 'mailto:dmarc@sikarail.example' },
        ],
      },
      {
        kind: 'quiz', app: 'post', prompt: 'Gateway check.',
        questions: [
          { text: 'A message signed by our DKIM key arrives altered in transit. What happens?', options: ['DKIM verification fails', 'SPF fails', 'Nothing; DKIM ignores content', 'DMARC is skipped'], answer: 0, concept: 'dkim', why: 'The signature covers headers and body.' },
          { text: 'Which device filters inbound mail for spam, malware and spoofing?', options: ['Email gateway', 'Load balancer', 'Jump server', 'Proxy'], answer: 0, concept: 'email-gateway', why: 'Secure email gateways inspect mail at the edge.' },
        ],
      },
    ],
    win: [{ who: 'adaeze', expr: 'happy', text: 'Test spoof bounced. DMARC reports already coming in.' }],
    debrief: [
      { concept: 'spf', icon: 'post', line: 'SPF: who may send for us.', lens: 'A DNS TXT record listing allowed servers.' },
      { concept: 'dkim', icon: 'cert', line: 'DKIM: a signature proving the mail was not changed.', lens: 'Public key published in DNS.' },
      { concept: 'dmarc', icon: 'shield', line: 'DMARC: what to do when SPF or DKIM fail, plus reports.', lens: 'none, quarantine, reject.' },
    ],
  },
  {
    id: '3.7', shift: 3, title: 'Clean Desk', type: 'AUDIT', pace: 'calm', view: ['D'], objectives: ['5.6', '5.1'], place: 'office', bg: 'office',
    brief: [{ who: 'efua', text: 'Lunch hour. Walk the floor and note what a visitor could see.' }],
    stages: [
      {
        kind: 'spot', mode: 'scene', bg: 'office', app: 'scene', prompt: 'Flag the clean-desk failures in this office.',
        targets: [
          { id: 'wb', label: 'VPN details on the whiteboard', x: 18, y: 30, bad: true, concept: 'opsec', why: 'Credentials on a wall are visible to every visitor.' },
          { id: 'scr', label: 'Unlocked screen, owner at lunch', x: 74, y: 52, bad: true, concept: 'situational-awareness', why: 'Lock the screen when you walk away.' },
          { id: 'cab', label: 'Unlocked drawer of HR files', x: 25, y: 78, bad: true, concept: 'data-classification', why: 'Sensitive paper must be locked away.' },
          { id: 'door', label: 'Office door left open', x: 92, y: 68, bad: true, concept: 'physical-control', why: 'An empty office with an open door invites browsing.' },
          { id: 'art', label: 'Kente artwork', x: 36, y: 27, bad: false, concept: 'opsec', why: 'Just art.' },
          { id: 'books', label: 'Binders on the shelf', x: 35, y: 58, bad: false, concept: 'opsec', why: 'Labelled reference binders, nothing sensitive showing.' },
        ],
      },
      {
        kind: 'spot', mode: 'scene', bg: 'canteen', app: 'scene', prompt: 'Now the canteen.',
        targets: [
          { id: 'lap', label: 'Laptop left open on a table', x: 33, y: 63, bad: true, concept: 'shoulder-surfing', why: 'Anyone walking past can read it, or take it.' },
          { id: 'ap', label: 'Wi-Fi access point', x: 71, y: 27, bad: false, concept: 'wireless-security', why: 'Our managed AP, mounted properly.' },
          { id: 'clock', label: 'Clock', x: 83, y: 25, bad: false, concept: 'opsec', why: 'Just a clock.' },
        ],
      },
      {
        kind: 'quiz', app: 'scene', prompt: 'Policy check.',
        questions: [
          { text: 'Which document tells staff what they may do with company devices and data?', options: ['Acceptable use policy', 'Incident response plan', 'SLA', 'Risk register'], answer: 0, concept: 'aup', why: 'The AUP sets acceptable behaviour.' },
          { text: 'Best way to stop passwords ending up on sticky notes?', options: ['A password manager', 'Shorter passwords', 'Monthly changes', 'One shared password'], answer: 0, concept: 'password-manager', why: 'Managers remember long, unique passwords for people.' },
        ],
      },
    ],
    win: [{ who: 'efua', text: 'Whiteboard wiped, VPN key rotated. Small things, big doors.' }],
    debrief: [
      { concept: 'opsec', icon: 'eye', line: 'What is visible is public. Treat it that way.', lens: 'Clean desk, locked screens, wiped whiteboards.' },
      { concept: 'aup', icon: 'file', line: 'The AUP turns habits into rules.', lens: 'Users acknowledge the AUP at onboarding.' },
      { concept: 'password-manager', icon: 'keyring', line: 'Long, unique passwords nobody has to remember.', lens: 'Removes the urge to write them down.' },
    ],
  },
  {
    id: '3.8', shift: 3, title: 'The Wire Transfer', type: 'BOSS', pace: 'frantic', view: ['D'], objectives: ['2.2', '5.6', '4.9'], place: 'office', bg: 'office', boss: true,
    meter: { label: 'Transfer not sent', unit: 'cedi', start: 480000, perSec: 1200, icon: 'cedi' },
    brief: [
      { who: 'grace', expr: 'worried', text: 'Nii just emailed: pay Accra Agri Supplies GH₵480,000 now. New bank details.' },
      { who: 'harmattan', text: 'Your CEO is very busy. Do not bother him.' },
      { who: 'efua', expr: 'stern', text: 'Freeze it. Prove it. Fast.' },
    ],
    stages: [
      {
        kind: 'mail', app: 'post', prompt: 'Check Grace\'s inbox. Find the fake, keep the real ones.',
        messages: [
          { id: 'b1', from: 'Nii Lamptey', addr: 'nii.lamptey@sikaraii.example', replyTo: 'nii.office@freemail.example', subject: 'Urgent: supplier payment today', body: ['Grace, pay Accra Agri Supplies GH₵480,000 today.', 'New account below. I am in meetings, do not call.'], attach: 'New_Bank_Details.pdf', auth: { spf: 'pass', dkim: 'none', dmarc: 'fail' }, verdict: 'phish', concept: 'bec', clue: 'sikaraii (two i\'s), Reply-To to free mail, "do not call".' },
          { id: 'b2', from: 'Accra Agri Supplies', addr: 'accounts@accra-agri.example', subject: 'Invoice 2211', body: ['Invoice attached, usual account, due in 30 days.'], auth: { spf: 'pass', dkim: 'pass', dmarc: 'pass' }, verdict: 'safe', concept: 'bec', clue: 'Real supplier, usual account, normal terms.' },
          { id: 'b3', from: 'Nii Lamptey', addr: 'nii.lamptey@sikarail.example', subject: 'Board pack', body: ['Draft board pack for Thursday.'], auth: { spf: 'pass', dkim: 'pass', dmarc: 'pass' }, verdict: 'safe', concept: 'metadata', clue: 'Real domain, all checks pass, no money ask.' },
          { id: 'b4', from: 'Accra Agri Supplies', addr: 'accounts@accra-agri-gh.example', subject: 'RE: bank change confirmed', body: ['Confirming our new bank details as Nii requested.'], auth: { spf: 'pass', dkim: 'none', dmarc: 'none' }, verdict: 'phish', concept: 'typosquatting', clue: 'Lookalike supplier domain backing up the fake.', late: true },
        ],
      },
      {
        kind: 'choice', bg: 'office', prompt: 'Grace is waiting.', cast: ['grace', 'nii'],
        decisions: [
          {
            lead: [{ who: 'grace', expr: 'worried', text: 'If it is real and I delay, Nii will be furious.' }],
            options: [
              { label: 'Call Nii on his known mobile', icon: 'phone', score: 1, concept: 'bec', effect: 'Nii: "I sent nothing."', reply: [{ who: 'nii', expr: 'stern', text: 'I sent nothing. Stop that payment.' }] },
              { label: 'Reply to the email to confirm', icon: 'post', score: 0, concept: 'bec', effect: 'The attacker confirms, of course', reply: [{ who: 'harmattan', text: 'Yes Grace, confirmed. Please hurry.' }] },
              { label: 'Pay half now, half later', icon: 'cedi', score: 0, concept: 'bec', effect: 'GH₵240,000 gone', reply: [{ who: 'grace', expr: 'worried', text: 'Half is still a quarter of a million cedis.' }] },
            ],
          },
          {
            lead: [{ who: 'nii', expr: 'worried', text: 'What now?' }],
            options: [
              { label: 'Freeze the payment, report to the bank, preserve the emails', icon: 'shield', score: 1, concept: 'metadata', effect: 'Headers kept as evidence', reply: [{ who: 'efua', text: 'Headers saved. The bank has the account flagged.' }] },
              { label: 'Delete the fake emails', icon: 'trash', score: 0, concept: 'metadata', effect: 'Evidence lost', reply: [{ who: 'efua', expr: 'stern', text: 'Those headers were our evidence.' }] },
            ],
          },
        ],
      },
    ],
    win: [{ who: 'grace', expr: 'relief', text: 'Not one cedi left. I owe you lunch for a month.' }],
    lose: [{ who: 'grace', expr: 'worried', text: 'Money moved. We go again, faster.' }],
    debrief: [
      { concept: 'bec', icon: 'cedi', line: 'A trusted name, new bank details, urgency, and "do not call".', lens: 'Verify payment changes out of band on a known number.' },
      { concept: 'typosquatting', icon: 'globe', line: 'sikaraii, accra-agri-gh: close enough to pass a glance.', lens: 'Compare the real address, not the display name.' },
      { concept: 'metadata', icon: 'file', line: 'Headers show the true path and Reply-To.', lens: 'Email metadata is evidence; preserve it.' },
    ],
  },
]
export default m
