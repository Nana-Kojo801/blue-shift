/**
 * Lantern scenario library. Each scenario is a deterministic, fictional log set (RFC 5737
 * documentation IPs, .example domains, fictional staff) with a known needle in the haystack.
 * The player finds it with BQL; mission questions check what they found.
 */
import { seeded } from '$lib/utils'
import type { LogEvent, FieldValue } from './types'
import { STAFF, SPRAY_IP, sprayScenario } from './generator'

export type ScenarioKind = 'spray' | 'stuffing' | 'cleared' | 'hunt' | 'insider' | 'purple' | 'flood'

export interface Scenario {
  kind: ScenarioKind
  /** Background + attack events for the last `minutes`. */
  history(now: number, minutes: number): LogEvent[]
  /** Live events (only for scenarios that stream). */
  next?(now: number): LogEvent[]
  block?(v: string): void
  /** Values to highlight in coral wherever they appear. */
  hot: string[]
  start: string
  chips: { label: string; q: string }[]
  fields: string[]
  /** Short pattern hint shown in the sidebar. */
  pattern: string
  /** Histogram split: which events count as "bad". */
  bad(e: LogEvent): boolean
}

let gid = 1_000_000
function mk(t: number, index: string, sourcetype: string, host: string, f: Record<string, FieldValue>, lead = ''): LogEvent {
  const kv = Object.entries(f).map(([k, v]) => `${k}=${typeof v === 'string' && v.includes(' ') ? `"${v}"` : v}`).join(' ')
  return { id: gid++, _time: t, index, sourcetype, host, raw: `${new Date(t).toISOString()} ${host} ${lead}${kv}`, fields: f }
}

const HOSTS = ['WS-ACC-014', 'WS-ACC-022', 'WS-DEV-007', 'WS-DEV-011', 'WS-FIN-003', 'WS-FIN-009', 'WS-OPS-018', 'WS-HR-002', 'WS-OPS-031', 'WS-DEV-019']
const SITES = ['portal.sikarail.example', 'login.microsoftonline.example', 'cdn.jsdelivr.example', 'api.mtn.example', 'news.myjoyonline.example', 'docs.sikarail.example', 'github.example', 'slack.example']

