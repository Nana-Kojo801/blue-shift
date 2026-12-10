# Blue Shift: SY0-701 coverage matrix

Every SY0-701 objective, and every sub-topic group within it, maps to at least one mission that teaches it through play (**primary**) and usually one or more that reinforce it. Mission IDs refer to `game-design.md` §5. Cert Check and the review queue reinforce everything and are not listed per row.

**Status (Phase 3, built):** 28 / 28 objectives covered by the shipped missions, 0 gaps. The first section below is generated from the mission data by `src/lib/data/__tests__/coverage.test.ts`, and the test suite fails if it drifts. The hand-written sub-topic matrix after it is the design intent from Phase 1, kept for the sub-bullet detail.

---

<!-- coverage:start -->
## Built coverage (generated from the mission data)

**68 missions, 506 concepts, 167 bank questions. 28 / 28 objectives covered, 0 gaps.** Attacker seat in 16 missions; manager seat in 18.

"Listed by" = the mission names the objective in its header. "Practised in" = a scored element in the mission awards evidence for a concept of that objective. "Concepts" = concepts of the objective that missions score / all concepts of the objective in the Codex (the rest are reached through Quick Calls, the question bank and Cert Check).

### Domain 1: General Security Concepts (12%)

| Obj | Objective | Listed by | Practised in | Concepts | Bank Qs |
|---|---|---|---|---|---|
| 1.1 | Types of security controls | 1.1, 1.6 | 1.1, 3.4, 3.7, 4.2, 4.8 | 8 / 11 | 5 |
| 1.2 | Fundamental security concepts | 1.1, 1.4, 1.6, 2.6, 3.1, 3.4, 5.2, 6.8 | 1.1, 1.4, 1.6, 1.7, 2.6, 3.1, 5.2, 6.8 | 15 / 26 | 5 |
| 1.3 | Change management | 4.3 | 4.3 | 6 / 8 | 2 |
| 1.4 | Cryptographic solutions | 5.1, 5.2, 5.3, 5.4, 5.5, 5.7, 5.8 | 1.2, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 9.3 | 30 / 32 | 16 |

### Domain 2: Threats, Vulnerabilities & Mitigations (22%)

| Obj | Objective | Listed by | Practised in | Concepts | Bank Qs |
|---|---|---|---|---|---|
| 2.1 | Threat actors and motivations | 4.6, 8.6, 9.1, 9.2 | 4.6, 8.6, 9.2, 9.4 | 7 / 9 | 4 |
| 2.2 | Threat vectors and attack surfaces | 1.3, 2.3, 3.1, 3.2, 3.3, 3.5, 3.8, 6.3, 9.3 | 1.1, 1.3, 3.1, 3.2, 3.3, 3.5, 3.7, 3.8, 6.1, 6.3, 6.4, 8.4, 9.3 | 14 / 25 | 9 |
| 2.3 | Types of vulnerabilities | 4.4, 4.5, 4.7, 4.8, 6.3, 6.5, 8.4, 8.8, 9.3 | 4.4, 4.5, 4.7, 6.3, 6.5, 8.4, 9.3 | 15 / 22 | 8 |
| 2.4 | Indicators of malicious activity | 1.5, 1.7, 2.4, 2.5, 2.7, 3.4, 3.5, 4.4, 5.1, 5.6, 5.8, 6.4, 6.5, 7.1, 7.4, 7.8, 9.5 | 1.5, 1.7, 2.3, 2.4, 2.5, 2.7, 4.4, 5.1, 5.6, 5.8, 6.4, 6.5, 7.1, 7.4, 9.1, 9.5 | 30 / 42 | 20 |
| 2.5 | Mitigation techniques | 1.2, 2.1, 4.8 | 1.2, 1.4, 2.1, 3.5, 4.7, 4.8, 6.3, 8.8 | 10 / 18 | 4 |

### Domain 3: Security Architecture (18%)

