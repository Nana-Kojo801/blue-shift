# CompTIA Security+ SY0-701: exam objectives (source of truth)

Source: CompTIA Security+ SY0-701 Exam Objectives, version 5.0 (the official PDF on comptia.org). Domain weights below match the official document and are confirmed by several independent study providers (see `research.md`). The sub-topic lists are written in our own words but follow the official bullets one to one, so every bullet can be traced in `coverage.md`.

**Exam facts:** max 90 questions, multiple choice plus performance-based questions (PBQs), 90 minutes, passing score 750 on a 100–900 scale.

**Version note (December 2026):** CompTIA launched SY0-801 on 17 November 2026. The English SY0-701 exam stays available until **11 June 2027**. Blue Shift targets SY0-701, as requested. Most 701 content carries over to 801, so the game will still help later. See `DECISIONS.md`.

| Domain | Weight | Objectives |
|---|---|---|
| 1.0 General Security Concepts | 12% | 1.1 – 1.4 |
| 2.0 Threats, Vulnerabilities, and Mitigations | 22% | 2.1 – 2.5 |
| 3.0 Security Architecture | 18% | 3.1 – 3.4 |
| 4.0 Security Operations | 28% | 4.1 – 4.9 |
| 5.0 Security Program Management and Oversight | 20% | 5.1 – 5.6 |

28 objectives in total.

---

## 1.0 General Security Concepts (12%)

### 1.1 Compare and contrast various types of security controls
- **Categories:** technical, managerial, operational, physical
- **Control types:** preventive, deterrent, detective, corrective, compensating, directive

### 1.2 Summarize fundamental security concepts
- Confidentiality, integrity, availability (CIA)
- Non-repudiation
- Authentication, authorization, accounting (AAA): authenticating people, authenticating systems, authorization models
- Gap analysis
- **Zero Trust:**
  - Control plane: adaptive identity, threat scope reduction, policy-driven access control, policy administrator, policy engine
  - Data plane: implicit trust zones, subject/system, policy enforcement point
- **Physical security:** bollards, access control vestibule, fencing, video surveillance, security guard, access badge, lighting, sensors (infrared, pressure, microwave, ultrasonic)
- **Deception and disruption:** honeypot, honeynet, honeyfile, honeytoken

### 1.3 Explain the importance of change management processes and the impact to security
- **Business processes:** approval process, ownership, stakeholders, impact analysis, test results, backout plan, maintenance window, standard operating procedure
- **Technical implications:** allow lists/deny lists, restricted activities, downtime, service restart, application restart, legacy applications, dependencies
- **Documentation:** updating diagrams, updating policies/procedures
- Version control

### 1.4 Explain the importance of using appropriate cryptographic solutions
- **PKI:** public key, private key, key escrow
- **Encryption:** levels (full-disk, partition, file, volume, database, record), transport/communication, asymmetric, symmetric, key exchange, algorithms, key length
- **Tools:** TPM, HSM, key management system, secure enclave
- **Obfuscation:** steganography, tokenization, data masking
- Hashing, salting, digital signatures, key stretching
- Blockchain, open public ledger
- **Certificates:** certificate authorities, CRLs, OCSP, self-signed, third-party, root of trust, CSR generation, wildcard

## 2.0 Threats, Vulnerabilities, and Mitigations (22%)

### 2.1 Compare and contrast common threat actors and motivations
- **Actors:** nation-state, unskilled attacker, hacktivist, insider threat, organized crime, shadow IT
- **Attributes:** internal/external, resources/funding, level of sophistication/capability
- **Motivations:** data exfiltration, espionage, service disruption, blackmail, financial gain, philosophical/political beliefs, ethical, revenge, disruption/chaos, war

