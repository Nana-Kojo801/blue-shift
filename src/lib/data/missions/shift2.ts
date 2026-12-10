/** Shift 2: Dust on the Wire. Networks; Inès finds an open door, so does Harmattan. */
import type { Mission } from '$lib/mission/types'

const WEB = '198.51.100.10'
const m: Mission[] = [
  {
    id: '2.1', shift: 2, title: 'Draw the Line', type: 'NET', pace: 'build', view: ['D', 'A'], objectives: ['3.2', '2.5', '3.1'], place: 'server', bg: 'server-room',
    brief: [
      { who: 'kwame', text: 'Our network is flat. Everything can talk to everything.' },
      { who: 'efua', expr: 'stern', text: 'Then one infected laptop can reach the card database. Fix it.' },
    ],
    stages: [
      {
        kind: 'sort', app: 'relay', prompt: 'Put each system in the right zone.',
        bins: [
          { id: 'dmz', label: 'Screened subnet', icon: 'globe', tone: 'amber', sub: 'public-facing' },
          { id: 'lan', label: 'Staff LAN', icon: 'user', tone: 'jade' },
          { id: 'mgmt', label: 'Management', icon: 'lock', tone: 'coral', sub: 'admins only' },
          { id: 'pay', label: 'Payments', icon: 'cedi', tone: 'cyan', sub: 'isolated' },
        ],
        items: [
          { id: 'a', text: 'Customer web portal', icon: 'globe', bin: 'dmz', concept: 'screened-subnet', why: 'Internet-facing servers live in the screened subnet.' },
          { id: 'b', text: 'Mail relay', icon: 'post', bin: 'dmz', concept: 'screened-subnet', why: 'It talks to the internet.' },
          { id: 'c', text: 'Staff laptops', icon: 'laptop', bin: 'lan', concept: 'segmentation', why: 'Ordinary user devices.' },
          { id: 'd', text: 'Office printers', icon: 'file', bin: 'lan', concept: 'segmentation', why: 'User-facing devices.' },
          { id: 'e', text: 'Jump server', icon: 'route', bin: 'mgmt', concept: 'jump-server', why: 'Admins pass through it to manage servers.' },
          { id: 'f', text: 'Switch admin consoles', icon: 'network', bin: 'mgmt', concept: 'segmentation', why: 'Management interfaces stay off the user LAN.' },
          { id: 'g', text: 'Card database', icon: 'database', bin: 'pay', concept: 'isolation', why: 'The crown jewels get their own zone.' },
          { id: 'h', text: 'Payments switch', icon: 'cedi', bin: 'pay', concept: 'isolation', why: 'Payment systems are isolated.' },
        ],
      },
      {
        kind: 'graph', mode: 'contain', app: 'relay', prompt: 'Now you are the worm. Then stop it: isolate hosts to save the payments zone.', concept: 'segmentation', speed: 2600,
        hint: 'Cut the hosts that bridge the LAN to the payments zone, not the far edges.',
        start: 'lt1',
        nodes: [
          { id: 'lt1', label: 'Laptop 17', icon: 'laptop', x: 12, y: 30, tag: 'LAN' },
          { id: 'lt2', label: 'Laptop 22', icon: 'laptop', x: 12, y: 70, tag: 'LAN' },
          { id: 'fs', label: 'File server', icon: 'server', x: 34, y: 50, tag: 'LAN' },
          { id: 'pr', label: 'Printer', icon: 'file', x: 34, y: 15, tag: 'LAN' },
          { id: 'app', label: 'App server', icon: 'server', x: 56, y: 35, tag: 'LAN' },
          { id: 'jmp', label: 'Jump server', icon: 'route', x: 56, y: 75, tag: 'MGMT' },
          { id: 'sw', label: 'Payments switch', icon: 'cedi', x: 80, y: 30, tag: 'PAY', critical: true },
          { id: 'db', label: 'Card database', icon: 'database', x: 86, y: 70, tag: 'PAY', critical: true },
        ],
        edges: [['lt1', 'fs'], ['lt2', 'fs'], ['lt1', 'pr'], ['fs', 'app'], ['fs', 'jmp'], ['app', 'sw'], ['jmp', 'db'], ['sw', 'db']],
      },
      {
        kind: 'quiz', app: 'relay', prompt: 'Place the appliances.',
        questions: [
          { text: 'You want a device that can block attacks automatically. Where must it sit?', options: ['Inline, in the traffic path', 'On a tap or SPAN port', 'In the management zone only', 'Anywhere with a log feed'], answer: 0, concept: 'inline-tap', why: 'Only inline devices can block; taps only watch.' },
          { text: 'Which device detects and alerts, but does not block?', options: ['IDS', 'IPS', 'NGFW', 'WAF'], answer: 0, concept: 'ids-ips', why: 'IDS detects; IPS prevents.' },
          { text: 'Three web servers share the portal traffic. Which device spreads it?', options: ['Load balancer', 'Proxy', 'Jump server', 'Tap'], answer: 0, concept: 'load-balancer', why: 'Load balancers spread requests and survive a server failing.' },
          { text: 'Network paths are changed from one central controller, in software. What is this?', options: ['SDN', 'SD-WAN', 'VLAN trunking', 'Air gap'], answer: 0, concept: 'sdn', why: 'Software-defined networking separates control from hardware.' },
        ],
      },
    ],
    win: [{ who: 'kwame', expr: 'relief', text: 'The worm hit a wall. I like walls now.' }],
    debrief: [
      { concept: 'segmentation', icon: 'network', line: 'Zones turn one infection into one problem, not every problem.', lens: 'Segmentation limits lateral movement.' },
      { concept: 'screened-subnet', icon: 'globe', line: 'Public servers sit between the internet and the inside.', lens: 'Formerly called the DMZ.' },
      { concept: 'inline-tap', icon: 'flow', line: 'To block, you must be in the path.', lens: 'IPS inline; IDS on a tap.', confused: 'IDS alerts, IPS blocks.' },
    ],
  },
  {
    id: '2.2', shift: 2, title: 'Rules of the Road', type: 'FW', pace: 'build', view: ['D'], objectives: ['4.5', '3.2'], place: 'server', bg: 'server-room',
    brief: [
      { who: 'kwame', expr: 'worried', text: 'I added an "allow all" rule during testing. It is still there.' },
      { who: 'efua', text: 'Rules run top to bottom. Make the list say what we mean.' },
    ],
    stages: [
      {
        kind: 'firewall', app: 'gatekeeper', prompt: 'Order and trim the rules until every flow does the right thing.', concept: 'rule-order',
        hint: 'A broad allow near the top beats every rule below it.',
        rules: [
          { id: 'r1', action: 'allow', proto: 'any', src: 'any', dst: 'any', dport: 'any', comment: 'TEMP testing (Kwame)' },
          { id: 'r2', action: 'allow', proto: 'tcp', src: 'WAN', dst: 'DMZ', dport: 443, comment: 'Customer portal' },
          { id: 'r3', action: 'allow', proto: 'tcp', src: 'MGMT', dst: 'DMZ', dport: 22, comment: 'Admin SSH' },
        ],
        palette: [
          { id: 'p1', action: 'allow', proto: 'tcp', src: 'LAN', dst: 'DMZ', dport: 443, comment: 'Staff to portal' },
          { id: 'p2', action: 'allow', proto: 'tcp', src: 'WAN', dst: 'MGMT', dport: 3389, comment: 'Remote desktop' },
        ],
        flows: [
          { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '192.0.2.30', dstZone: 'DMZ', dstIp: WEB, dport: 443 }, want: 'allow', label: 'Customer HTTPS', w: 2 },
          { p: { proto: 'tcp', srcZone: 'LAN', srcIp: '10.10.31.44', dstZone: 'DMZ', dstIp: WEB, dport: 443 }, want: 'allow', label: 'Staff HTTPS', w: 1 },
          { p: { proto: 'tcp', srcZone: 'MGMT', srcIp: '10.99.0.5', dstZone: 'DMZ', dstIp: WEB, dport: 22 }, want: 'allow', label: 'Admin SSH', w: 1 },
          { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '203.0.113.9', dstZone: 'DMZ', dstIp: WEB, dport: 22 }, want: 'deny', label: 'SSH from internet', evil: true, w: 2 },
          { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '203.0.113.9', dstZone: 'MGMT', dstIp: '10.99.0.5', dport: 3389 }, want: 'deny', label: 'RDP from internet', evil: true, w: 2 },
          { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '203.0.113.9', dstZone: 'LAN', dstIp: '10.10.31.44', dport: 445 }, want: 'deny', label: 'File sharing from internet', evil: true, w: 2 },
        ],
      },
      {
        kind: 'quiz', app: 'gatekeeper', prompt: 'Firewall calls.',
        questions: [
          { text: 'No rule matches a packet. What happens on a well-built firewall?', options: ['Implicit deny drops it', 'It is allowed and logged', 'It goes to the IPS', 'It is sent back to the source'], answer: 0, concept: 'implicit-deny', why: 'Anything not explicitly allowed is denied.' },
          { text: 'A firewall that only sees IPs and ports works at which layer?', options: ['Layer 4', 'Layer 7', 'Layer 2', 'Layer 1'], answer: 0, concept: 'layer4-7', why: 'Ports and addresses are layer 3–4.' },
          { text: 'Which firewall can tell a chat app from web browsing on the same port?', options: ['NGFW (application-aware)', 'Stateless packet filter', 'Layer 4 firewall', 'Host firewall with no rules'], answer: 0, concept: 'ngfw', why: 'NGFWs inspect applications at layer 7.' },
        ],
      },
    ],
    win: [{ who: 'kwame', text: 'Allow-all is gone. I feel lighter.' }],
    debrief: [
      { concept: 'rule-order', icon: 'gatekeeper', line: 'First match wins. Specific rules go above broad ones.', lens: 'A broad allow placed high overrides everything under it.' },
      { concept: 'implicit-deny', icon: 'block', line: 'If no rule allows it, it is dropped.', lens: 'Default deny is best practice.' },
      { concept: 'ngfw', icon: 'shield', line: 'Next-gen firewalls understand applications, not just ports.', lens: 'Layer 7 awareness.', confused: 'A WAF protects web apps specifically.' },
    ],
  },
  {
    id: '2.3', shift: 2, title: 'Know Thyself', type: 'PEN', pace: 'calm', view: ['A'], objectives: ['5.5', '2.2', '4.3'], place: 'lab', bg: 'board',
    brief: [
      { who: 'ines', expr: 'amused', text: 'Inès Diallo, Baobab Red. Efua hired us to break in, politely.' },
      { who: 'ines', text: 'Shadow me. First we look, without touching.' },
    ],
    stages: [
      {
        kind: 'spot', mode: 'doc', app: 'scene', prompt: 'Pin every public find that opens a door.',
        hint: 'Look for product names, hostnames, staff details and leaked accounts.',
        doc: {
          title: 'OSINT notes · SikaRail', meta: 'Sources: careers page, certificate logs, staff page, breach forum',
          lines: [
            'Careers: "Network engineer. Must know our [[NightGate VPN 9.1|vpn]] appliance."',
            'Careers: Office is open [[Monday to Friday, 8 to 6|hours]].',
            'Certificate log: [[legacy-vpn.sikarail.example|ct]] issued 2019, still live.',
            'Staff page: [[Kwame Boateng, Systems Admin, kwame.boateng@|staff]]',
            'Staff page: Our values are [[trust, speed and care|values]].',
            'Breach forum: [[212 sikarail.example accounts with passwords|dump]]',
            'Kwame\'s public post: "[[RDP finally works from home!|rdp]]"',
          ],
        },
        targets: [
          { id: 'vpn', label: 'VPN product and version', bad: true, concept: 'osint', why: 'Now we know which advisories to check.' },
          { id: 'ct', label: 'Forgotten subdomain', bad: true, concept: 'osint', why: 'Old hosts are often unpatched.' },
          { id: 'staff', label: 'Admin name and email format', bad: true, concept: 'passive-recon', why: 'A target for phishing, and the username pattern.' },
          { id: 'dump', label: 'Breach dump', bad: true, concept: 'credential-stuffing', why: 'Reused passwords may still work.' },
          { id: 'rdp', label: 'Remote desktop exposed', bad: true, concept: 'passive-recon', why: 'An open admin service on the internet.' },
          { id: 'hours', label: 'Opening hours', bad: false, concept: 'osint', why: 'Harmless on its own.' },
          { id: 'values', label: 'Company values', bad: false, concept: 'osint', why: 'No security value.' },
        ],
      },
      {
        kind: 'sort', app: 'scene', prompt: 'Passive or active? Active steps need the signed scope first.',
        bins: [
          { id: 'p', label: 'Passive', icon: 'eye', tone: 'cyan', sub: 'no contact' },
          { id: 'a', label: 'Active', icon: 'target', tone: 'coral', sub: 'touches the target' },
        ],
        items: [
          { id: '1', text: 'Read job adverts', bin: 'p', concept: 'passive-recon', why: 'Public info, no contact.' },
          { id: '2', text: 'Search certificate logs', bin: 'p', concept: 'passive-recon', why: 'Third-party data.' },
          { id: '3', text: 'Port-scan the VPN host', bin: 'a', concept: 'active-recon', why: 'Packets hit their system.' },
          { id: '4', text: 'WHOIS lookup', bin: 'p', concept: 'passive-recon', why: 'Public registry.' },
          { id: '5', text: 'Grab service banners', bin: 'a', concept: 'active-recon', why: 'You connect to their service.' },
          { id: '6', text: 'Run a vulnerability scan', bin: 'a', concept: 'active-recon', why: 'Direct probing.' },
          { id: '7', text: 'Read staff social posts', bin: 'p', concept: 'passive-recon', why: 'No contact with systems.' },
        ],
      },
    ],
    win: [{ who: 'ines', expr: 'smug', text: 'Five doors before lunch. Your attack surface is chatty.' }],
    debrief: [
      { concept: 'passive-recon', icon: 'eye', line: 'Learn everything you can without touching the target.', lens: 'Job posts, WHOIS, certificate logs: passive.' },
      { concept: 'active-recon', icon: 'target', line: 'Scans and probes touch the target and can be detected.', lens: 'Active recon needs authorisation in the RoE.' },
      { concept: 'osint', icon: 'search', line: 'What you publish, attackers read.', lens: 'Open-source intelligence feeds threat assessments.' },
    ],
  },
  {
    id: '2.4', shift: 2, title: 'Ports of Call', type: 'NET', pace: 'build', view: ['A', 'D'], objectives: ['4.5', '2.4'], place: 'server', bg: 'server-room',
    brief: [
      { who: 'ines', text: 'Sit at my sniffer. Watch what crosses your network in clear text.' },
      { who: 'kwame', expr: 'panic', text: 'Is that my admin password on her screen?' },
    ],
    stages: [
      {
        kind: 'quiz', app: 'relay', prompt: 'Attacker seat: read the wire.',
        questions: [
          { text: 'You read Kwame\'s password straight off the wire. Which protocol was he using?', options: ['Telnet', 'SSH', 'HTTPS', 'SFTP'], answer: 0, concept: 'secure-protocols', why: 'Telnet sends everything, passwords included, in clear text.' },
          { text: 'You sit between his laptop and the switch, relaying traffic. What is this position called?', options: ['On-path', 'Pivot', 'Honeypot', 'Jump host'], answer: 0, concept: 'on-path', why: 'On-path attackers can read or change traffic in transit.' },
        ],
      },
      {
        kind: 'slots', app: 'relay', prompt: 'Defender seat: replace each legacy service.', mono: true,
        hint: 'Most secure versions add an S or move to SSH.',
        slots: [
          { id: 'telnet', label: 'Telnet · 23', accept: ['ssh'], concept: 'secure-protocols', why: 'SSH on 22 encrypts remote shells.' },
          { id: 'ftp', label: 'FTP · 21', accept: ['sftp', 'ftps'], concept: 'secure-protocols', why: 'SFTP (22) or FTPS (990).' },
          { id: 'http', label: 'HTTP · 80', accept: ['https'], concept: 'secure-protocols', why: 'HTTPS on 443.' },
          { id: 'snmp', label: 'SNMPv1 · 161', accept: ['snmpv3'], concept: 'secure-protocols', why: 'SNMPv3 adds authentication and encryption.' },
          { id: 'ldap', label: 'LDAP · 389', accept: ['ldaps'], concept: 'ldap', why: 'LDAPS on 636.' },
          { id: 'pop', label: 'POP3 · 110', accept: ['pop3s'], concept: 'secure-protocols', why: 'POP3S on 995.' },
        ],
        tiles: [
          { id: 'ssh', text: 'SSH · 22' }, { id: 'sftp', text: 'SFTP · 22' }, { id: 'https', text: 'HTTPS · 443' }, { id: 'snmpv3', text: 'SNMPv3 · 161' },
          { id: 'ldaps', text: 'LDAPS · 636' }, { id: 'pop3s', text: 'POP3S · 995' }, { id: 'ftps', text: 'FTPS · 990' }, { id: 'rdp', text: 'RDP · 3389' }, { id: 'tftp', text: 'TFTP · 69' },
        ],
      },
    ],
    win: [{ who: 'ines', expr: 'amused', text: 'My sniffer just shows noise now. Rude, but correct.' }],
    debrief: [
      { concept: 'secure-protocols', icon: 'lock', line: 'Old protocols talk in clear text. Use the encrypted version.', lens: 'Know the ports: SSH 22, HTTPS 443, LDAPS 636, SFTP 22, FTPS 990.' },
      { concept: 'on-path', icon: 'route', line: 'Anyone in the middle reads clear text.', lens: 'Encryption in transit defeats on-path sniffing.' },
    ],
  },
  {
    id: '2.5', shift: 2, title: 'Signal Strength', type: 'NET', pace: 'build', view: ['D'], objectives: ['4.1', '3.2', '2.4'], place: 'canteen', bg: 'canteen',
    brief: [
      { who: 'yaw', text: 'Staff say the Wi-Fi in the canteen drops. And there is a new network name.' },
      { who: 'efua', text: 'Configure it properly, then find the stranger.' },
    ],
    stages: [
      {
        kind: 'slots', app: 'relay', prompt: 'Build the staff Wi-Fi.',
        slots: [
          { id: 'plan', label: 'Before placing access points', accept: ['survey'], concept: 'site-survey', why: 'A site survey and heat map show where coverage is weak.' },
          { id: 'enc', label: 'Security mode', accept: ['wpa3'], concept: 'wpa3', why: 'WPA3 uses SAE and resists offline guessing.' },
          { id: 'nac', label: 'Who may join', accept: ['dot1x'], concept: '802.1x', why: 'Each user authenticates before joining.' },
          { id: 'aaa', label: 'Authentication server', accept: ['radius'], concept: 'radius', why: 'RADIUS checks the credentials for 802.1X.' },
        ],
        tiles: [
          { id: 'survey', text: 'Site survey and heat map' }, { id: 'wpa3', text: 'WPA3-Enterprise' }, { id: 'dot1x', text: '802.1X (EAP)' }, { id: 'radius', text: 'RADIUS server' },
          { id: 'wep', text: 'WEP' }, { id: 'psk', text: 'One shared password' }, { id: 'wps', text: 'WPS push button' }, { id: 'more', text: 'Buy more access points' },
        ],
      },
      {
        kind: 'spot', mode: 'doc', app: 'relay', prompt: 'Flag the evil twin in the scan.',
        doc: {
          title: 'Wi-Fi scan · canteen', meta: 'SSID · hardware · security · signal',
          lines: [
            '[[SikaRail-Staff · SikaNet AP · WPA3-Ent · -61 dBm|real1]]',
            '[[SikaRail-Staff · unknown hardware · Open · -32 dBm|twin]]',
            '[[SikaRail-Guest · SikaNet AP · captive portal · -58 dBm|guest]]',
            '[[Chop-Bar-Free · consumer router · WPA2 · -80 dBm|neighbour]]',
          ],
        },
        targets: [
          { id: 'twin', label: 'Evil twin', bad: true, concept: 'evil-twin', why: 'Same name, different hardware, no encryption, suspiciously strong.' },
          { id: 'real1', label: 'Real staff AP', bad: false, concept: 'wpa3', why: 'Our hardware, WPA3-Enterprise.' },
          { id: 'guest', label: 'Guest network', bad: false, concept: 'wireless-security', why: 'Expected guest network.' },
          { id: 'neighbour', label: 'Neighbouring café', bad: false, concept: 'wireless-attack', why: 'Weak signal from next door; not ours, not a threat.' },
        ],
      },
    ],
    win: [{ who: 'yaw', expr: 'happy', text: 'Found the little box under the canteen bench. Bagged it.' }],
    debrief: [
      { concept: 'evil-twin', icon: 'wifi', line: 'Same name, wrong hardware, often open and loud.', lens: 'An evil twin imitates a real SSID to capture traffic.' },
      { concept: 'wpa3', icon: 'lock', line: 'WPA3 with 802.1X: every person, their own login.', lens: 'SAE replaces the WPA2 pre-shared key handshake.' },
      { concept: 'site-survey', icon: 'map', line: 'Measure before you mount.', lens: 'Heat maps show coverage and rogue signals.' },
    ],
  },
  {
    id: '2.6', shift: 2, title: 'Café Office', type: 'NET', pace: 'calm', view: ['D'], objectives: ['3.2', '1.2'], place: 'cafe', bg: 'cafe',
    brief: [
      { who: 'adaeze', text: 'I code better in Osu with coffee. The network is not my problem.' },
      { who: 'efua', text: 'It is ours. Every request gets checked, wherever she is.' },
    ],
    stages: [
      {
        kind: 'order', app: 'relay', prompt: 'Trace Adaeze\'s request through Zero Trust.', concept: 'zero-trust',
        steps: [
          { id: '1', text: 'Adaeze requests the code repository', icon: 'laptop' },
          { id: '2', text: 'The policy enforcement point intercepts it', icon: 'gatekeeper' },
          { id: '3', text: 'The policy engine weighs identity, device and location', icon: 'gear' },
          { id: '4', text: 'The policy administrator tells the PEP to open a session', icon: 'keyring' },
          { id: '5', text: 'Access granted to that one resource', icon: 'unlock' },
        ],
        why: 'Never trust, always verify: decide per request, then enforce.',
      },
      {
        kind: 'sort', app: 'relay', prompt: 'Control plane or data plane?',
        bins: [
          { id: 'c', label: 'Control plane', icon: 'gear', tone: 'amber', sub: 'decides' },
          { id: 'd', label: 'Data plane', icon: 'flow', tone: 'cyan', sub: 'carries' },
        ],
        items: [
          { id: 'a', text: 'Policy engine', bin: 'c', concept: 'policy-engine', why: 'It makes the decision.' },
          { id: 'b', text: 'Policy administrator', bin: 'c', concept: 'zero-trust', why: 'It sets up the decision.' },
          { id: 'e', text: 'Adaptive identity', bin: 'c', concept: 'adaptive-identity', why: 'Context feeds the decision.' },
          { id: 'f', text: 'Policy enforcement point', bin: 'd', concept: 'pep', why: 'It enforces in the traffic path.' },
          { id: 'g', text: 'Implicit trust zone', bin: 'd', concept: 'implicit-trust-zone', why: 'The area behind the PEP.' },
          { id: 'h', text: 'Subject or system', bin: 'd', concept: 'zero-trust', why: 'The user or device making requests.' },
        ],
      },
      {
        kind: 'quiz', app: 'relay', prompt: 'Remote access calls.',
        questions: [
          { text: 'Security services delivered from the cloud close to each remote user is:', options: ['SASE', 'SD-WAN only', 'A jump server', 'A screened subnet'], answer: 0, concept: 'sase', why: 'Secure Access Service Edge.' },
          { text: 'Which builds a site-to-site tunnel at the network layer?', options: ['IPsec', 'TLS', 'SSH', 'HTTP'], answer: 0, concept: 'ipsec', why: 'IPsec protects IP packets; TLS VPNs work higher up.' },
          { text: 'Branches choose between broadband and 4G links automatically, managed centrally. What is this?', options: ['SD-WAN', 'SDN', 'NAC', 'VLAN'], answer: 0, concept: 'sd-wan', why: 'Software-defined WAN manages links between sites.' },
        ],
      },
    ],
    win: [{ who: 'adaeze', expr: 'happy', text: 'Fine. It is fast and I did not notice it. That is a compliment.' }],
    debrief: [
      { concept: 'zero-trust', icon: 'shield', line: 'No free pass for being "inside". Every request is checked.', lens: 'Control plane decides; data plane enforces.' },
      { concept: 'pep', icon: 'gatekeeper', line: 'The PEP is the gate. The policy engine is the judge.', lens: 'PEP sits in the data plane.', confused: 'Policy engine and administrator are control plane.' },
      { concept: 'sase', icon: 'cloud', line: 'Security follows the user, from the cloud.', lens: 'SASE combines SD-WAN with cloud security services.' },
    ],
  },
  {
    id: '2.7', shift: 2, title: 'Harmattan Rising', type: 'BOSS', pace: 'frantic', view: ['D'], objectives: ['2.4', '4.4', '4.5', '3.2'], place: 'noc', bg: 'noc', boss: true,
    meter: { label: 'Payments online', unit: 'pct', start: 100, perSec: 0.18, icon: 'power' },
    brief: [
      { who: 'kwame', expr: 'panic', text: 'Traffic just went vertical. The portal is crawling.' },
      { who: 'harmattan', text: 'Watch the storm. Not what walks in behind it.' },
      { who: 'efua', expr: 'stern', text: 'Read the flows. The flood is the cover.' },
    ],
    stages: [
      {
        kind: 'siem', scenario: 'flood', app: 'lantern', prompt: 'Read NetFlow. Find the flood, then the thing hiding in it.',
        questions: [
          { text: 'Small spoofed DNS queries trigger huge replies to us from open resolvers. What is this?', options: ['Amplified (reflected) DDoS', 'DNS poisoning', 'Evil twin', 'Brute force'], answer: 0, concept: 'amplified-ddos', why: 'Reflection hides the source; amplification multiplies the volume.' },
          { text: 'Inside the flood, one source keeps trying port 3389 on a management host. What matters most?', options: ['The RDP attempts: that is the real attack', 'The flood volume only', 'The DNS replies', 'Nothing: it is noise'], answer: 0, concept: 'netflow', why: 'Floods are often cover for a targeted intrusion.' },
        ],
        action: { label: 'Turn on upstream scrubbing', concept: 'ddos' },
      },
      {
        kind: 'firewall', app: 'gatekeeper', prompt: 'Close the exposed RDP. Admins come in through the VPN and the jump server.', concept: 'jump-server',
        hint: 'Disable the internet RDP rule, then allow VPN and jump-server traffic.',
        rules: [
          { id: 'r1', action: 'allow', proto: 'tcp', src: 'WAN', dst: 'DMZ', dport: 443, comment: 'Customer portal' },
          { id: 'r2', action: 'allow', proto: 'tcp', src: 'WAN', dst: 'MGMT', dport: 3389, comment: 'Kwame remote admin' },
        ],
        palette: [
          { id: 'p1', action: 'allow', proto: 'udp', src: 'WAN', dst: 'DMZ', dport: 4500, comment: 'VPN concentrator (IPsec)' },
          { id: 'p2', action: 'allow', proto: 'tcp', src: 'DMZ', dst: 'MGMT', dport: 22, comment: 'VPN to jump server' },
          { id: 'p3', action: 'allow', proto: 'any', src: 'WAN', dst: 'MGMT', dport: 'any', comment: 'Admins from anywhere' },
        ],
        flows: [
          { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '203.0.113.66', dstZone: 'MGMT', dstIp: '10.99.0.5', dport: 3389 }, want: 'deny', label: 'Harmattan RDP', evil: true, w: 4 },
          { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '192.0.2.30', dstZone: 'DMZ', dstIp: WEB, dport: 443 }, want: 'allow', label: 'Customer HTTPS', w: 2 },
          { p: { proto: 'udp', srcZone: 'WAN', srcIp: '192.0.2.80', dstZone: 'DMZ', dstIp: WEB, dport: 4500 }, want: 'allow', label: 'Kwame\'s VPN', w: 1 },
          { p: { proto: 'tcp', srcZone: 'DMZ', srcIp: WEB, dstZone: 'MGMT', dstIp: '10.99.0.5', dport: 22 }, want: 'allow', label: 'VPN to jump server', w: 1 },
        ],
      },
    ],
    win: [
      { who: 'efua', text: 'Flood scrubbed, door shut. They wanted RDP all along.' },
      { who: 'kwame', expr: 'relief', text: 'I am never exposing RDP again.' },
    ],
    lose: [{ who: 'efua', expr: 'worried', text: 'They got a foothold attempt through. Go again.' }],
    debrief: [
      { concept: 'amplified-ddos', icon: 'bolt', line: 'Small spoofed requests, huge replies aimed at you.', lens: 'Reflected and amplified DDoS often uses DNS or NTP.' },
      { concept: 'netflow', icon: 'flow', line: 'Flow data shows who talked to whom, even in a flood.', lens: 'NetFlow is metadata, not full packets.' },
      { concept: 'jump-server', icon: 'route', line: 'Admins enter through one hardened, logged door.', lens: 'VPN plus jump server instead of internet-facing RDP.' },
    ],
  },
]
export default m