| Obj | Objective | Listed by | Practised in | Concepts | Bank Qs |
|---|---|---|---|---|---|
| 3.1 | Architecture models | 2.1, 8.4, 8.8 | 2.1, 5.4, 6.3, 8.4, 8.8 | 13 / 24 | 6 |
| 3.2 | Securing enterprise infrastructure | 1.7, 2.1, 2.2, 2.5, 2.6, 2.7 | 1.7, 2.1, 2.2, 2.5, 2.6, 2.7, 4.8, 7.6, 8.8 | 14 / 24 | 10 |
| 3.3 | Protecting data | 5.5, 5.7 | 1.2, 3.7, 5.4, 5.5, 5.6, 5.7, 8.4 | 10 / 17 | 4 |
| 3.4 | Resilience and recovery | 7.5, 7.6, 7.7, 7.8 | 7.5, 7.6, 7.7 | 14 / 23 | 7 |

### Domain 4: Security Operations (28%)

| Obj | Objective | Listed by | Practised in | Concepts | Bank Qs |
|---|---|---|---|---|---|
| 4.1 | Securing computing resources | 1.2, 2.5, 3.5, 4.4, 4.5, 4.7, 8.8, 9.3 | 1.2, 2.5, 3.5, 3.7, 4.4, 4.5, 4.7, 4.8, 6.3, 9.3 | 15 / 17 | 5 |
| 4.2 | Asset management | 8.6 | 8.6 | 6 / 7 | 3 |
| 4.3 | Vulnerability management | 2.3, 4.1, 4.2, 4.5, 4.6, 4.8, 6.2, 6.6, 9.1 | 1.2, 2.3, 4.1, 4.2, 4.5, 4.6, 4.7, 4.8, 6.2, 6.6, 9.1 | 15 / 22 | 6 |
| 4.4 | Alerting and monitoring | 1.5, 2.7, 4.1, 6.7, 8.7 | 2.7, 4.1, 6.7, 7.4, 8.4, 8.7, 9.4, 9.5 | 7 / 17 | 4 |
| 4.5 | Enhancing enterprise security | 1.3, 1.7, 2.2, 2.4, 2.7, 3.6, 5.6, 9.4, 9.5 | 1.2, 1.5, 1.7, 2.2, 2.4, 2.5, 3.6, 5.6, 9.4 | 13 / 25 | 7 |
| 4.6 | Identity and access management | 1.4, 1.7, 9.4 | 1.4, 1.7, 2.4, 2.5, 3.7, 5.1, 6.4, 8.7, 9.4 | 14 / 36 | 10 |
| 4.7 | Automation and orchestration | 8.5 | 8.5 | 4 / 9 | 3 |
| 4.8 | Incident response | 6.7, 7.2, 7.3, 7.7, 7.8, 8.9, 9.1, 9.5 | 6.7, 6.8, 7.2, 7.3, 7.4, 7.7, 7.8, 8.5, 8.9, 9.1, 9.3, 9.4, 9.5 | 13 / 22 | 7 |
| 4.9 | Data sources for investigations | 1.5, 3.8, 5.8, 7.4 | 1.5, 3.8, 9.1, 9.5 | 6 / 13 | 9 |

### Domain 5: Program Management & Oversight (20%)

| Obj | Objective | Listed by | Practised in | Concepts | Bank Qs |
|---|---|---|---|---|---|
| 5.1 | Security governance | 3.7, 7.7, 8.3 | 3.7, 8.3, 8.6 | 10 / 18 | 4 |
| 5.2 | Risk management | 4.2, 7.5, 8.1, 8.9 | 7.5, 8.1 | 9 / 26 | 10 |
| 5.3 | Third-party risk | 6.1, 8.2, 8.9, 9.3 | 4.6, 6.1, 6.4, 8.2, 8.9 | 14 / 16 | 7 |
| 5.4 | Security compliance | 8.7, 8.9, 9.5 | 8.7, 8.9, 9.5 | 8 / 10 | 2 |
| 5.5 | Audits and assessments | 2.3, 6.1, 6.2, 6.4, 6.6, 6.7, 6.8, 8.7 | 2.3, 4.6, 6.1, 6.2, 6.4, 6.5, 6.6, 6.7, 7.4, 8.7 | 14 / 19 | 4 |
| 5.6 | Security awareness | 1.3, 3.1, 3.2, 3.3, 3.5, 3.7, 3.8, 9.4 | 1.1, 3.1, 3.2, 3.3, 3.7, 9.4 | 7 / 10 | 4 |