### 2.2 Explain common threat vectors and attack surfaces
- Message-based (email, SMS, IM), image-based, file-based, voice call, removable device
- Vulnerable software (client-based vs agentless), unsupported systems and applications
- Unsecure networks (wireless, wired, Bluetooth), open service ports, default credentials
- Supply chain (managed service providers, vendors, suppliers)
- **Human vectors / social engineering:** phishing, vishing, smishing, misinformation/disinformation, impersonation, business email compromise, pretexting, watering hole, brand impersonation, typosquatting

### 2.3 Explain various types of vulnerabilities
- **Application:** memory injection, buffer overflow, race conditions (time-of-check, time-of-use), malicious update
- Operating system (OS)-based
- **Web-based:** SQL injection (SQLi), cross-site scripting (XSS)
- **Hardware:** firmware, end-of-life, legacy
- **Virtualization:** VM escape, resource reuse
- Cloud-specific
- **Supply chain:** service provider, hardware provider, software provider
- Cryptographic, misconfiguration
- **Mobile device:** side loading, jailbreaking
- Zero-day

### 2.4 Given a scenario, analyze indicators of malicious activity
- **Malware attacks:** ransomware, trojan, worm, spyware, bloatware, virus, keylogger, logic bomb, rootkit
- **Physical attacks:** brute force, RFID cloning, environmental
- **Network attacks:** DDoS (amplified, reflected), DNS attacks, wireless, on-path, credential replay, malicious code
- **Application attacks:** injection, buffer overflow, replay, privilege escalation, forgery, directory traversal
- **Cryptographic attacks:** downgrade, collision, birthday
- **Password attacks:** spraying, brute force
- **Indicators:** account lockout, concurrent session usage, blocked content, impossible travel, resource consumption, resource inaccessibility, out-of-cycle logging, published/documented, missing logs

### 2.5 Explain the purpose of mitigation techniques used to secure the enterprise
- Segmentation, access control (ACLs, permissions), application allow list, isolation, patching, encryption, monitoring, least privilege, configuration enforcement, decommissioning
- **Hardening techniques:** encryption, installing endpoint protection, host-based firewall, host-based intrusion prevention system (HIPS), disabling ports/protocols, changing default passwords, removing unnecessary software

## 3.0 Security Architecture (18%)

### 3.1 Compare and contrast security implications of different architecture models
- **Architecture and infrastructure concepts:** cloud (responsibility matrix, hybrid considerations, third-party vendors), infrastructure as code (IaC), serverless, microservices, network infrastructure (physical isolation / air-gapped, logical segmentation, software-defined networking (SDN)), on-premises, centralized vs decentralized, containerization, virtualization, IoT, industrial control systems (ICS) / SCADA, real-time operating system (RTOS), embedded systems, high availability
- **Considerations:** availability, resilience, cost, responsiveness, scalability, ease of deployment, risk transference, ease of recovery, patch availability, inability to patch, power, compute

### 3.2 Given a scenario, apply security principles to secure enterprise infrastructure
- **Infrastructure considerations:** device placement, security zones, attack surface, connectivity, failure modes (fail-open, fail-closed), device attributes (active vs passive, inline vs tap/monitor), network appliances (jump server, proxy server, IPS/IDS, load balancer, sensors), port security (802.1X, EAP), firewall types (WAF, UTM, NGFW, layer 4 / layer 7)
- **Secure communication/access:** VPN, remote access, tunneling (TLS, IPsec), SD-WAN, secure access service edge (SASE)
- Selection of effective controls

### 3.3 Compare and contrast concepts and strategies to protect data
- **Data types:** regulated, trade secret, intellectual property, legal information, financial information, human- and non-human-readable
- **Data classifications:** sensitive, confidential, public, restricted, private, critical
- **General considerations:** data states (at rest, in transit, in use), data sovereignty, geolocation
- **Methods to secure data:** geographic restrictions, encryption, hashing, masking, tokenization, obfuscation, segmentation, permission restrictions

