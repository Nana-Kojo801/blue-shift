# Blue Shift: game design

> **Tagline:** *One analyst. Every side of the breach.*
> A story-driven security sim. You learn Security+ (SY0-701) by doing the job: defending, attacking, and deciding.

---

## 1. Premise

**SikaRail** ("sika" is Twi for money) is a fast-growing payments company in Accra, Ghana. It is the invisible rail that mobile-money wallets, market traders and small banks use to move cedis around West Africa. It has 140 staff, a new campus near the Spintex Road, a data centre in the back lot, and until today no dedicated security analyst.

You are that analyst. **Efua Mensah**, the new Head of Security, hired you. Your first week is meant to be onboarding. Then a crime group the industry calls **Harmattan** picks SikaRail as its next target. Like the dusty seasonal wind, their campaigns blow in from nowhere, cover everything, and leave everyone coughing.

Across nine **Shifts** (chapters) you go from resetting passwords to running a full incident response, a penetration test, an audit, and finally a board-level crisis. Along the way you work out who Harmattan really are, who on the inside is helping them, and why a nation-state crew is hiding in their shadow.

**The "shift" in Blue Shift** is both your work shift and a shift in perspective. Some missions put you in the **Defender** seat (blue), some in the **Attacker** seat (red, always authorised and simulated), and some in the **Manager** seat (GRC, risk, the board). Each mission's perspective shows as a colour band on its card: cyan, coral or amber.

### Setting
- **The Office (hub):** 9th floor, open plan, floor-to-ceiling windows over Accra. A glass server room, a meeting room, Efua's office, the canteen ("Auntie Akos's kitchen"), the security desk, and the stairwell down to the campus.
- **The Campus:** main office block, data-centre building, car park, loading dock, guard hut, a perimeter wall with a crumbling section, side pedestrian gate.
- **Time:** the in-game clock moves from morning to night across a shift. Coworkers arrive, take lunch and go home. Dusk is the signature look. The power sometimes goes off ("dumsor"), which turns into a resilience mission.

## 2. Cast

| Character | Role | Personality / function | Voice sample |
|---|---|---|---|
| **You** (player-named) | Security analyst | First-person, never shown. Your badge, desk, mug and monitors are your identity. | — |
| **Efua Mensah** | Head of Security, your boss | Sharp, dry, protective of her team, hates jargon in front of execs. Sets missions and appears "at your shoulder" when things go wrong. | "Good. Now tell me why it worked." |
| **Kwame Boateng** | IT infrastructure lead | Tired, warm, owns every server and every shortcut. Mostly helpful, sometimes the cause. | "I left it open for one weekend. One." |
| **Selorm Agbeko** | IT helpdesk intern | Eager, clicks everything, learns fast. The comic heart and the human attack surface. | "It said *free airtime*. Who says no to free airtime?" |
| **Adaeze Okafor** | Lead developer (from Lagos) | Brilliant, fast, ships at 2 a.m. Teaches appsec from the builder's side and pushes back on security friction. | "Security can review it. After launch." |
| **Yaw Darko** | Facilities & physical security | Ex-army, stern, loves his cameras. Runs the campus map missions. | "A wall is only as good as its worst metre." |
| **Inès Diallo** | Lead, *Baobab Red* (external pentest firm, Dakar) | Calm, amused, ethical to the bone. Your guide to the attacker's seat. | "Rules first. Then we break things." |
| **Grace Asante** ("Auntie Grace") | CFO | Polite, impatient, controls the money. The prime target for business email compromise. | "If it's urgent, call me. Don't email." |
| **Nii Armah Lamptey** | Founder & CEO | Optimistic salesman. Wants speed and growth, and feels security is a cost until it isn't. | "Can we make the security… faster?" |
| **Harmattan** | Antagonist: organized crime group | Financially motivated. Phishing, BEC, ransomware. Signs ransom notes with a dust-devil glyph. | — |
| **Grey Heron** | Hidden antagonist: nation-state APT | Uses Harmattan's noise as cover for espionage on regional payment flows. Revealed in Shift 9. | — |
| **Fiifi Quaye** | Admin at SikaRail's managed service provider (MSP) | Friendly face in Shifts 2–8. The insider in Shift 9, driven by revenge and money. | "Just remote in through my tool, it's faster." |

Characters speak in 1–2 sentence bubbles with portrait expressions (neutral, happy, worried, stern/angry, surprised). A typing indicator and a short sound cue come before each line.

## 3. Core loop

```
Hub (office, living) → coworker ping / scene → Mission (do the work, see consequences)
      ↑                                                     ↓
Review queue resurfaces weak concepts ← Debrief (visual, 30 s) → Codex unlocks
```