Attacker-seat missions: 2.1, 2.3, 2.4, 3.3, 3.4, 4.4, 5.1, 5.6, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.8, 8.4.

<!-- coverage:end -->

---

## 1. Design matrix (Phase 1, by sub-topic)

### Domain 1: General Security Concepts (12%)

| Obj | Sub-topic group | Primary | Reinforced in |
|---|---|---|---|
| 1.1 | Control categories: technical, managerial, operational, physical | 1.1 Badge In | 1.6, 3.4, 8.3 |
| 1.1 | Control types: preventive, deterrent, detective, corrective, compensating, directive | 1.1 Badge In | 3.4, 4.8 (compensating), 8.1 |
| 1.2 | CIA, non-repudiation | 1.6 Ticket Rush | 5.2 (signatures), 7.8 |
| 1.2 | AAA: authenticating people/systems, authorization models | 1.4 Who Goes There | 1.6, 9.4 |
| 1.2 | Gap analysis | 8.7 The Regulator Calls | 6.7, 8.3 |
| 1.2 | Zero Trust: control plane (adaptive identity, threat scope reduction, policy-driven access, policy administrator, policy engine) | 2.6 Café Office | 9.5 |
| 1.2 | Zero Trust: data plane (implicit trust zones, subject/system, PEP) | 2.6 Café Office | 2.1 |
| 1.2 | Physical: bollards, vestibule, fencing, video surveillance, guard, badge, lighting | 3.4 Night Watch | 1.1, 3.1, 8.8 |
| 1.2 | Sensors: infrared, pressure, microwave, ultrasonic | 3.4 Night Watch | 8.8 |
| 1.2 | Deception: honeypot, honeynet, honeyfile, honeytoken | 6.8 Live Fire | 9.1 |
| 1.3 | Business processes: approval, ownership, stakeholders, impact analysis, test results, backout plan, maintenance window, SOP | 4.3 The Change Board | 4.8 |
| 1.3 | Technical implications: allow/deny lists, restricted activities, downtime, service/app restart, legacy apps, dependencies | 4.3 The Change Board | 2.2, 8.5 |
| 1.3 | Documentation (diagrams, policies/procedures), version control | 4.3 The Change Board | 8.3, 8.4 (IaC in version control) |
| 1.4 | PKI: public/private key, key escrow | 5.2 Two Keys | 5.4 |
| 1.4 | Encryption levels: full-disk, partition, file, volume, database, record | 5.4 The Vault | 1.2 |
| 1.4 | Transport encryption, symmetric vs asymmetric, key exchange, algorithms, key length | 5.2 Two Keys | 2.4, 5.6 |
| 1.4 | Tools: TPM, HSM, KMS, secure enclave | 5.4 The Vault | 5.8 |
| 1.4 | Obfuscation: steganography, tokenization, data masking | 5.5 Label Everything | 5.4 |
| 1.4 | Hashing, salting, key stretching | 5.1 Grinder | 7.3 (evidence hashing) |
| 1.4 | Digital signatures | 5.2 Two Keys | 4.5, 9.3 (code signing) |
| 1.4 | Blockchain, open public ledger | 5.7 Where Data Lives | — |
| 1.4 | Certificates: CAs, CRL, OCSP, self-signed, third-party, root of trust, CSR, wildcard | 5.3 Chain of Trust | 5.8 |