### 3.4 Explain the importance of resilience and recovery in security architecture
- High availability (load balancing vs clustering)
- Site considerations (hot, cold, warm, geographic dispersion)
- Platform diversity, multi-cloud systems, continuity of operations
- Capacity planning (people, technology, infrastructure)
- **Testing:** tabletop exercises, failover, simulation, parallel processing
- **Backups:** onsite/offsite, frequency, encryption, snapshots, recovery, replication, journaling
- **Power:** generators, uninterruptible power supply (UPS)

## 4.0 Security Operations (28%)

### 4.1 Given a scenario, apply common security techniques to computing resources
- **Secure baselines:** establish, deploy, maintain
- **Hardening targets:** mobile devices, workstations, switches, routers, cloud infrastructure, servers, ICS/SCADA, embedded systems, RTOS, IoT devices
- **Wireless devices:** installation considerations (site surveys, heat maps)
- **Mobile solutions:** mobile device management (MDM), deployment models (BYOD, COPE, CYOD), connection methods (cellular, Wi-Fi, Bluetooth)
- **Wireless security settings:** WPA3, AAA / RADIUS, cryptographic protocols, authentication protocols
- **Application security:** input validation, secure cookies, static code analysis, code signing
- Sandboxing, monitoring

### 4.2 Explain the security implications of proper hardware, software, and data asset management
- Acquisition/procurement process
- Assignment/accounting (ownership, classification)
- Monitoring/asset tracking (inventory, enumeration)
- Disposal/decommissioning (sanitization, destruction, certification, data retention)

### 4.3 Explain various activities associated with vulnerability management
- **Identification methods:** vulnerability scan; application security (static analysis, dynamic analysis, package monitoring); threat feeds (OSINT, proprietary/third-party, information-sharing organization, dark web); penetration testing; responsible disclosure program (bug bounty program); system/process audit
- **Analysis:** confirmation (false positive, false negative), prioritize, CVSS, CVE, vulnerability classification, exposure factor, environmental variables, industry/organizational impact, risk tolerance
- **Response and remediation:** patching, insurance, segmentation, compensating controls, exceptions and exemptions
- **Validation of remediation:** rescanning, audit, verification
- Reporting

### 4.4 Explain security alerting and monitoring concepts and tools
- **Monitoring computing resources:** systems, applications, infrastructure
- **Activities:** log aggregation, alerting, scanning, reporting, archiving, alert response and remediation/validation (quarantine, alert tuning)
- **Tools:** Security Content Automation Protocol (SCAP), benchmarks, agents/agentless, SIEM, antivirus, data loss prevention (DLP), SNMP traps, NetFlow, vulnerability scanners

### 4.5 Given a scenario, modify enterprise capabilities to enhance security
- **Firewall:** rules, access lists, ports/protocols, screened subnets
- **IDS/IPS:** trends, signatures
- **Web filter:** agent-based, centralized proxy, URL scanning, content categorization, block rules, reputation
- **Operating system security:** Group Policy, SELinux
- **Implementation of secure protocols:** protocol selection, port selection, transport method
- DNS filtering
- **Email security:** DMARC, DKIM, SPF, gateway
- File integrity monitoring, DLP, network access control (NAC), EDR/XDR, user behavior analytics

### 4.6 Given a scenario, implement and maintain identity and access management
- Provisioning/de-provisioning user accounts, permission assignments and implications, identity proofing, federation
- Single sign-on (SSO): LDAP, OAuth, SAML
- Interoperability, attestation
- **Access controls:** mandatory, discretionary, role-based, rule-based, attribute-based, time-of-day restrictions, least privilege
- **Multifactor authentication:** implementations (biometrics, hard/soft tokens, security keys); factors (something you know, have, are; somewhere you are)
- **Password concepts:** best practices (length, complexity, reuse, expiration, age), password managers, passwordless
- **Privileged access management tools:** just-in-time permissions, password vaulting, ephemeral credentials

