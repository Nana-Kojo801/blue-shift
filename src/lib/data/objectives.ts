/** SY0-701 domains and objectives (see docs/objectives.md for every sub-bullet). */
export const DOMAINS = [
  { id: '1', name: 'General Security Concepts', weight: 12, color: '#4FD1D9' },
  { id: '2', name: 'Threats, Vulnerabilities & Mitigations', weight: 22, color: '#E8684A' },
  { id: '3', name: 'Security Architecture', weight: 18, color: '#F2A541' },
  { id: '4', name: 'Security Operations', weight: 28, color: '#5FD39B' },
  { id: '5', name: 'Program Management & Oversight', weight: 20, color: '#C9A0F2' },
] as const

export const OBJECTIVES: Record<string, string> = {
  '1.1': 'Types of security controls',
  '1.2': 'Fundamental security concepts',
  '1.3': 'Change management',
  '1.4': 'Cryptographic solutions',
  '2.1': 'Threat actors and motivations',
  '2.2': 'Threat vectors and attack surfaces',
  '2.3': 'Types of vulnerabilities',
  '2.4': 'Indicators of malicious activity',
  '2.5': 'Mitigation techniques',
  '3.1': 'Architecture models',
  '3.2': 'Securing enterprise infrastructure',
  '3.3': 'Protecting data',
  '3.4': 'Resilience and recovery',
  '4.1': 'Securing computing resources',
  '4.2': 'Asset management',
  '4.3': 'Vulnerability management',
  '4.4': 'Alerting and monitoring',
  '4.5': 'Enhancing enterprise security',
  '4.6': 'Identity and access management',
  '4.7': 'Automation and orchestration',
  '4.8': 'Incident response',
  '4.9': 'Data sources for investigations',
  '5.1': 'Security governance',
  '5.2': 'Risk management',
  '5.3': 'Third-party risk',
  '5.4': 'Security compliance',
  '5.5': 'Audits and assessments',
  '5.6': 'Security awareness',
}
export const OBJECTIVE_IDS = Object.keys(OBJECTIVES)
export const domainOf = (obj: string) => DOMAINS.find((d) => d.id === obj.split('.')[0])!