### Domain 2: Threats, Vulnerabilities, and Mitigations (22%)

| Obj | Sub-topic group | Primary | Reinforced in |
|---|---|---|---|
| 2.1 | Actors: nation-state, unskilled attacker, hacktivist, insider, organized crime, shadow IT | 9.2 Who Is Harmattan? | 8.6 (shadow IT), 9.4 (insider), story throughout |
| 2.1 | Attributes: internal/external, resources/funding, sophistication | 9.2 Who Is Harmattan? | 2.3 |
| 2.1 | Motivations: exfiltration, espionage, disruption, blackmail, financial gain, political, ethical, revenge, chaos, war | 9.2 Who Is Harmattan? | 4.6 (ethical), 9.4 (revenge), 7.8 (blackmail) |
| 2.2 | Message-based (email, SMS, IM), image-based, file-based, voice call | 1.3 Inbox Zero | 3.2, 3.8 |
| 2.2 | Removable device | 3.5 Lost and Found | 3.7 |
| 2.2 | Vulnerable software (client-based vs agentless), unsupported systems/apps | 6.3 Knock Knock | 4.1 |
| 2.2 | Unsecure networks (wireless, wired, Bluetooth) | 2.5 Signal Strength | 5.6 |
| 2.2 | Open service ports, default credentials | 2.3 Know Thyself | 6.3, 2.7 |
| 2.2 | Supply chain: MSPs, vendors, suppliers | 9.3 The Update | 8.2 |
| 2.2 | Human vectors: phishing, vishing, smishing, mis/disinformation, impersonation, BEC, pretexting, watering hole, brand impersonation, typosquatting | 1.3 Inbox Zero, 3.2 Line 4, 3.8 Wire Transfer | 3.1, 3.3 |
| 2.3 | Application: memory injection, buffer overflow, race conditions (TOC/TOU), malicious update | 4.5 Race Condition | 9.3 |
| 2.3 | OS-based | 6.5 Up and Across | 4.1 |
| 2.3 | Web-based: SQLi, XSS | 4.4 Inject | 4.8 |
| 2.3 | Hardware: firmware, end-of-life, legacy | 6.3 Knock Knock | 8.8 |
| 2.3 | Virtualization: VM escape, resource reuse | 6.5 Up and Across | 8.4 |
| 2.3 | Cloud-specific, misconfiguration | 8.4 Cloud Lift | 2.2 |
| 2.3 | Supply chain: service/hardware/software provider | 9.3 The Update | 8.2 |
| 2.3 | Cryptographic | 5.6 Downgrade | 5.1 |
| 2.3 | Mobile: side loading, jailbreaking | 4.7 Field Agents | — |
| 2.3 | Zero-day | 4.8 Zero Day | 9.3 |
| 2.4 | Malware: ransomware, trojan, worm, spyware, bloatware, virus, keylogger, logic bomb, rootkit | 7.1 Patient Zero | 3.5, 7.2, 7.8 |
| 2.4 | Physical: brute force, RFID cloning, environmental | 3.4 Night Watch, 6.4 Foothold | 7.6 (environmental) |
| 2.4 | Network: DDoS (amplified, reflected), DNS attacks, wireless, on-path, credential replay, malicious code | 2.7 Harmattan Rising | 2.4, 2.5, 5.6, 6.5 |
| 2.4 | Application: injection, buffer overflow, replay, privilege escalation, forgery, directory traversal | 4.4 Inject | 6.5 |
| 2.4 | Cryptographic: downgrade, collision, birthday | 5.6 Downgrade, 5.1 Grinder | 5.8 |
| 2.4 | Password: spraying, brute force | 1.5 Noise on the Wire | 1.7, 5.1 |
| 2.4 | Indicators: account lockout, concurrent sessions, blocked content, impossible travel, resource consumption/inaccessibility, out-of-cycle logging, published/documented, missing logs | 1.7 Credential Storm, 7.4 Follow the Logs | 1.5, 2.7, 9.1 |
| 2.5 | Segmentation, access control (ACLs, permissions), app allow list, isolation | 2.1 Draw the Line | 2.2, 4.8, 8.8 |
| 2.5 | Patching, encryption, monitoring, least privilege, configuration enforcement, decommissioning | 1.2 Desk Setup | 4.2, 1.4, 8.6 |
| 2.5 | Hardening: encryption, endpoint protection, host firewall, HIPS, disabling ports/protocols, default password changes, removing unnecessary software | 1.2 Desk Setup | 6.3, 8.8 |