### 4.7 Explain the importance of automation and orchestration related to secure operations
- **Use cases:** user provisioning, resource provisioning, guard rails, security groups, ticket creation, escalation, enabling/disabling services and access, continuous integration and testing, integrations and APIs
- **Benefits:** efficiency/time saving, enforcing baselines, standard infrastructure configurations, scaling securely, employee retention, reaction time, workforce multiplier
- **Other considerations:** complexity, cost, single point of failure, technical debt, ongoing supportability

### 4.8 Explain appropriate incident response activities
- **Process:** preparation, detection, analysis, containment, eradication, recovery, lessons learned
- Training
- **Testing:** tabletop exercise, simulation
- Root cause analysis, threat hunting
- **Digital forensics:** legal hold, chain of custody, acquisition, reporting, preservation, e-discovery

### 4.9 Given a scenario, use data sources to support an investigation
- **Log data:** firewall logs, application logs, endpoint logs, OS-specific security logs, IPS/IDS logs, network logs, metadata
- **Data sources:** vulnerability scans, automated reports, dashboards, packet captures

## 5.0 Security Program Management and Oversight (20%)

### 5.1 Summarize elements of effective security governance
- Guidelines
- **Policies:** acceptable use policy (AUP), information security policies, business continuity, disaster recovery, incident response, software development lifecycle (SDLC), change management
- **Standards:** password, access control, physical security, encryption
- **Procedures:** change management, onboarding/offboarding, playbooks
- **External considerations:** regulatory, legal, industry, local/regional, national, global
- Monitoring and revision
- **Governance structures:** boards, committees, government entities, centralized/decentralized
- **Roles and responsibilities for systems and data:** owners, controllers, processors, custodians/stewards

### 5.2 Explain elements of the risk management process
- Risk identification
- **Risk assessment:** ad hoc, recurring, one-time, continuous
- **Risk analysis:** qualitative, quantitative, single loss expectancy (SLE), annualized loss expectancy (ALE), annualized rate of occurrence (ARO), probability, likelihood, exposure factor, impact
- **Risk register:** key risk indicators, risk owners, risk threshold
- Risk tolerance
- **Risk appetite:** expansionary, conservative, neutral
- **Risk management strategies:** transfer, accept (exemption, exception), avoid, mitigate
- Risk reporting
- **Business impact analysis:** recovery time objective (RTO), recovery point objective (RPO), mean time to repair (MTTR), mean time between failures (MTBF)

### 5.3 Explain the processes associated with third-party risk assessment and management
- **Vendor assessment:** penetration testing, right-to-audit clause, evidence of internal audits, independent assessments, supply chain analysis
- **Vendor selection:** due diligence, conflict of interest
- **Agreement types:** service-level agreement (SLA), memorandum of agreement (MOA), memorandum of understanding (MOU), master service agreement (MSA), work order / statement of work (WO/SOW), non-disclosure agreement (NDA), business partners agreement (BPA)
- Vendor monitoring, questionnaires, rules of engagement

### 5.4 Summarize elements of effective security compliance
- Compliance reporting (internal, external)
- **Consequences of non-compliance:** fines, sanctions, reputational damage, loss of license, contractual impacts
- **Compliance monitoring:** due diligence/care, attestation and acknowledgement, internal and external, automation
- **Privacy:** legal implications (local/regional, national, global), data subject, controller vs processor, ownership, data inventory and retention, right to be forgotten

### 5.5 Explain types and purposes of audits and assessments
- Attestation
- **Internal:** compliance, audit committee, self-assessments
- **External:** regulatory, examinations, assessment, independent third-party audit
- **Penetration testing:** physical, offensive, defensive, integrated, known environment, partially known environment, unknown environment, reconnaissance (passive, active)

### 5.6 Given a scenario, implement security awareness practices
- **Phishing:** campaigns, recognizing a phishing attempt, responding to reported suspicious messages
- **Anomalous behavior recognition:** risky, unexpected, unintentional
- **User guidance and training:** policy/handbooks, situational awareness, insider threat, password management, removable media and cables, social engineering, operational security, hybrid/remote work environments
- Reporting and monitoring (initial, recurring)
- Development, execution
