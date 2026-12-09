# Blue Shift: research summary

Phase 1 research, done 2026-12-09. It covers how to teach all of SY0-701 through play, what the exam actually tests, how real tools look, the offensive side, what keeps learning games alive, and the references the game will be held against. Design conclusions are marked **→ Design**.

---

## 1. The exam (source of truth)

- SY0-701 has 5 domains and 28 objectives, weighted 12 / 22 / 18 / 28 / 20 %. The full list is in `objectives.md`. The weights are confirmed by several sources ([InfoSec Institute](https://www.infosecinstitute.com/resources/securityplus/the-security-cbk-domains-information-and-updates/), [Destination Certification](https://destcert.com/resources/security-plus-701-objectives/), [DEV Community breakdown](https://dev.to/nerdexam/comptia-security-exam-objectives-sy0-701-domain-by-domain-breakdown-2h7k)). One blog lists Domain 2 as 24%. The official PDF says 22%, and we use 22%.
- Objectives per domain: 4, 5, 4, 9, 6. Security Operations (Domain 4) is both the heaviest domain and the one with the most objectives.
- **Format:** up to 90 questions in 90 minutes, a mix of multiple choice and performance-based questions (PBQs). Pass mark: 750/900.
- **Timing:** SY0-801 launched on 17 Nov 2026. The English SY0-701 exam retires on **11 June 2027** ([StationX](https://app.stationx.net/articles/sy0-701-vs-sy0-801), [Dion Training](https://www.diontraining.com/blogs/news/comptia-security-sy0-801-what-we-know-about-the-new-exam)). Nana is studying for 701, so 701 stays the source of truth. The engine is data-driven, so an 801 objective map could be added later. → `DECISIONS.md`.

**→ Design:** each mission is tagged with objective IDs (e.g. `4.9`) and sub-bullet keys (e.g. `4.9.firewall-logs`), so the coverage tracker works at bullet level, not just objective level. Gameplay minutes per domain roughly follow the weights (see `game-design.md` §7).

## 2. How Security+ is best learned

### What good paid courses do
Well-regarded paid and official material (the CompTIA Official Study Guide and CertMaster Learn/Labs, plus the big video courses) share a structure:
1. **Objective-ordered modules.** Each objective gets a short concept segment, then real-world examples, then a check.
2. **Acronym mastery.** The official objectives ship with a long acronym list. Learners who master the acronyms do much better on the "which of these" questions.
3. **Scenario framing.** 701 rewrote many objectives as "Given a scenario…". Questions describe a situation and ask for the best control, attack name, or next step.
4. **Hands-on labs** (CertMaster Labs) for configuration skills: firewall ACLs, log reading, hardening, certificates.
5. **Practice exams with explanations** for every option, wrong ones included.

### What PBQs look like
From [InfoSec Institute on PBQs](https://infosecinstitute.com/resources/securityplus/security-exam-information-performance-based-questions/), the [Training Camp PBQ guide](https://trainingcamp.com/articles/comptia-security-performance-based-questions-what-they-are-and-how-to-prepare/), [FlashGenius](https://flashgenius.net/blog-article/comptia-security-pbqs-explained-sy0-701-types-examples-and-how-to-prepare) and [CrucialExams](https://crucialexams.com/posts/blog/is-comptia-security-hard-what-to-expect-pbqs-and-how-to-prepare):
- Usually 3–6 PBQs per exam, often shown first.
- Types seen repeatedly:
  - **Ordering:** incident response phases, order of volatility, steps of a pentest.
  - **Matching / drag-and-drop:** attack to description, control to category/type, tool to function, protocol to port.
  - **Configuration:** firewall rule tables, wireless security settings, secure baselines.
  - **Log analysis:** pick the malicious entries, name the attack.
  - **Placement:** put devices (WAF, IDS, load balancer, jump server) on a network diagram, and choose site types.
  - **Certificate tasks:** match certificate types or fields, or fix a chain.
- They involve several linked decisions, not a single recall.

**→ Design:** every PBQ archetype is a core mission mechanic in Blue Shift, so the exam's PBQs will feel familiar: firewall console (configuration), SIEM (log analysis), network designer (placement), incident response room and forensics (ordering), crypto bench (certificates), and matching inside debriefs and Cert Check.

### Hardest and most overlooked topics
From [CrucialExams "overlooked topics"](https://crucialexams.com/posts/blog/the-most-overlooked-security-topics-that-show-up-on-the-exam-anyway), [Training Camp difficulty ranking](https://trainingcamp.com/articles/the-5-security-domains-ranked-by-difficulty-and-how-to-study-each-one/) and [Open Exam Prep](https://open-exam-prep.com/blog/comptia-security-plus-sy0-701-hardest-domains-study-order-2026). These are vendor opinions, not survey data.
- **Security Operations** (breadth, scenario judgement) and **Security Architecture** (thinking, not memorising) are rated hardest.
- Often-missed areas:
  - control **type vs category** (e.g. a guard is physical + deterrent/detective)
  - **Zero Trust plane vocabulary** (policy engine vs policy administrator vs enforcement point)
  - **risk maths** (SLE = AV × EF, ALE = SLE × ARO)
  - **agreement types** (MOU vs MOA vs BPA vs SOW)
  - **order of volatility**
  - **SPF / DKIM / DMARC** roles
  - **certificate checks** (CRL vs OCSP, stapling)
  - **penetration test environments** (known / partially known / unknown)
  - **data roles** (owner / controller / processor / custodian)
  - **site types** with RTO/RPO
- Malware questions on 701 test **behaviour** more than vocabulary ([exam-labs](https://www.exam-labs.com/blog/?p=17465)).

**→ Design:** these topics get extra missions and are seeded into the review queue more often. Malware triage is played by watching behaviour, never by matching definitions.

### Learning-science basis
- Serious games work best when combined with explicit instruction, not on their own. Wouters et al. (2013), meta-analysis, *J. Educational Psychology*: games beat conventional instruction on learning and retention, especially with supplementary instruction and multiple sessions.
- Simulation games improve procedural knowledge and retention: Sitzmann (2011), 65 studies.
- Design matters more than medium: Clark, Tanner-Smith & Killingsworth (2016), [systematic review](https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544).
- **Productive failure** (Kapur; Loibl & Rummel): letting learners try first and struggle shows them the gaps in their understanding, so the explanation that follows lands better ([Springer review](https://link.springer.com/article/10.1007/s10648-019-09498-w)).
- **Immediate, specific feedback** is one of the strongest levers in instruction.
- **Spaced retrieval** beats re-reading for long-term retention. **Interleaving** mixed topics improves transfer to scenario questions.

**→ Design:**
- "Do first, explain after": the mission comes first, then a short visual debrief. This is the productive-failure loop.
- Consequences play out on screen straight away, as feedback.
- The review queue resurfaces missed concepts as fresh mini-scenarios on a spaced schedule (retrieval + interleaving).
- Optional debriefs and the codex provide the "plus instruction" part of the Wouters finding.

## 3. Real tools, so the in-game versions transfer

| Tool | Real references studied | What we imitate (simplified, playable) |
|---|---|---|
| **SIEM** | Splunk Enterprise Security (SPL search bar, notable events, timeline), Microsoft Sentinel (KQL, incidents, entity graph), Elastic/Kibana (Discover, field sidebar), Wazuh | **Layout:** search bar with a pipe-style query, time-range picker, events histogram, field sidebar with top values, raw event rows that expand into key=value fields, notable-alert queue with severity, entity pivots (user, src IP, host). **Log formats:** Windows Security event IDs (4624 logon success, 4625 failure, 4672 special privileges, 4720 account created, 4740 lockout, 1102 log cleared), Linux auth.log `sshd` lines, firewall CEF-style lines, web access logs (combined log format), DNS query logs, EDR process events. **Query language:** our own "BQL", e.g. `index=auth event_id=4625 | stats count by src_ip | where count > 20`, close enough to SPL/KQL that the habits transfer. |
| **Firewall** | pfSense/OPNsense rule tables, Palo Alto PAN-OS security policy (zones, applications), iptables/nftables, Cisco ACLs, AWS Security Groups | Ordered rule table (# / action / proto / src / src port / dst / dst port / log / comment), **first match wins**, implicit deny at the bottom shown as a locked row, zones (WAN / DMZ / LAN / MGMT), port objects (22 SSH, 25 SMTP, 53 DNS, 80/443 HTTP(S), 3389 RDP, 445 SMB, 1433 MSSQL, 3306 MySQL), and a hit counter per rule. Rules are also shown as an iptables-like line, so the syntax becomes familiar. |
| **Vulnerability scanner** | Tenable Nessus/Tenable.io, Qualys VMDR, OpenVAS/Greenbone | Host list with severity bars (Critical/High/Medium/Low/Info), plugin-style findings with CVE IDs, a **CVSS v3.1 vector** (`AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H` → 9.8), asset criticality and exposure tags, credentialed vs non-credentialed scan toggle, false-positive marking, rescan to validate. |
| **IAM console** | Microsoft Entra ID (users, groups, conditional access, PIM), AWS IAM (policies, roles), Okta | User cards with groups/roles, a permission matrix, conditional-access style rules (location, device, time), MFA enrolment state, sign-in log (impossible travel), JIT elevation requests, offboarding checklist. |
| **PKI / certificates** | Browser certificate viewer, `openssl x509 -text` output, Let's Encrypt, AD CS | X.509 fields: version, serial, signature algorithm, issuer, validity (notBefore/notAfter), subject, SAN (DNS names, wildcard), public key info, key usage / extended key usage, CRL distribution point, AIA/OCSP. Chain: leaf → intermediate → root (trust store). CSR fields. |
| **Email headers** | Gmail "Show original", Outlook message headers, MXToolbox analyser | `Received:` hops (read bottom-up), `Return-Path`, `From` vs `Reply-To` mismatch, `Authentication-Results: spf=fail dkim=none dmarc=fail`, `Message-ID` domain, link hover showing the real URL vs the display text, typosquatted domains (`sikarai1.com`). |
| **Incident response** | NIST SP 800-61 (the IR lifecycle; the Security+ list uses Preparation → Detection → Analysis → Containment → Eradication → Recovery → Lessons learned), SANS PICERL, vendor ransomware playbooks | Playbook cards to sequence, containment options (isolate host, disable account, block IOC), evidence bag with chain-of-custody form, order of volatility (CPU registers/cache → RAM → swap/temp → disk → remote logs → archives/backups). |
| **EDR** | CrowdStrike Falcon process tree, Microsoft Defender for Endpoint | Process tree view (`winword.exe → powershell.exe -enc …`), network connections, file writes, a quarantine button. |
| **GRC** | Risk register spreadsheets, ISO 27001 SoA, NIST CSF profiles | Register rows (risk, owner, likelihood, impact, inherent/residual score, treatment), a heat map, and an SLE/ALE calculator. |

**→ Design:** each tool has its own visual personality: a SIEM looks like a SIEM, not a styled table. Rules use real-style syntax. Fields carry real names and formats. Every real-looking artifact is fictional (fake IPs from documentation ranges such as `203.0.113.0/24`, `198.51.100.0/24`, `192.0.2.0/24`, and fictional domains), so nothing points at a real organisation.

## 4. The offensive and adversary side

Security+ covers attackers as seriously as defenders. Research covered:
- **Penetration testing methodology.** PTES phases (pre-engagement → intelligence gathering → threat modelling → vulnerability analysis → exploitation → post-exploitation → reporting), the NIST SP 800-115 phases (planning → discovery → attack → reporting), and the common teaching flow: **scoping & rules of engagement → recon (passive/OSINT, then active) → scanning & enumeration → exploitation → privilege escalation → lateral movement → persistence → cleanup → report**.
- **Rules of engagement:** scope (in/out), time windows, authorised techniques, emergency contacts and stop conditions, data handling, legal authorisation (a signed letter of authorisation).
- **Environment knowledge (701 terms):** known environment (formerly white box), partially known (grey box), unknown (black box).
- **Test types (701 terms):** physical, offensive, defensive, integrated.
- **Teams:** red (attack), blue (defend), purple (red + blue collaborate and compare), white (referees/rule-keepers).
- **Recon:** passive (OSINT: company website, job posts revealing tech stack, DNS records, certificate transparency logs, social media, breach dumps) vs active (port scans, banner grabbing, vulnerability scans).
- **Threat actors** (701 list): nation-state, unskilled attacker, hacktivist, insider threat, organized crime, shadow IT. Each has attributes (internal/external, resources/funding, sophistication) and motivations.
- **Attack types** in 2.3/2.4: injection (SQLi), XSS, buffer overflow, race conditions (TOCTOU), privilege escalation, directory traversal, replay, forgery (CSRF/SSRF), DDoS (reflected/amplified), DNS attacks, on-path, credential replay, password spraying vs brute force, downgrade/collision/birthday, supply-chain/malicious update, RFID cloning.
- **Bug bounty and responsible disclosure;** white, grey and black hat.
- **Threat intelligence:** IOCs, MITRE ATT&CK-style tactic/technique chains, threat feeds (OSINT, proprietary, ISACs, dark web), threat hunting (a hypothesis-driven search for what alerts missed).

**Safety line:** all offensive play is simulated and conceptual, at exam level. Exploits are shown as **what happens and why** (e.g. a login form visibly building a query string and the database returning every row), never as working payloads, real tools' real commands, or steps that would work against a real system. Every attacker mission ends by showing how the attack is **detected** and **stopped**.

**→ Design:** a full chapter (Ch 6 "Red Shift") is a pentest engagement played from the tester's chair, and offensive missions are spread through every other chapter (recon of your own company, running a phishing simulation, playing the intruder on the campus map, a red/blue/purple round, bug bounty triage). The coverage matrix tracks a **perspective** tag per mission (Defender / Attacker / Manager). Target share is at least 25% Attacker-perspective missions (`coverage.md` §3).

## 5. What makes learning and sim games engaging, and what kills them

### Strong references (what they do right)
- **Papers, Please / Not For Broadcast:** a desk job turned into tense, tactile decisions under time pressure, with consequences that ripple into the story. Proof that "office work" can grip.
- **Hacknet / Uplink / Hackmud:** diegetic tool interfaces. You *are* using the terminal. Lots of motion, little exposition.
- **Orwell / Need to Know:** investigation through realistic data sources, where piecing evidence together is the reward.
- **Mini Metro / Bad North / Into the Breach:** build-and-watch loops. Place things, watch the simulation test them, see clearly why they failed.
- **Hades / Citizen Sleeper / Disco Elysium:** short, characterful dialogue carried by expressive portraits. Failure is part of the story, not a game-over screen.
- **TIS-100 / Shenzhen I/O / Opus Magnum:** players happily learn real-feeling syntax when the feedback loop is instant and visual.
- **CyberCIEGE and the NICE Challenge** (cyber training sims) show the content works. They are also a warning: they get dry when wrapped in menus and walls of text.

### What makes learning games boring (Acro-ER lessons and the literature)
1. **Reading before doing.** Instruction-first screens kill momentum. Acro-ER's core failure.
2. **Static screens.** Nothing moves, so it feels "dead". Players need constant feedback that the world is alive.
3. **Quiz wearing a costume.** Multiple-choice dressed as gameplay. Players spot it at once.
4. **No stakes.** Mistakes that change nothing teach nothing.
5. **Repetition of one mechanic** for a whole session.
6. **Corporate-training tone.** Generic characters and "Remember to always…" voice.

### → Design rules we adopt
- **3-second test** on every screen: someone glancing at it with the sound off should understand what is happening and what to do.
- **Action every few seconds:** click, drag, choose, place, sequence.
- **Visible consequence for every decision:** packets pass or bounce, the intruder gets in or gets caught, the coworker's face changes, the alert graph spikes or drops.
- **Mission-type rotation:** no two consecutive missions of the same type, and every 20-minute session mixes calm, frantic and build-and-watch.
- **Short text:** dialogue is 1–2 sentences. Instructions are shown with highlights, arrows and pulsing targets.
- **Writing:** warm, funny, Accra-specific characters with their own problems. No training-video voice.
- **Fail forward:** a failed mission plays the consequence, shows exactly what went wrong (often as a replay with the mistake highlighted), then offers a retry with a one-line hint.

## 6. Visual, motion and audio references

Summarised here. The full per-category picks, what we match, and how we check it are in `quality-references.md`. Art choices are in `art-direction.md`.
- **Environment:** Citizen Sleeper (painterly, moody, layered), Disco Elysium (painted light, atmosphere), Kentucky Route Zero (staging, negative space).
- **Character:** Hades (expressive portrait system, bold rim light), Citizen Sleeper (grounded, humane faces).
- **UI/HUD:** Destiny 2 (calm, premium HUD hierarchy), Cyberpunk 2077 (diegetic tech panels), Persona 5 (menu motion energy, used sparingly).
- **Tools:** Splunk ES / Microsoft Sentinel / Elastic, pfSense / PAN-OS, Nessus, Entra ID. Real enough to transfer.
- **Motion:** Persona 5 / Hades transitions for snap and character. Apple-style spring easing for physical calm.
- **Music/sound:** Citizen Sleeper OST (warm, melancholic synths), Deus Ex: Human Revolution (tense amber techno-ambience), Hacknet (driving electronic), plus West African guitar/percussion colour for the setting.
- **Course content:** the CompTIA Official Study Guide and CertMaster depth, checked objective by objective.

## 7. Browser and performance constraints

- **Old Mac, old browser.** Assume Safari 14–15 (macOS Catalina/Big Sur era) or Chrome ~100+.
  - Tailwind v4 needs Safari 16.4+ (cascade layers, `@property`, `color-mix`), so we use **Tailwind v3.4**, which supports much older browsers.
  - Vite builds with a downlevelled target (`safari14`, `chrome90`, `firefox90`).
  - `backdrop-filter` is used only for static panels, behind the Quality setting, with a solid fallback.
  - No `:has()` dependency, no container queries for core layout, no top-level await.
- **Audio:** MP3 for Safari compatibility, through Howler.js, which handles autoplay unlocking and HTML5 fallback.
- **Rendering:** CSS transforms/opacity for UI, Canvas 2D for the campus map, packet flows and particles. PixiJS v8 needs WebGL2/WebGPU, which is risky on old Macs. Canvas 2D is enough and predictable.
- **Animation:** GSAP for timelines (mature, fast, old-browser-safe), Svelte transitions for mount/unmount, CSS keyframes for ambient loops.
- **Assets:** painted backgrounds exported as WebP with JPEG fallback (Safari 14+ supports WebP on macOS 11+; Safari on Catalina only from 14), portraits as WebP/PNG. Lazy-loaded per chapter.

## Sources
- [InfoSec Institute: Security+ domains](https://www.infosecinstitute.com/resources/securityplus/the-security-cbk-domains-information-and-updates/)
- [Destination Certification: SY0-701 objectives](https://destcert.com/resources/security-plus-701-objectives/)
- [DEV Community: domain-by-domain breakdown](https://dev.to/nerdexam/comptia-security-exam-objectives-sy0-701-domain-by-domain-breakdown-2h7k)
- [StationX: SY0-701 vs SY0-801](https://app.stationx.net/articles/sy0-701-vs-sy0-801)
- [Dion Training: SY0-801](https://www.diontraining.com/blogs/news/comptia-security-sy0-801-what-we-know-about-the-new-exam)
- [InfoSec Institute: PBQs](https://infosecinstitute.com/resources/securityplus/security-exam-information-performance-based-questions/)
- [Training Camp: PBQs](https://trainingcamp.com/articles/comptia-security-performance-based-questions-what-they-are-and-how-to-prepare/)
- [FlashGenius: PBQs explained](https://flashgenius.net/blog-article/comptia-security-pbqs-explained-sy0-701-types-examples-and-how-to-prepare)
- [CrucialExams: is Security+ hard](https://crucialexams.com/posts/blog/is-comptia-security-hard-what-to-expect-pbqs-and-how-to-prepare)
- [CrucialExams: overlooked topics](https://crucialexams.com/posts/blog/the-most-overlooked-security-topics-that-show-up-on-the-exam-anyway)
- [Training Camp: domains ranked by difficulty](https://trainingcamp.com/articles/the-5-security-domains-ranked-by-difficulty-and-how-to-study-each-one/)
- [Open Exam Prep: hardest domains](https://open-exam-prep.com/blog/comptia-security-plus-sy0-701-hardest-domains-study-order-2026)
- [exam-labs: indicators of malicious activity](https://www.exam-labs.com/blog/?p=17465)
- [Clark et al. 2016, digital games for learning (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544)
- [Educational Psychology Review: productive failure / games](https://link.springer.com/article/10.1007/s10648-019-09498-w)
- NIST SP 800-61 (Computer Security Incident Handling Guide), NIST SP 800-115 (Technical Guide to Information Security Testing), PTES (Penetration Testing Execution Standard), MITRE ATT&CK: general professional references.