### Domain 3: Security Architecture (18%)

| Obj | Sub-topic group | Primary | Reinforced in |
|---|---|---|---|
| 3.1 | Cloud: responsibility matrix, hybrid, third-party vendors | 8.4 Cloud Lift | 5.7 |
| 3.1 | IaC, serverless, microservices, containerization, virtualization | 8.4 Cloud Lift | 8.5 |
| 3.1 | Network infrastructure: air-gapped, logical segmentation, SDN | 2.1 Draw the Line | 8.8 |
| 3.1 | On-premises, centralized vs decentralized | 8.4 Cloud Lift | 2.1 |
| 3.1 | IoT, ICS/SCADA, RTOS, embedded, high availability | 8.8 Smart Building | 7.6 (HA) |
| 3.1 | Considerations: availability, resilience, cost, responsiveness, scalability, ease of deployment, risk transference, ease of recovery, patch availability, inability to patch, power, compute | 8.4 Cloud Lift, 8.8 Smart Building | 7.6 |
| 3.2 | Device placement, security zones, attack surface, connectivity | 2.1 Draw the Line | 2.7 |
| 3.2 | Failure modes (fail-open, fail-closed), active vs passive, inline vs tap/monitor | 2.1 Draw the Line | 7.6 |
| 3.2 | Appliances: jump server, proxy, IPS/IDS, load balancer, sensors | 2.1 Draw the Line | 2.7 |
| 3.2 | Port security: 802.1X, EAP | 2.5 Signal Strength | — |
| 3.2 | Firewall types: WAF, UTM, NGFW, layer 4 / layer 7 | 2.2 Rules of the Road | 1.7, 4.8 |
| 3.2 | Secure communication/access: VPN, remote access, tunneling (TLS, IPsec), SD-WAN, SASE | 2.6 Café Office | 2.7 |
| 3.2 | Selection of effective controls | 2.1 Draw the Line | every boss |
| 3.3 | Data types: regulated, trade secret, IP, legal, financial, human-/non-human-readable | 5.5 Label Everything | 8.7 |
| 3.3 | Classifications: sensitive, confidential, public, restricted, private, critical | 5.5 Label Everything | 8.6 |
| 3.3 | Data states (rest, transit, use), sovereignty, geolocation | 5.7 Where Data Lives | 5.4, 5.5 |
| 3.3 | Methods: geographic restrictions, encryption, hashing, masking, tokenization, obfuscation, segmentation, permission restrictions | 5.5 Label Everything | 5.7 |
| 3.4 | High availability: load balancing vs clustering | 7.6 Dumsor | 2.1 |
| 3.4 | Sites: hot, cold, warm, geographic dispersion | 7.6 Dumsor | 7.7 |
| 3.4 | Platform diversity, multi-cloud, continuity of operations, capacity planning | 7.6 Dumsor | 7.7, 8.4 |
| 3.4 | Testing: tabletop, failover, simulation, parallel processing | 7.7 Tabletop | 7.6 |
| 3.4 | Backups: onsite/offsite, frequency, encryption, snapshots, recovery, replication, journaling | 7.5 Restore Point | 7.8 |
| 3.4 | Power: generators, UPS | 7.6 Dumsor | — |

### Domain 4: Security Operations (28%)

