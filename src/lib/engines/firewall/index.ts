/**
 * Gatekeeper firewall engine.
 * Stateless packet-filter semantics as taught in Security+ 4.5:
 * ordered rules, FIRST MATCH WINS, implicit deny at the end.
 */

export type Proto = 'tcp' | 'udp' | 'icmp' | 'any'
export type Action = 'allow' | 'deny'

export interface Rule {
  id: string
  action: Action
  proto: Proto
  /** 'any', a zone name (e.g. 'WAN'), an IPv4 address or a CIDR block. */
  src: string
  dst: string
  /** Destination port: 'any', a single port, or an inclusive range. */
  dport: 'any' | number | [number, number]
  enabled?: boolean
  log?: boolean
  comment?: string
}

export interface Packet {
  proto: Exclude<Proto, 'any'>
  srcZone: string
  srcIp: string
  dstZone: string
  dstIp: string
  dport?: number
}

export interface Verdict {
  action: Action
  /** id of the rule that matched, or null for the implicit deny. */
  ruleId: string | null
  index: number
}

export function ipToInt(ip: string): number | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip.trim())
  if (!m) return null
  const parts = m.slice(1).map(Number)
  if (parts.some((p) => p > 255)) return null
  return ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]
}

export function inCidr(ip: string, cidr: string): boolean {
  const [base, bitsStr] = cidr.split('/')
  const bits = bitsStr === undefined ? 32 : Number(bitsStr)
  const a = ipToInt(ip)
  const b = ipToInt(base)
  if (a === null || b === null || !(bits >= 0 && bits <= 32)) return false
  if (bits === 0) return true
  const mask = (0xffffffff << (32 - bits)) >>> 0
  return (a & mask) === (b & mask)
}

const isAddr = (s: string) => /^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/.test(s.trim())

export function matchAddr(spec: string, zone: string, ip: string): boolean {
  const s = spec.trim()
  if (s === 'any' || s === '*') return true
  if (isAddr(s)) return inCidr(ip, s)
  return s.toUpperCase() === zone.toUpperCase()
}

export function matchPort(spec: Rule['dport'], port: number | undefined): boolean {
  if (spec === 'any') return true
  if (port === undefined) return false
  if (typeof spec === 'number') return spec === port
  return port >= spec[0] && port <= spec[1]
}

export function matches(rule: Rule, p: Packet): boolean {
  if (rule.enabled === false) return false
  if (rule.proto !== 'any' && rule.proto !== p.proto) return false
  if (!matchAddr(rule.src, p.srcZone, p.srcIp)) return false
  if (!matchAddr(rule.dst, p.dstZone, p.dstIp)) return false
  // ICMP has no ports; a port-specific rule never matches it.
  if (p.proto === 'icmp') return rule.dport === 'any'
  return matchPort(rule.dport, p.dport)
}

export function evaluate(rules: readonly Rule[], p: Packet): Verdict {
  for (let i = 0; i < rules.length; i++) {
    if (matches(rules[i], p)) return { action: rules[i].action, ruleId: rules[i].id, index: i }
  }
  return { action: 'deny', ruleId: null, index: rules.length }
}

/**
 * Finds rules that can never match because an earlier rule already covers
 * every packet they would match ("shadowed" rules), a classic misconfiguration.
 * Conservative check on identical-or-broader fields.
 */
export function shadowed(rules: readonly Rule[]): string[] {
  const out: string[] = []
  const covers = (a: Rule, b: Rule) =>
    a.enabled !== false &&
    (a.proto === 'any' || a.proto === b.proto) &&
    (a.src === 'any' || a.src === b.src) &&
    (a.dst === 'any' || a.dst === b.dst) &&
    (a.dport === 'any' || JSON.stringify(a.dport) === JSON.stringify(b.dport))
  rules.forEach((r, i) => {
    if (r.enabled === false) return
    for (let j = 0; j < i; j++) if (covers(rules[j], r)) { out.push(r.id); break }
  })
  return out
}

/**
 * Partial overlaps with opposite actions: an earlier rule that silently overrides part of a
 * later one (e.g. "allow any → MGMT 3389" placed above "deny WAN → MGMT any").
 */
export interface Conflict { earlier: string; later: string }
export function conflicts(rules: readonly Rule[]): Conflict[] {
  const on = rules.filter((r) => r.enabled !== false)
  const addrOverlap = (a: string, b: string) => a === 'any' || b === 'any' || a.toUpperCase() === b.toUpperCase() || (isAddr(a) && isAddr(b) && (inCidr(a.split('/')[0], b) || inCidr(b.split('/')[0], a)))
  const range = (p: Rule['dport']): [number, number] => (p === 'any' ? [0, 65535] : typeof p === 'number' ? [p, p] : p)
  const portOverlap = (a: Rule['dport'], b: Rule['dport']) => { const [a0, a1] = range(a), [b0, b1] = range(b); return a0 <= b1 && b0 <= a1 }
  const out: Conflict[] = []
  on.forEach((late, j) => {
    for (let i = 0; i < j; i++) {
      const e = on[i]
      if (e.action === late.action) continue
      if (!(e.proto === 'any' || late.proto === 'any' || e.proto === late.proto)) continue
      if (addrOverlap(e.src, late.src) && addrOverlap(e.dst, late.dst) && portOverlap(e.dport, late.dport)) out.push({ earlier: e.id, later: late.id })
    }
  })
  return out
}

export const WELL_KNOWN: Record<number, string> = {
  20: 'FTP-DATA', 21: 'FTP', 22: 'SSH', 23: 'TELNET', 25: 'SMTP', 53: 'DNS', 67: 'DHCP', 69: 'TFTP',
  80: 'HTTP', 88: 'KERBEROS', 110: 'POP3', 123: 'NTP', 143: 'IMAP', 161: 'SNMP', 389: 'LDAP',
  443: 'HTTPS', 445: 'SMB', 465: 'SMTPS', 514: 'SYSLOG', 587: 'SUBMISSION', 636: 'LDAPS',
  993: 'IMAPS', 995: 'POP3S', 1433: 'MSSQL', 1812: 'RADIUS', 3306: 'MYSQL', 3389: 'RDP',
  5432: 'POSTGRES', 5900: 'VNC', 8080: 'HTTP-ALT',
}

export function portLabel(spec: Rule['dport']): string {
  if (spec === 'any') return 'any'
  if (typeof spec === 'number') return WELL_KNOWN[spec] ? `${spec} ${WELL_KNOWN[spec]}` : String(spec)
  return `${spec[0]}-${spec[1]}`
}

/** iptables-style rendering so the in-game syntax transfers to real consoles. */
export function toIptables(rule: Rule, zoneIf: Record<string, string> = {}): string {
  const parts = ['-A FORWARD']
  const addr = (flag: string, ifFlag: string, v: string) => {
    if (v === 'any') return
    if (isAddr(v)) parts.push(`${flag} ${v}`)
    else parts.push(`${ifFlag} ${zoneIf[v] ?? v.toLowerCase()}`)
  }
  addr('-s', '-i', rule.src)
  addr('-d', '-o', rule.dst)
  if (rule.proto !== 'any') parts.push(`-p ${rule.proto}`)
  if (rule.dport !== 'any' && rule.proto !== 'icmp') {
    parts.push(`--dport ${typeof rule.dport === 'number' ? rule.dport : `${rule.dport[0]}:${rule.dport[1]}`}`)
  }
  parts.push(`-j ${rule.action === 'allow' ? 'ACCEPT' : 'DROP'}`)
  return parts.join(' ')
}