1. **Hub.** You are at your desk. People walk by, phones buzz, the chat app *Kasa* pings. Click any glowing hotspot (desk monitor, server room, meeting room, Yaw's desk, the window to the campus) to start the mission it offers.
2. **Mission.** A tool or a scene. Instructions are pulses, arrows and ghost cursors, never paragraphs. You act in the first few seconds.
3. **Consequence.** The simulation plays your decisions back: packets flow, the intruder walks, money moves, faces react.
4. **Debrief.** At most three cards, each with one diagram or replay and one line of text. Every card names the Security+ term and acronym, has an "Exam lens" tag, and links to the codex.
5. **Review.** Concepts you got wrong are scheduled to come back later inside a *different* scenario.

### Fail forward
A failed mission plays the consequence (e.g. the attacker walks through your gap), then shows a **replay** with the exact mistake highlighted. You get a **retry with a one-line hint**. Failing never wipes progress. Your score records the first attempt, and mastery counts both the attempt and the recovery.

### Time pressure
Frantic missions use visible clocks: money draining, a progress bar of encrypted files, an attacker's foothold meter. Calm missions have no clock, but the world keeps moving around you. A **Relaxed timers** setting stretches all clocks by 50%.

## 4. Your tools (in-game software)

All tools live on your workstation's OS, **SikaDesk**, and open as windows over your painted desk.

| App | Real-world analogue | Personality |
|---|---|---|
| **Lantern** (SIEM) | Splunk ES / Microsoft Sentinel / Elastic | Dark amber-on-ink theme, live event histogram, BQL query bar, notable alert queue, entity pivots |
| **Gatekeeper** (firewall) | pfSense / PAN-OS / iptables | Zone map with animated packets, ordered rule table, hit counters, iptables-style preview line |
| **Sonar** (vulnerability scanner) | Nessus / Qualys | Radar sweep animation, severity bars, CVSS vector builder |
| **Keyring** (IAM) | Entra ID / AWS IAM / Okta | User cards, role chips, permission matrix, conditional-access rule builder, sign-in map |
| **Post** (email) | Outlook + header analyser | Inbox, "Show original" header view, link-hover reveal |
| **Sentry** (EDR) | CrowdStrike / Defender for Endpoint | Process tree, sandbox detonation chamber |
| **Forge** (crypto bench) | openssl / browser cert viewer | Physical-feeling bench: keys, padlocks, hash grinder, certificate chain rail |
| **Loom** (network designer) | Visio + Packet Tracer | Drag-and-drop zones and appliances, live attack simulation |
| **Ledger** (GRC) | Risk register / GRC suites | Heat map, SLE/ALE sliders, contract cards |
| **Relay** (automation) | SOAR (Cortex XSOAR / Tines) | Node graph of playbook steps, reaction-time meter |
| **Kasa** (chat) | Slack/Teams | Coworker DMs with typing indicators, mission hooks |

Physical and in-person missions use **scenes** (painted backgrounds + portraits + choices) and the **Campus Map** (top-down Canvas simulation).

## 5. Chapter structure and missions

Legend:
- **Type:** SIEM, FW (firewall), MAIL, VULN, IAM, NET (network designer), CRYPTO, IR (incident response room), EDR (malware triage), FOR (forensics), DR (backup/resilience), GRC, PEN (pentest), MAP (campus map), SCENE (social engineering/in-person), AUDIT (walkthrough), AUTO (automation), BOSS
- **Pace:** 🟦 calm investigation, 🟥 frantic/timed, 🟩 build-and-watch (shown as coloured bars in-game, not emoji)
- **View:** D = Defender, A = Attacker, M = Manager

Every mission entry gives the core interaction and its **anti-reading device**: what makes it doing, not reading.

### Shift 1: "First Shift" (onboarding, week 1)
*Efua walks you in. By Friday, Harmattan knocks.*

| # | Mission | Type | Pace | View | Objectives | Core interaction | Why it isn't reading |
|---|---|---|---|---|---|---|---|
| 1.1 | **Badge In** | AUDIT | 🟦 | D | 1.1, 1.2 (physical) | Yaw walks you through the gate. Drag control **category** and **type** chips onto objects in the painted scene (bollard, camera, guard, sign, light, badge reader). | Each tag triggers a mini-vignette: label the sign "preventive" and you watch someone ignore it, so it was only a deterrent. |
| 1.2 | **Desk Setup** | AUDIT | 🟩 | D | 2.5 (hardening), 4.1 (baselines) | Harden your own laptop by flipping physical-feeling toggles (EDR, host firewall, FDE, disable services, change default password), then watch an automated probe hit it. | The probe visibly bounces off, or gets in through the toggle you missed. |
| 1.3 | **Inbox Zero** | MAIL | 🟦→🟥 | D | 2.2 (human vectors), 5.6 (phishing), 4.5 (email security intro) | Triage 8 messages: hover links, open headers, swipe to Report / Safe / Delete. The last three arrive under a timer. | Clues are visual: red domain diff highlight, mismatched Reply-To glow. |
| 1.4 | **Who Goes There** | IAM | 🟦 | D/M | 4.6, 1.2 (AAA) | Onboard Selorm: drag role chips (RBAC), trim permissions to least privilege, enrol MFA (sort factors into know/have/are/where). Kwame asks for Domain Admin "for convenience". Decide. | The permission matrix lights up "blast radius" in red as you over-grant. |
| 1.5 | **Noise on the Wire** | SIEM | 🟥 | D | 2.4 (password attacks, account lockout), 4.9, 4.4 | First Lantern hunt: VPN login failures spike. Query by user vs by source and tell **password spraying** (many users, few tries) from **brute force** (one user, many tries). Block the source. | The histogram shape *is* the clue; you draw the filter and see the pattern pop. |
| 1.6 | **Ticket Rush** | SCENE (rapid) | 🟥 | D | 1.2 (CIA, non-repudiation, AAA), 1.1 | Helpdesk tickets slide in on a conveyor. Drag each to C / I / A / Non-repudiation / AAA bins before it falls off. | Pure speed sorting; each ticket is a 5-word micro-scenario with an icon. |
| 1.7 | **BOSS: Credential Storm** | BOSS (SIEM+IAM+FW) | 🟥 | D | 2.4 (indicators: impossible travel, concurrent sessions), 4.6 (MFA), 4.5, 3.2 (WAF) | Credential stuffing hits the customer app. A live fraud counter climbs. Use the SIEM to find stuffed accounts, push a WAF rate-limit rule, force step-up MFA, lock accounts. | Money counter, map pins for impossible travel, a coworker panic feed. |

### Shift 2: "Dust on the Wire" (networks)
*Inès runs a recon exercise on SikaRail and finds Kwame's open RDP. Harmattan finds it too.*

| # | Mission | Type | Pace | View | Objectives | Core interaction | Why it isn't reading |
|---|---|---|---|---|---|---|---|
| 2.1 | **Draw the Line** | NET | 🟩 | D (+A) | 3.2 (zones, placement, IDS vs IPS, inline vs tap, jump server, proxy, load balancer), 2.5 (segmentation), 3.1 (logical segmentation, SDN) | Split a flat network into zones (screened subnet/DMZ, LAN, MGMT, guest, payments). Place appliances. Then flip seats and release the worm yourself. | Watch the worm spread across a flat network, then hit walls. |
| 2.2 | **Rules of the Road** | FW | 🟩 | D | 4.5 (firewall rules, ports/protocols, screened subnet), 3.2 (firewall types, L4/L7) | In Gatekeeper, write and order rules for the DMZ web server and the payments DB. Traffic flows live against them. Implicit deny is visible. | Packets visibly pass, bounce, or sneak through a rule placed too high. |
| 2.3 | **Know Thyself** | PEN | 🟦 | **A** | 5.5 (recon passive/active), 2.2 (attack surface, open ports, default creds), 4.3 (OSINT) | Play Inès's junior. Pin OSINT finds (job post naming the VPN product, cert transparency subdomains, staff page, breach dump) on a corkboard, then run an active scan. | Corkboard and red string; every pin reveals a door into SikaRail. |
| 2.4 | **Ports of Call** | NET | 🟩 | A→D | 4.5 (secure protocols, port selection), 2.4 (on-path) | Legacy services glow red (Telnet, FTP, HTTP, SNMPv1, LDAP). Drag the secure replacements (SSH 22, SFTP 22 / FTPS 990, HTTPS 443, SNMPv3, LDAPS 636) onto them. First sit at the on-path sniffer and read passwords off the wire; then fix it and watch plaintext turn to noise. | The sniffer's screen literally scrambles. |
| 2.5 | **Signal Strength** | NET | 🟩 | D | 4.1 (site survey, heat map, WPA3, RADIUS), 3.2 (802.1X, EAP), 2.4 (wireless/evil twin) | Place access points on the floor plan with a live heat map. Choose WPA3-Enterprise + 802.1X. Find the rogue AP / evil twin in the canteen. | Coverage blooms as colour; the evil twin's signal pulses where it shouldn't. |
| 2.6 | **Café Office** | NET | 🟦 | D | 3.2 (VPN, IPsec vs TLS, SASE, SD-WAN), 1.2 (Zero Trust planes) | Adaeze works from a café. Route her request through the Zero Trust pipeline: drag policy engine, policy administrator and PEP into place, set adaptive-identity signals. | An animated request travels and gets checked at each node. |
| 2.7 | **BOSS: Harmattan Rising** | BOSS (FW+SIEM) | 🟥 | D | 2.4 (DDoS reflected/amplified, DNS attacks), 4.4 (NetFlow), 4.5, 3.2 (jump server, VPN) | A reflected DNS amplification flood hides an RDP exploitation attempt. Read NetFlow, enable upstream scrubbing, rate-limit, then close 3389 and move admin access behind the VPN + jump server. | The flood is a visible tidal wave of packets; the real attack is one small red dot inside it. |

### Shift 3: "The Human Layer" (social engineering, awareness, physical)
*Harmattan stops knocking on ports and starts knocking on people.*

| # | Mission | Type | Pace | View | Objectives | Core interaction | Why it isn't reading |
|---|---|---|---|---|---|---|---|
| 3.1 | **Hold the Door** | SCENE | 🟦 | D | 1.2 (access control vestibule, badges), 2.2 (impersonation), 5.6 | A delivery man with boxes asks you to hold the side door. Choose. Then design the fix: vestibule, badge policy. | Tailgating plays out; choose wrong and the camera later shows him in the server room. |
| 3.2 | **Line 4 Is Ringing** | SCENE | 🟦 | D | 2.2 (vishing, pretexting), 5.6 | A "Central Payments Authority auditor" calls Grace's assistant. Listen to the call as waveform bubbles and tap the red flags as they happen. | Real-time tapping on a live call. |
| 3.3 | **Gone Phishing** | MAIL | 🟩 | **A**/M | 5.6 (campaigns, development, execution, reporting), 2.2 (brand impersonation, typosquatting) | Run an *authorised* phishing simulation. Build the lure from parts (sender, urgency, link). Watch the click-rate heat map across departments, then assign micro-training. | You see departments light up as they click. |
| 3.4 | **Night Watch** | MAP | 🟩 | D (+A) | 1.2 (physical: bollards, fencing, lighting, cameras, sensors, guard, vestibule), 2.4 (physical attacks: brute force, environmental) | On the campus map, spend a budget on bollards, lighting, cameras, sensors (IR, pressure, microwave, ultrasonic), fence repair and a vestibule. Then watch an intruder test it. Round 2: plan the intruder's route against your own layout. | Camera cones, light pools, the intruder's path drawn live. |
| 3.5 | **Lost and Found** | EDR | 🟦 | D | 2.2 (removable device), 2.4 (malware), 4.1 (sandboxing), 5.6 (removable media) | Selorm plugged in a car-park USB. Detonate it in Sentry's sandbox and watch it type commands by itself (HID injection). | The keyboard animates typing nobody is doing. |
| 3.6 | **Lock the Mailroom** | MAIL | 🟩 | D | 4.5 (SPF, DKIM, DMARC, gateway) | Build DNS TXT records from tiles (`v=spf1 …`, DKIM selector, `v=DMARC1; p=reject`). Spoofed mail bounces off the gateway. | Mail envelopes visibly rejected or quarantined. |
| 3.7 | **Clean Desk** | AUDIT | 🟦 | D | 5.6 (situational awareness, password management, OPSEC), 5.1 (AUP) | Walk the office at lunch: click sticky-note passwords, unlocked screens, a visitor shoulder-surfing, a whiteboard with VPN creds. | Hidden-object hunt in a painted scene. |
| 3.8 | **BOSS: The Wire Transfer** | BOSS (MAIL+SCENE) | 🟥 | D | 2.2 (BEC, typosquatting), 5.6 (responding to reports), 4.9 (metadata) | "Nii" emails Grace to pay a vendor now. A 4-minute clock. Expose the Reply-To mismatch and the lookalike domain, call back out-of-band, freeze the payment. | Money transfer progress bar, Grace's face, a phone you physically dial. |

### Shift 4: "Patch Season" (vulnerability management, appsec, change)
*A zero-day in a payments library. No patch. Ship anyway?*

| # | Mission | Type | Pace | View | Objectives | Core interaction | Why it isn't reading |
|---|---|---|---|---|---|---|---|
| 4.1 | **Scan Day** | VULN | 🟦 | D | 4.3 (scan, credentialed vs not, false positive/negative), 4.4 (vulnerability scanners) | Run Sonar both ways and compare. Mark false positives by checking evidence. | Radar sweep reveals hosts; findings drop in as pings. |
| 4.2 | **Triage Board** | VULN | 🟦 | D/M | 4.3 (CVSS, CVE, exposure, environmental variables, prioritize, exceptions), 5.2 (risk tolerance) | Build CVSS vectors from dials, then drag findings into Patch Now / This Week / Compensate / Exception. | Score dial animates; misprioritised items get exploited in a fast-forward. |
| 4.3 | **The Change Board** | SCENE+timeline | 🟦 | M | 1.3 (approval, impact analysis, backout plan, maintenance window, dependencies, service restart, legacy apps, version control, documentation) | Present a patch to the CAB: assemble the change ticket from cards. Deploy in the window; a dependency breaks. Execute the backout. | The timeline plays out; the app dies on screen if no backout plan. |
| 4.4 | **Inject** | PEN | 🟩 | **A**→D | 2.3 (SQLi, XSS), 2.4 (injection, directory traversal, forgery), 4.1 (input validation, secure cookies) | In the staging sandbox, see how a login form glues your input into a query (concept view). Make the "logic" go always-true and watch the DB spill rows. Then help Adaeze fix it (parameterised queries, encoding, WAF). | The query sentence visibly rewrites itself; no real payload strings. |
| 4.5 | **Race Condition** | VULN (code) | 🟦 | D | 2.3 (race condition TOCTOU, malicious update, memory injection, buffer overflow), 4.3 (static/dynamic analysis, package monitoring), 4.1 (static code analysis, code signing) | Two transfer requests race down parallel tracks and double-spend a wallet. Insert the lock. Then a dependency update flags in package monitoring. | Two animated threads crash into the same balance. |
| 4.6 | **Bounty Hunter** | GRC | 🟦 | M | 4.3 (responsible disclosure, bug bounty), 2.1 (ethical motivation) | Triage researcher reports: valid, duplicate, out of scope, and a grey-hat demanding payment. Decide responses. | Cards with researcher avatars; decisions change your bounty program reputation meter. |
| 4.7 | **Field Agents** | IAM (MDM) | 🟩 | D | 4.1 (MDM, BYOD/COPE/CYOD, connection methods), 2.3 (side loading, jailbreaking) | Roll out MDM to 200 agent phones on a map. Choose a deployment model; detect jailbroken and side-loaded devices. | Phones on the map turn green or red as policies push. |
| 4.8 | **BOSS: Zero Day** | BOSS (VULN+FW+GRC) | 🟥 | D/M | 2.3 (zero-day), 4.3 (compensating controls, exceptions, validation), 2.5 (isolation, monitoring) | No patch exists. Virtual-patch with WAF, isolate the gateway, add monitoring, sign a risk exception. When the patch lands, deploy and rescan to validate. | Live exploit attempts hit your compensating controls in real time. |

### Shift 5: "Keys to the Kingdom" (cryptography, PKI, data protection)

| # | Mission | Type | Pace | View | Objectives | Core interaction | Why it isn't reading |
|---|---|---|---|---|---|---|---|
| 5.1 | **Grinder** | CRYPTO | 🟩 | A/D | 1.4 (hashing, salting, key stretching), 2.4 (brute force, collision, birthday) | Hash grinder: flip one input letter and watch the hash avalanche. Then a cracking rig chews an unsalted password DB; add salt + stretching and watch it stall. | Cracking progress bar dies visibly. |
| 5.2 | **Two Keys** | CRYPTO | 🟦 | D | 1.4 (symmetric vs asymmetric, key exchange, key length, algorithms, digital signatures), 1.2 (non-repudiation) | Animated padlocks: sequence a hybrid TLS-style handshake; sign a payment instruction; verify a signature. | Physical-feeling keys and boxes. |
| 5.3 | **Chain of Trust** | CRYPTO | 🟦 | D | 1.4 (CAs, root of trust, CSR, wildcard, self-signed, third-party, CRL, OCSP) | Fix three broken chains on the certificate rail (expired intermediate, SAN mismatch, self-signed in prod). Generate a CSR. | Chain links snap together green or crack red. |
| 5.4 | **The Vault** | CRYPTO | 🟩 | D | 1.4 (TPM, HSM, KMS, secure enclave, key escrow, encryption levels) | Place keys where they belong: drag encryption types (full-disk, partition, volume, file, database, record) onto assets; put keys in TPM/HSM/KMS/enclave. | A thief steals a laptop/disk/DB dump and you see what they can read. |
| 5.5 | **Label Everything** | GRC | 🟥 | D | 3.3 (data types, classifications, states, masking, tokenization, hashing, obfuscation, permission restrictions), 1.4 (tokenization, masking, steganography) | A conveyor of records: classify fast, then apply masking vs tokenization vs hashing to a customer card and see what each leaves visible. | Rapid sort plus a live "what an attacker sees" preview. |
| 5.6 | **Downgrade** | NET | 🟥 | A→D | 2.4 (downgrade, on-path), 4.5 (secure protocols) | On the branch Wi-Fi, play the on-path attacker who strips a connection to an old protocol. Then flip seats: enforce modern TLS, disable old versions, add HSTS. | Lock icon visibly degrades, then holds. |
| 5.7 | **Where Data Lives** | GRC | 🟦 | M | 3.3 (sovereignty, geolocation, geographic restrictions), 1.4 (blockchain, open public ledger) | Choose cloud regions for customer data on a map with fictional regulation pins; evaluate Nii's "put it on the blockchain" pitch. | Map regions glow legal/illegal. |
| 5.8 | **BOSS: Expired** | BOSS (CRYPTO+SIEM) | 🟥 | D | 1.4, 2.4 (on-path), 4.9 | The payment API cert expires at midnight and Harmattan tries an on-path attack with a forged cert in the chaos. Renew via CSR, deploy the chain, staple OCSP, catch the forged cert. | Countdown to midnight; transactions failing on a live ticker. |

### Shift 6: "Red Shift" (authorised penetration test)
*Efua lends you to Baobab Red for a two-week engagement against SikaRail's new agent-banking branch network. You are the attacker now.*

| # | Mission | Type | Pace | View | Objectives | Core interaction | Why it isn't reading |
|---|---|---|---|---|---|---|---|
| 6.1 | **The Paperwork** | PEN | 🟦 | **A**/M | 5.5 (known/partially known/unknown environment), 5.3 (rules of engagement, SOW, NDA, MSA) | Drag assets in/out of scope, set windows and stop conditions, choose the environment type, collect the signed letter of authorisation. | Skip a step and the engagement gets "halted by legal" on screen. |
| 6.2 | **Footprints** | PEN | 🟦 | **A** | 5.5 (passive vs active recon), 4.3 (OSINT, threat feeds) | Recon with a stealth meter: passive actions keep it green, active ones spike it. | The meter is the teacher. |
| 6.3 | **Knock Knock** | PEN | 🟩 | **A** | 2.2 (default credentials, unsupported systems, open ports), 2.3 (EOL hardware, legacy, firmware) | Scan the branch network; a map of hosts blooms. Identify an IoT camera with default creds and an unsupported OS. | Service bubbles pop out of each host. |
| 6.4 | **Foothold** | PEN | 🟥 | **A** | 2.4 (physical: RFID cloning; application attacks), 5.5 (physical pentest) | Choose an entry path (phish, default creds, cloned badge). Each plays out conceptually with a detection-risk dice roll. | Branching paths animated on a heist board. |
| 6.5 | **Up and Across** | PEN | 🟥 | **A** | 2.4 (privilege escalation, credential replay), 2.3 (OS-based, VM escape, resource reuse) | Move across a host graph: escalate, move laterally, plant persistence (concept), while the blue team's detection meter climbs. Quiet vs loud choices. | A live graph of owned hosts vs a rising alarm. |
| 6.6 | **Leave No Trace** | PEN | 🟦 | **A**/M | 5.5, 4.3 (reporting) | Clean up artifacts per the RoE, then assemble the report from finding cards (severity, evidence, remediation, executive summary). | Card assembly; a weak report gets a red-pen review from Inès. |
| 6.7 | **Purple Hour** | SIEM | 🟦 | D | 4.4 (alert tuning), 4.8 (threat hunting), 5.5 (offensive/defensive/integrated) | Back in the blue seat: replay your own attack on the Lantern timeline. Mark detected vs missed; write two new detections. | Your attacker footprints light up in the logs. |
| 6.8 | **BOSS: Live Fire** | BOSS (PEN+SIEM) | 🟥 | A+D | 5.5 (integrated), 1.2 (honeypot, honeynet, honeyfile, honeytoken) | Round 1: attack Kwame's hardened lab against the clock. Round 2: Inès attacks you; plant honeytokens and a honeypot to catch her. Compare scores. | Split-screen race. |

### Shift 7: "Ransom Season" (incident response, malware, forensics, resilience)

| # | Mission | Type | Pace | View | Objectives | Core interaction | Why it isn't reading |
|---|---|---|---|---|---|---|---|
| 7.1 | **Patient Zero** | EDR | 🟦 | D | 2.4 (ransomware, trojan, worm, spyware, bloatware, virus, keylogger, logic bomb, rootkit) | Detonate samples in the sandbox and name each by *behaviour*: encrypting files, self-spreading over SMB, hiding processes, waiting for a date… | Behaviour animations, not definitions. |
| 7.2 | **Contain It** | IR | 🟥 | D | 4.8 (process: detection → analysis → containment) | Ransomware spreads across the office map in real time. Isolate hosts, disable the compromised account, block the C2 domain. Don't pull the plug on evidence. | Infection spreading desk by desk. |
| 7.3 | **Bag and Tag** | FOR | 🟦 | D | 4.8 (forensics: legal hold, chain of custody, acquisition, preservation, e-discovery, reporting) | Capture evidence in order of volatility (drag the capture tools in sequence), hash the images, fill the chain-of-custody form by signing hand-offs. | Evidence bag UI; a broken custody chain visibly invalidates evidence. |
| 7.4 | **Follow the Logs** | SIEM | 🟦 | D | 4.9 (firewall, application, endpoint, OS security, IPS/IDS, network logs, metadata, packet captures, dashboards), 2.4 (missing logs, out-of-cycle logging) | Correlate sources into a timeline; spot event 1102 (log cleared) and the gap it leaves. | Timeline rail fills as you connect events. |
| 7.5 | **Restore Point** | DR | 🟩 | D | 3.4 (backups: onsite/offsite, frequency, encryption, snapshots, replication, journaling), 5.2 (RTO, RPO) | Design the backup scheme, then the ransomware hits the backups too. Restore under RTO/RPO meters. | Data-loss and downtime meters move with your choices. |
| 7.6 | **Dumsor** | DR | 🟩 | D | 3.4 (UPS, generators, HA load balancing vs clustering, hot/warm/cold sites, geographic dispersion, platform diversity, multi-cloud) | The grid fails. The UPS buys minutes, the generator must start, and failover to the warm site takes time. Choose the architecture beforehand and watch it hold. | Lights go out in the office scene; servers stay lit (or don't). |
| 7.7 | **Tabletop** | SCENE (meeting) | 🟦 | M | 3.4 (tabletop, failover, simulation, parallel processing), 4.8 (training, testing), 5.1 (BC/DR/IR policies) | Run a tabletop with Nii, Grace and Kwame: inject events, pick responses, see the plan's gaps. | Exec faces react; injects arrive as cards. |
| 7.8 | **BOSS: Ransom Night** | BOSS (IR+FOR+DR) | 🟥 | D/M | 4.8 (all phases, root cause analysis, lessons learned), 2.4, 3.4 | Full end-to-end ransomware response with the ransom note, exec pressure and media calls. Finish with root cause analysis and lessons learned. | Everything moving at once; Efua at your shoulder. |

### Shift 8: "The Auditors" (GRC, cloud, automation, assets, ICS)

| # | Mission | Type | Pace | View | Objectives | Core interaction | Why it isn't reading |
|---|---|---|---|---|---|---|---|
| 8.1 | **Risk Ledger** | GRC | 🟦 | M | 5.2 (identification, assessment types, qualitative/quantitative, SLE/ALE/ARO/EF, register, KRIs, owners, thresholds, appetite, tolerance, strategies, reporting) | Slide asset value, exposure factor and ARO; watch SLE/ALE compute. Choose transfer/accept/avoid/mitigate and see the residual risk on the heat map. | Live maths on sliders; risks move on the heat map. |
| 8.2 | **Vendor Day** | GRC | 🟦 | M | 5.3 (vendor assessment, right-to-audit, independent assessments, supply chain analysis, due diligence, conflict of interest, SLA/MOA/MOU/MSA/SOW/NDA/BPA, monitoring, questionnaires) | Match contract cards to situations; score vendor questionnaires; spot a conflict of interest. | Card matching with consequences. |
| 8.3 | **Who Owns This?** | GRC | 🟦 | M | 5.1 (policies/standards/procedures/guidelines, governance structures, owners/controllers/processors/custodians, external considerations) | Place role badges on an org chart and sort documents into policy/standard/procedure/guideline shelves. | Spatial sorting. |
| 8.4 | **Cloud Lift** | NET (cloud) | 🟩 | A→D | 3.1 (responsibility matrix, IaC, serverless, microservices, containers, virtualization, hybrid, considerations), 2.3 (cloud-specific, virtualization, misconfiguration) | Drag responsibilities across IaaS/PaaS/SaaS columns; first hunt open buckets as an attacker would, then deploy an IaC template that has one and watch your scanner catch it. | Bucket visibly "opens" to the internet. |
| 8.5 | **Autopilot** | AUTO | 🟩 | D | 4.7 (use cases, benefits, considerations) | Wire a SOAR playbook from nodes. Reaction time drops from 40 min to 40 s; then a single point of failure breaks the chain. | Node graph with live run-through. |
| 8.6 | **Asset Graveyard** | AUDIT | 🟦 | D | 4.2 (procurement, ownership, classification, inventory, enumeration, sanitization, destruction, certification, retention), 2.1 (shadow IT) | Reconcile the inventory against a network scan; find shadow IT; decide sanitize vs destroy vs certify for old drives. | A shredder you actually feed. |
| 8.7 | **The Regulator Calls** | GRC | 🟦 | M | 5.4 (reporting, consequences, monitoring, attestation, privacy, data subject, controller vs processor, right to be forgotten, retention), 5.5 (internal/external audits, regulatory examination, independent third-party audit, attestation), 4.4 (SCAP, benchmarks) | Prepare for the fictional Central Payments Authority exam: run a SCAP benchmark scan, answer privacy requests, attest controls. | Compliance gauges fill or crash. |
| 8.8 | **Smart Building** | MAP | 🟩 | D | 3.1 (ICS/SCADA, IoT, embedded, RTOS, air-gapped, inability to patch), 4.1 (hardening targets), 2.3 (firmware) | Yaw's new HVAC and door controllers can't be patched. Isolate them, air-gap the SCADA box, and watch an attacker fail to pivot. | The campus map's building systems pulse; the attacker path is cut. |
| 8.9 | **BOSS: Audit Day** | BOSS (GRC+IR) | 🟥 | M/D | 5.4, 5.3, 4.8, 5.2 (risk reporting) | A vendor breach notice lands while the auditor is in the room. Contain, notify, gather evidence, and brief the board. | Two clocks, one Efua. |

### Shift 9: "Blue Shift" (finale)
*Harmattan's last job is a supply-chain attack through the MSP's update tool. Fiifi is the insider. Grey Heron is underneath.*

| # | Mission | Type | Pace | View | Objectives | Core interaction | Why it isn't reading |
|---|---|---|---|---|---|---|---|
| 9.1 | **Hunt** | SIEM | 🟦 | D | 4.8 (threat hunting), 4.3 (threat feeds: OSINT, ISAC, dark web), 2.1 | Turn a threat-intel feed into hypotheses and hunt in Lantern; map findings to a tactic chain. | Hypothesis cards light up when proven. |
| 9.2 | **Who Is Harmattan?** | GRC (intel board) | 🟦 | D/M | 2.1 (actors, attributes, motivations) | Attribute evidence to actor types (organized crime, nation-state, insider, hacktivist, unskilled attacker, shadow IT) on an evidence board. | Red string between clues and actor profiles. |
| 9.3 | **The Update** | EDR+VULN | 🟥 | D | 2.2 (supply chain, MSPs), 2.3 (malicious update, software provider), 4.1 (code signing), 5.3 (vendor monitoring) | A signed update from the MSP is malicious. Verify signatures, check hashes, revoke the MSP's access, push a block. | Update progress bar racing across endpoints. |
| 9.4 | **Insider** | IAM+SIEM | 🟥 | D | 4.5 (UBA, DLP, FIM, NAC, EDR/XDR, DNS filtering, web filter), 4.6 (de-provisioning, PAM, JIT), 5.6 (insider threat, anomalous behaviour) | UBA flags Fiifi's behaviour; DLP catches the exfil; de-provision correctly and place a legal hold. | Behaviour sparkline breaks pattern; data packets visibly stopped at the edge. |
| 9.5 | **BOSS: Blue Shift** | BOSS (all) | 🟥 | D+A+M | everything | Multi-front finale: predict Grey Heron's next move from the attacker's seat, defend with every tool, then present to the board. | Every system alive on the hub, which becomes a war room. |

**Total: 68 missions** (9 bosses), about 9–12 hours of play.

## 6. Hub, scenes and world

- **Hub view:** a parallax painted office (background windows/skyline, midground desks and people, foreground your desk). Ambient life: coworkers walk loops, monitors flicker, steam rises from your mug, the sky shifts with the in-game clock, the server room LEDs blink.
- **Hotspots:** glowing outlines with a soft pulse and a 3-word label on hover (e.g. *"Lantern: 3 alerts"*). Each pending mission is attached to a place or person.
- **Kasa chat:** a slide-out panel with portrait avatars, typing indicators and quick replies. Coworker requests start missions.
- **Room reactions:** in a frantic mission the hub lighting tints red, an alarm sound plays, and Efua appears at your shoulder (a portrait slides in from the edge).
- **World clock:** a shift runs 08:00–20:00. Some missions are only offered at certain times, and missing an optional ping has a small story consequence (never blocking).

## 7. Pacing plan

### Session rhythm (target: 20-minute session)
1 calm mission (5–6 min) → 1 build-and-watch (6–7 min) → 1 frantic or scene (4–5 min) → debriefs and review-queue items woven in (2–3 min).

The mission order inside each Shift is set so that:
- **no two consecutive missions share a type**
- **every block of three missions contains at least two different paces**
- the boss closes each Shift (frantic, using that Shift's tools together)
- an Attacker-perspective mission appears in every Shift except Shift 1 (which teaches the defender basics first)

### Gameplay weight vs exam weight

| Domain | Exam weight | Missions touching it (primary) | Approx. share of play time |
|---|---|---|---|
| 1 General Security Concepts | 12% | 1.1, 1.2(part), 1.4, 1.6, 2.6, 3.1, 3.4, 4.3, 5.1–5.4, 6.8 | ~13% |
| 2 Threats, Vulns & Mitigations | 22% | 1.5, 1.7, 2.3, 2.7, 3.2, 3.3, 3.5, 3.8, 4.4, 4.5, 4.8, 5.6, 6.3–6.5, 7.1, 9.2, 9.3 | ~22% |
| 3 Security Architecture | 18% | 2.1, 2.2, 2.4–2.6, 5.5, 5.7, 7.5, 7.6, 8.4, 8.8 | ~17% |
| 4 Security Operations | 28% | 1.2, 1.3, 1.5, 2.2, 4.1, 4.2, 4.7, 6.7, 7.2–7.4, 7.8, 8.5, 8.6, 9.1, 9.4 | ~28% |
| 5 Program Mgmt & Oversight | 20% | 3.3, 3.7, 4.6, 6.1, 6.2, 6.6, 7.7, 8.1–8.3, 8.7, 8.9 | ~20% |

## 8. Learning layer

### Debriefs
- Open automatically after a mission and can be skipped. At most **three cards**:
  1. **What happened:** a replay or diagram of *your* run.
  2. **The concept:** the Security+ term, in bold, with the acronym expanded once (e.g. **DMARC: Domain-based Message Authentication, Reporting and Conformance**), plus one sentence and one diagram.
  3. **Exam lens:** how it shows up on the exam (e.g. "Spraying = many accounts, few passwords. Brute force = one account, many passwords."), plus a "Commonly confused with…" chip.
- Every card links to codex entries.

### Codex
- Glossary + concept notes, unlocked by encountering things in play. Entries have a 1-line definition, a small diagram or animation, "seen in" (missions), related terms, and the objective IDs.
- Includes the full official SY0-701 acronym list (and the acronyms from Acro-ER), so missing entries show as locked silhouettes, an incentive to explore.

### Mastery model
- Each objective sub-bullet has mastery 0–100, built from evidence events (correct action, mistake, hint used, recovered after failure).
- The score blends accuracy and recency (decay for spacing). Mastery levels: *Unseen → Introduced → Practiced → Solid → Mastered*.

### Review queue (spaced repetition, inside scenarios)
- Every mistake creates a **review item** for the concept, scheduled with a Leitner-style ladder (1 day → 3 days → 7 → 14 → 30, in in-game shifts or real days, whichever comes first).
- Due items arrive as **"Quick Calls"**: 30–90 second micro-scenarios from a pool of variants per concept (a Kasa ping, a log line to judge, a rule to fix, a cert to check). They never show the same surface scenario twice in a row.
- Getting one right moves it up the ladder. Getting it wrong drops it back one step and schedules a related mission variant.

### Coverage tracker
- A "Clearance" screen: five domain rings filling with mastery, each expanding into objectives and sub-bullets. Colour-coded by mastery, with the missions that teach each item one click away.

### Cert Check (late game)
- Unlocks a **Mini Check** (15 questions + 1 PBQ, 20 min) after Shift 4, and the **Full Check** (90 questions including 4–6 PBQs, 90 min, scored on the 100–900 scale with a 750 pass line) after Shift 9.
- PBQs reuse real tool engines: a firewall table, a log pick, a placement diagram, an ordering task, a certificate match.
- Multiple-choice questions are original, scenario-style, with an explanation for every option. Results feed the review queue and the coverage tracker.

## 9. Scoring

- Per mission: **Outcome** (success / partial / fail), **Accuracy**, **Time** (frantic only), **Hints used**. Shown as a stamped grade (S/A/B/C) on a paper incident ticket.
- Career metrics in your profile: incidents closed, money saved, false positives, "Efua's trust" (a narrative meter that unlocks extra scenes).
- No leaderboards (out of scope).

## 10. Settings and accessibility

- **Quality:** High / Balanced / Low (particles, parallax layers, blur, ambient animation density). Auto-detected from first-load frame-time sampling, with manual override.
- **Calm motion:** follows `prefers-reduced-motion` by default (no parallax, no screen shake, crossfades instead of slides). Can be toggled.
- **Relaxed timers**, **text size**, music/SFX/voice-cue volumes, mute.
- Colour is never the only signal: icons and shapes also mark severity and perspective.