| Obj | Sub-topic group | Primary | Reinforced in |
|---|---|---|---|
| 4.1 | Secure baselines: establish, deploy, maintain | 1.2 Desk Setup | 8.7 (benchmarks) |
| 4.1 | Hardening targets: mobile, workstations, switches, routers, cloud, servers, ICS/SCADA, embedded, RTOS, IoT | 8.8 Smart Building | 1.2, 4.7, 8.4 |
| 4.1 | Wireless: site surveys, heat maps; WPA3, AAA/RADIUS, crypto/auth protocols | 2.5 Signal Strength | — |
| 4.1 | Mobile: MDM, BYOD/COPE/CYOD, cellular/Wi-Fi/Bluetooth | 4.7 Field Agents | — |
| 4.1 | App security: input validation, secure cookies, static code analysis, code signing | 4.4 Inject, 4.5 Race Condition | 9.3 |
| 4.1 | Sandboxing, monitoring | 3.5 Lost and Found | 7.1 |
| 4.2 | Acquisition/procurement, assignment/accounting (ownership, classification) | 8.6 Asset Graveyard | 8.2 |
| 4.2 | Monitoring/asset tracking: inventory, enumeration | 8.6 Asset Graveyard | 6.3 |
| 4.2 | Disposal: sanitization, destruction, certification, data retention | 8.6 Asset Graveyard | 8.7 |
| 4.3 | Identification: vulnerability scan, static/dynamic analysis, package monitoring | 4.1 Scan Day, 4.5 Race Condition | 8.4 |
| 4.3 | Threat feeds: OSINT, proprietary/third-party, info-sharing orgs, dark web | 9.1 Hunt | 2.3, 6.2 |
| 4.3 | Penetration testing, responsible disclosure / bug bounty, system/process audit | 6.1–6.6 (Red Shift), 4.6 Bounty Hunter | 8.7 |
| 4.3 | Analysis: false positive/negative, prioritize, CVSS, CVE, classification, exposure factor, environmental variables, impact, risk tolerance | 4.2 Triage Board | 4.1 |
| 4.3 | Response: patching, insurance, segmentation, compensating controls, exceptions/exemptions | 4.8 Zero Day | 4.2 |
| 4.3 | Validation: rescanning, audit, verification; reporting | 4.8 Zero Day | 6.6 |
| 4.4 | Monitoring systems, applications, infrastructure | 1.5 Noise on the Wire | 7.4 |
| 4.4 | Activities: log aggregation, alerting, scanning, reporting, archiving, alert response (quarantine, alert tuning) | 6.7 Purple Hour | 1.5, 7.2 |
| 4.4 | Tools: SCAP, benchmarks, agents/agentless, SIEM, antivirus, DLP, SNMP traps, NetFlow, vulnerability scanners | 1.5 (SIEM), 2.7 (NetFlow), 8.7 (SCAP/benchmarks) | 4.1, 9.4 |
| 4.5 | Firewall: rules, access lists, ports/protocols, screened subnets | 2.2 Rules of the Road | 2.7, 1.7 |
| 4.5 | IDS/IPS: trends, signatures | 2.1 Draw the Line | 6.7 |
| 4.5 | Web filter: agent-based, centralized proxy, URL scanning, content categorization, block rules, reputation | 9.4 Insider | 3.3 |
| 4.5 | OS security: Group Policy, SELinux | 1.2 Desk Setup | 8.8 |
| 4.5 | Secure protocols: protocol selection, port selection, transport method | 2.4 Ports of Call | 5.6 |
| 4.5 | DNS filtering | 9.4 Insider | 7.2 |
| 4.5 | Email security: DMARC, DKIM, SPF, gateway | 3.6 Lock the Mailroom | 1.3 |
| 4.5 | File integrity monitoring, DLP, NAC, EDR/XDR, user behavior analytics | 9.4 Insider | 3.5, 7.1 |
| 4.6 | Provisioning/de-provisioning, permissions, identity proofing | 1.4 Who Goes There | 9.4 |
| 4.6 | Federation, SSO (LDAP, OAuth, SAML), interoperability, attestation | 1.4 Who Goes There | 8.4 |
| 4.6 | Access controls: MAC, DAC, RBAC, rule-based, ABAC, time-of-day, least privilege | 1.4 Who Goes There | 2.6 |
| 4.6 | MFA: biometrics, hard/soft tokens, security keys; know/have/are/where | 1.4 Who Goes There | 1.7 |
| 4.6 | Passwords: length, complexity, reuse, expiration, age; managers; passwordless | 1.4 Who Goes There | 5.1, 3.7 |
| 4.6 | PAM: JIT permissions, password vaulting, ephemeral credentials | 9.4 Insider | 1.4 |
| 4.7 | Use cases: user/resource provisioning, guard rails, security groups, tickets, escalation, enable/disable services, CI/testing, APIs | 8.5 Autopilot | 8.4 |
| 4.7 | Benefits and considerations: efficiency, baselines, scaling, retention, reaction time, workforce multiplier; complexity, cost, SPOF, tech debt, supportability | 8.5 Autopilot | — |
| 4.8 | Process: preparation, detection, analysis, containment, eradication, recovery, lessons learned | 7.2 Contain It, 7.8 Ransom Night | 2.7, 8.9 |
| 4.8 | Training, testing (tabletop, simulation) | 7.7 Tabletop | 6.8 |
| 4.8 | Root cause analysis, threat hunting | 7.8 Ransom Night, 9.1 Hunt | 6.7 |
| 4.8 | Digital forensics: legal hold, chain of custody, acquisition, reporting, preservation, e-discovery | 7.3 Bag and Tag | 9.4 |
| 4.9 | Log data: firewall, application, endpoint, OS security, IPS/IDS, network logs, metadata | 7.4 Follow the Logs | 1.5, 3.8 (metadata) |
| 4.9 | Data sources: vulnerability scans, automated reports, dashboards, packet captures | 7.4 Follow the Logs | 4.1, 2.4 |