export function makeScenario(kind: ScenarioKind, seed = 701): Scenario {
  const r = seeded(seed)
  const ri = (n: number) => Math.floor(r() * n)
  const pick = <T,>(a: T[]) => a[ri(a.length)]

  switch (kind) {
    case 'spray': {
      const s = sprayScenario(seed)
      return {
        kind, hot: [SPRAY_IP, 'NL'], fields: ['src_ip', 'user', 'geo', 'sourcetype'],
        history: s.history, next: s.next, block: s.block,
        start: 'index=auth action=failure | stats count dc(user) as users by src_ip | sort -count | head 6',
        chips: [
          { label: 'Failures by source', q: 'index=auth action=failure | stats count dc(user) as users by src_ip | sort -count | head 6' },
          { label: 'Successes from abroad', q: 'index=auth action=success geo!=GH' },
          { label: 'Lockouts', q: 'index=auth EventCode=4740' },
        ],
        pattern: 'One source. Many users. One try each.',
        bad: (e) => e.fields.action !== 'success',
      }
    }

    case 'stuffing': {
      // Credential stuffing: many residential IPs, each trying a leaked user:password pair once.
      const BOTS = Array.from({ length: 60 }, (_, i) => `198.51.100.${100 + i}`)
      const leaked = new Set(['a.owusu', 'k.nkrumah', 'r.osei'])
      return {
        kind, hot: ['portal-login', 'python-requests/2.31'], fields: ['src_ip', 'user', 'ua', 'status'],
        history(now, minutes) {
          const out: LogEvent[] = []
          const start = now - minutes * 60_000
          for (let t = start; t < now; t += 900 + ri(1600)) {
            out.push(mk(t, 'web', 'nginx', 'web-01', { app: 'portal-login', src_ip: `192.0.2.${10 + ri(80)}`, user: pick(STAFF), status: r() < 0.06 ? 401 : 200, ua: 'Mozilla/5.0', action: r() < 0.06 ? 'failure' : 'success' }))
            if (t > now - 7 * 60_000) for (let k = 0; k < 2; k++) {
              const u = r() < 0.7 ? `${pick(['j', 'k', 'a', 'm', 'e'])}.${pick(['mensah', 'owusu', 'boateng', 'addo', 'tetteh'])}${ri(99)}` : pick(STAFF)
              const ok = leaked.has(u) && r() < 0.5
              out.push(mk(t + 200 * k, 'web', 'nginx', 'web-01', { app: 'portal-login', src_ip: pick(BOTS), user: u, status: ok ? 200 : 401, ua: 'python-requests/2.31', action: ok ? 'success' : 'failure' }))
            }
          }
          return out
        },
        start: 'index=web app=portal-login action=failure | stats count dc(src_ip) as ips dc(user) as users by ua',
        chips: [
          { label: 'Failures by user agent', q: 'index=web app=portal-login action=failure | stats count dc(src_ip) as ips dc(user) as users by ua' },
          { label: 'Bot successes', q: 'index=web ua="python-requests/2.31" action=success | table _time src_ip user' },
          { label: 'Tries per IP', q: 'index=web ua="python-requests/2.31" | stats count by src_ip | sort -count | head 5' },
        ],
        pattern: 'Many sources. Many users. Real pairs from a leak.',
        bad: (e) => e.fields.action === 'failure',
      }
    }

    case 'cleared': {
      // Anti-forensics: a new admin account, privilege use, then the Security log is cleared.
      return {
        kind, hot: ['1102', 'svc-backup2', '4720', '4672'], fields: ['EventCode', 'user', 'host', 'src_ip'],
        history(now, minutes) {
          const out: LogEvent[] = []
          const start = now - minutes * 60_000
          for (let t = start; t < now; t += 1200 + ri(2000)) {
            const code = pick([4624, 4624, 4624, 4634, 4625, 4688])
            out.push(mk(t, 'wineventlog', 'WinEventLog:Security', pick(['DC01', 'FS01', 'APP02']), { EventCode: code, user: pick(STAFF), src_ip: `10.10.30.${10 + ri(200)}` }))
          }
          const t0 = now - 6 * 60_000
          out.push(mk(t0, 'wineventlog', 'WinEventLog:Security', 'DC01', { EventCode: 4720, user: 'svc-backup2', creator: 'k.boateng', src_ip: '10.10.40.66' }))
          out.push(mk(t0 + 40_000, 'wineventlog', 'WinEventLog:Security', 'DC01', { EventCode: 4732, user: 'svc-backup2', group: 'Domain Admins', creator: 'k.boateng', src_ip: '10.10.40.66' }))
          out.push(mk(t0 + 90_000, 'wineventlog', 'WinEventLog:Security', 'FS01', { EventCode: 4672, user: 'svc-backup2', src_ip: '10.10.40.66' }))
          out.push(mk(t0 + 150_000, 'wineventlog', 'WinEventLog:Security', 'FS01', { EventCode: 1102, user: 'svc-backup2', desc: 'The audit log was cleared', src_ip: '10.10.40.66' }))
          return out
        },
        start: 'index=wineventlog | stats count by EventCode | sort -count',
        chips: [
          { label: 'Event codes', q: 'index=wineventlog | stats count by EventCode | sort -count' },
          { label: 'Account created', q: 'index=wineventlog EventCode=4720' },
          { label: 'Log cleared', q: 'index=wineventlog EventCode=1102' },
          { label: 'Everything by that account', q: 'index=wineventlog user=svc-backup2 | table _time host EventCode src_ip' },
        ],
        pattern: 'Rare event codes matter more than loud ones.',
        bad: (e) => [4720, 4732, 4672, 1102].includes(Number(e.fields.EventCode)),
      }
    }

    case 'hunt': {
      // Beaconing: one workstation calls an odd domain every ~60 s with tiny, regular payloads.
      return {
        kind, hot: ['WS-FIN-009', 'cdn-update.example', '185'], fields: ['src_host', 'dest', 'bytes_out', 'method'],
        history(now, minutes) {
          const out: LogEvent[] = []
          const start = now - minutes * 60_000
          for (let t = start; t < now; t += 400 + ri(900)) out.push(mk(t, 'proxy', 'squid', 'proxy-01', { src_host: pick(HOSTS), dest: pick(SITES), method: r() < 0.8 ? 'GET' : 'POST', bytes_out: 300 + ri(9000), status: 200 }))
          for (let t = start + 7000; t < now; t += 58_000 + ri(4000)) out.push(mk(t, 'proxy', 'squid', 'proxy-01', { src_host: 'WS-FIN-009', dest: 'cdn-update.example', method: 'POST', bytes_out: 185, status: 200 }))
          return out
        },
        start: 'index=proxy | stats count dc(src_host) as hosts by dest | sort count | head 8',
        chips: [
          { label: 'Rarest destinations', q: 'index=proxy | stats count dc(src_host) as hosts by dest | sort count | head 8' },
          { label: 'Payload sizes to it', q: 'index=proxy dest=cdn-update.example | stats count min(bytes_out) max(bytes_out) by src_host' },
          { label: 'Timeline', q: 'index=proxy dest=cdn-update.example | table _time src_host method bytes_out' },
        ],
        pattern: 'Same host, same size, same interval: a heartbeat.',
        bad: (e) => e.fields.dest === 'cdn-update.example',
      }
    }

    case 'insider': {
      // Exfiltration: one user uploads large archives to personal cloud storage out of hours.
      return {
        kind, hot: ['f.quaye', 'drop.example', 'POST'], fields: ['user', 'dest', 'bytes_out', 'hour'],
        history(now, minutes) {
          const out: LogEvent[] = []
          const start = now - minutes * 60_000
          for (let t = start; t < now; t += 500 + ri(900)) out.push(mk(t, 'proxy', 'squid', 'proxy-01', { user: pick(STAFF), dest: pick(SITES), method: 'GET', bytes_out: 200 + ri(3000), hour: 10 + ri(8) }))
          for (let k = 0; k < 9; k++) out.push(mk(start + (k + 2) * 90_000, 'proxy', 'squid', 'proxy-01', { user: 'f.quaye', dest: 'drop.example', method: 'POST', bytes_out: 180_000_000 + ri(90_000_000), hour: 2, file: `ledger_export_${k}.7z` }))
          return out
        },
        start: 'index=proxy method=POST | stats sum(bytes_out) as sent count by user | sort -sent | head 5',
        chips: [
          { label: 'Top uploaders', q: 'index=proxy method=POST | stats sum(bytes_out) as sent count by user | sort -sent | head 5' },
          { label: 'Where it went', q: 'index=proxy user=f.quaye | stats sum(bytes_out) as sent by dest' },
          { label: 'When', q: 'index=proxy user=f.quaye | stats count by hour' },
        ],
        pattern: 'Big outbound, odd hours, personal storage.',
        bad: (e) => e.fields.user === 'f.quaye',
      }
    }

    case 'purple': {
      // Purple-team review: the red team ran 6 techniques; which ones raised an alert?
      const T = [
        { tech: 'phishing-payload', host: 'WS-HR-002', alert: 'yes' }, { tech: 'credential-dump', host: 'WS-HR-002', alert: 'no' },
        { tech: 'pass-the-hash', host: 'FS01', alert: 'no' }, { tech: 'new-service', host: 'FS01', alert: 'yes' },
        { tech: 'rdp-lateral', host: 'APP02', alert: 'yes' }, { tech: 'dns-tunnel', host: 'APP02', alert: 'no' },
      ]
      return {
        kind, hot: ['no'], fields: ['tech', 'host', 'alert', 'source'],
        history(now) {
          const out: LogEvent[] = []
          T.forEach((x, i) => out.push(mk(now - (12 - i * 2) * 60_000, 'purple', 'exercise', x.host, { tech: x.tech, host: x.host, alert: x.alert, source: 'baobab-red' })))
          for (let k = 0; k < 40; k++) out.push(mk(now - ri(14 * 60_000), 'edr', 'sentinel-edr', pick(HOSTS), { event: pick(['process_start', 'file_write', 'net_conn']), alert: 'no', source: 'edr' }))
          return out
        },
        start: 'index=purple | table _time tech host alert',
        chips: [
          { label: 'Exercise timeline', q: 'index=purple | table _time tech host alert' },
          { label: 'Missed techniques', q: 'index=purple alert=no | table tech host' },
          { label: 'Detection rate', q: 'index=purple | stats count by alert' },
        ],
        pattern: 'Every "no" is a detection to build.',
        bad: (e) => e.index === 'purple' && e.fields.alert === 'no',
      }
    }

    case 'flood': {
      // Reflected DNS amplification against the edge, hiding RDP attempts on a management host.
      let blocked = false
      const RDP_IP = '203.0.113.66'
      const flood = (t: number) => mk(t, 'netflow', 'flow', 'edge-rtr', { src_ip: `198.51.100.${64 + ri(180)}`, src_port: 53, dest_ip: '198.51.100.10', dest_port: 1024 + ri(60000), proto: 'udp', bytes: 2800 + ri(1200), app: 'dns' })
      const rdp = (t: number) => mk(t, 'netflow', 'flow', 'edge-rtr', { src_ip: RDP_IP, src_port: 40000 + ri(20000), dest_ip: '10.99.0.5', dest_port: 3389, proto: 'tcp', bytes: 60 + ri(400), app: 'rdp' })
      const normal = (t: number) => mk(t, 'netflow', 'flow', 'edge-rtr', { src_ip: `192.0.2.${ri(200)}`, src_port: 30000 + ri(30000), dest_ip: '198.51.100.10', dest_port: 443, proto: 'tcp', bytes: 900 + ri(4000), app: 'https' })
      return {
        kind, hot: ['3389', RDP_IP, 'dns'], fields: ['src_ip', 'dest_port', 'app', 'proto'],
        history(now, minutes) {
          const out: LogEvent[] = []
          const start = now - minutes * 60_000
          for (let t = start; t < now; t += 300 + ri(700)) {
            out.push(normal(t))
            if (t > now - 6 * 60_000) { for (let k = 0; k < 6; k++) out.push(flood(t + k * 30)); if (r() < 0.25) out.push(rdp(t + 7)) }
          }
          return out
        },
        next(now) { const o: LogEvent[] = []; if (!blocked) for (let k = 0; k < 6; k++) o.push(flood(now - ri(500))); if (r() < 0.3) o.push(rdp(now)); if (r() < 0.5) o.push(normal(now)); return o },
        block() { blocked = true },
        start: 'index=netflow | stats count sum(bytes) as bytes by app | sort -bytes',
        chips: [
          { label: 'Volume by app', q: 'index=netflow | stats count sum(bytes) as bytes by app | sort -bytes' },
          { label: 'DNS reflectors', q: 'index=netflow app=dns | stats count dc(src_ip) as reflectors by dest_ip' },
          { label: 'Ignore DNS', q: 'index=netflow app!=dns app!=https | stats count by src_ip dest_ip dest_port' },
        ],
        pattern: 'Look past the loudest traffic. Filter it out and see what is left.',
        bad: (e) => e.fields.app === 'dns' || e.fields.dest_port === 3389,
      }
    }
  }
}