### Domain 5: Security Program Management and Oversight (20%)

| Obj | Sub-topic group | Primary | Reinforced in |
|---|---|---|---|
| 5.1 | Guidelines; policies (AUP, infosec, BC, DR, IR, SDLC, change management) | 8.3 Who Owns This? | 3.7 (AUP), 7.7 |
| 5.1 | Standards (password, access control, physical, encryption) | 8.3 Who Owns This? | — |
| 5.1 | Procedures (change management, onboarding/offboarding, playbooks) | 8.3 Who Owns This? | 4.3, 1.4, 8.5 |
| 5.1 | External considerations (regulatory, legal, industry, local/regional, national, global); monitoring and revision | 8.3 Who Owns This? | 8.7 |
| 5.1 | Governance structures (boards, committees, government entities, centralized/decentralized) | 8.3 Who Owns This? | 8.9 |
| 5.1 | Roles: owners, controllers, processors, custodians/stewards | 8.3 Who Owns This? | 8.7 |
| 5.2 | Risk identification, assessment (ad hoc, recurring, one-time, continuous) | 8.1 Risk Ledger | — |
| 5.2 | Analysis: qualitative, quantitative, SLE, ALE, ARO, probability, likelihood, EF, impact | 8.1 Risk Ledger | 4.2 |
| 5.2 | Risk register: KRIs, owners, threshold; tolerance; appetite (expansionary, conservative, neutral) | 8.1 Risk Ledger | 4.2 |
| 5.2 | Strategies: transfer, accept (exemption, exception), avoid, mitigate; reporting | 8.1 Risk Ledger | 4.8, 8.9 |
| 5.2 | BIA: RTO, RPO, MTTR, MTBF | 7.5 Restore Point | 7.6 |
| 5.3 | Vendor assessment: pentesting, right-to-audit, internal audit evidence, independent assessments, supply chain analysis | 8.2 Vendor Day | 9.3 |
| 5.3 | Vendor selection: due diligence, conflict of interest | 8.2 Vendor Day | — |
| 5.3 | Agreements: SLA, MOA, MOU, MSA, WO/SOW, NDA, BPA | 8.2 Vendor Day | 6.1 |
| 5.3 | Vendor monitoring, questionnaires, rules of engagement | 8.2 Vendor Day, 6.1 The Paperwork | 9.3 |
| 5.4 | Compliance reporting (internal, external); consequences (fines, sanctions, reputation, license, contracts) | 8.7 The Regulator Calls | 8.9 |
| 5.4 | Monitoring: due diligence/care, attestation and acknowledgement, internal/external, automation | 8.7 The Regulator Calls | 8.5 |
| 5.4 | Privacy: legal implications, data subject, controller vs processor, ownership, inventory and retention, right to be forgotten | 8.7 The Regulator Calls | 5.7 |
| 5.5 | Attestation; internal (compliance, audit committee, self-assessment); external (regulatory, examinations, assessment, independent third-party) | 8.7 The Regulator Calls | 8.9 |
| 5.5 | Pentesting: physical, offensive, defensive, integrated | 6.4 Foothold, 6.8 Live Fire | 6.7 |
| 5.5 | Environments: known, partially known, unknown | 6.1 The Paperwork | — |
| 5.5 | Reconnaissance: passive, active | 2.3 Know Thyself, 6.2 Footprints | — |
| 5.6 | Phishing: campaigns, recognizing attempts, responding to reports | 3.3 Gone Phishing, 1.3 Inbox Zero | 3.8 |
| 5.6 | Anomalous behavior: risky, unexpected, unintentional | 9.4 Insider | 3.7 |
| 5.6 | Training: policy/handbooks, situational awareness, insider threat, password management, removable media and cables, social engineering, OPSEC, hybrid/remote | 3.7 Clean Desk, 3.5 Lost and Found | 3.1, 3.2 |
| 5.6 | Reporting and monitoring (initial, recurring); development, execution | 3.3 Gone Phishing | — |

## 2. Gaps and thin spots

**Gaps:** none at design level.

**Thin spots** (primary coverage in only one mission). These get extra review-queue variants and Cert Check items:
- 1.4 blockchain / open public ledger
- 2.3 mobile (side loading, jailbreaking)
- 3.2 port security (802.1X/EAP)
- 3.4 power
- 4.1 wireless and mobile
- 4.7 automation
- 5.1 standards
- 5.3 vendor selection
- 5.5 environment types

## 3. Perspective balance

The exam spans attacker, defender and manager thinking. Missions are tagged by the seat you play.

| Perspective | Missions where it is the primary seat | Missions with a substantial segment in that seat |
|---|---|---|
| **Attacker** (red, authorised and simulated) | 2.3, 3.3, 4.4, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6 (9) | + 2.1 (release the worm), 2.4 (on-path sniffer), 3.4 (plan the intrusion), 5.1 (cracking rig), 5.6 (downgrade), 6.8 (red round), 8.4 (bucket hunter), 9.5 (predict the APT): **17 total, 25% of missions** |
| **Defender** (blue) | 46 | — |
| **Manager** (GRC/leadership) | 4.3, 4.6, 5.7, 7.7, 8.1, 8.2, 8.3, 8.7, 8.9 (9) | + 1.4, 4.2, 4.8, 6.1, 6.6, 7.8, 9.2, 9.5: **17 total** |

**Offensive topics are fully represented.** Attack types (2.4), vulnerabilities (2.3), threat actors (2.1), attack vectors (2.2), recon and pentest (5.5), RoE (5.3), bug bounty and disclosure (4.3) and deception (1.2) each have at least one mission played from or including the attacker's seat. Every attacker mission ends by showing detection and mitigation.

## 4. Gameplay vs exam weight

See `game-design.md` §7. Planned play-time share: D1 ~13% · D2 ~22% · D3 ~17% · D4 ~28% · D5 ~20%, within ±1% of exam weights.
