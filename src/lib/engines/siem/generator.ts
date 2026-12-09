/**
 * Scenario log generator for Lantern. Produces realistic-looking but entirely fictional
 * events (RFC 5737 documentation IPs, fictional users). Deterministic given a seed.
 */
import { pad2, seeded } from '$lib/utils'
import type { LogEvent } from './types'

export const STAFF = [
  'e.mensah', 'k.boateng', 's.agbeko', 'a.okafor', 'y.darko', 'g.asante', 'n.lamptey', 'a.owusu',
  'k.nkrumah', 'e.addo', 'j.tetteh', 'm.quaye', 'r.osei', 'p.ankrah', 'd.adjei', 'f.amoah',
  'b.sarpong', 'c.frimpong', 'l.danso', 'v.agyeman', 'h.ofori', 't.appiah', 'w.boadu', 'z.kyei',
  'i.wiredu', 'o.badu', 'u.antwi', 'q.yeboah', 'x.acheampong', 'n.bonsu', 'a.mintah', 'e.obeng',
  'k.ampofo', 's.asare', 'j.awuah', 'm.oduro', 'r.kusi', 'p.agyei', 'g.fosu', 'f.ntim',
]

const OFFICE_IPS = ['10.10.30.', '10.10.31.']
const HOME_IPS = ['198.51.100.14', '198.51.100.52', '198.51.100.88', '192.0.2.41', '192.0.2.77']
export const SPRAY_IP = '203.0.113.77'

const fmtSyslog = (t: number) => {
  const d = new Date(t)
  const mon = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })
  return `${mon} ${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}:${pad2(d.getUTCSeconds())}`
}

export interface SprayScenario {
  next(now: number): LogEvent[]
  history(now: number, minutes: number): LogEvent[]
  block(ip: string): void
  blocked: Set<string>
}

/**
 * VPN password-spraying scenario (Shift 1, mission 1.5 / boss 1.7).
 * Background: normal staff VPN logins. Attack: one source tries ONE common password
 * against many accounts (spraying), plus a couple of lockouts and one success.
 */
export function sprayScenario(seed = 701): SprayScenario {
  const r = seeded(seed)
  let id = 1
  let sprayIdx = 0
  const blocked = new Set<string>()
  const ri = (n: number) => Math.floor(r() * n)

  function vpn(t: number, user: string, src: string, ok: boolean, reason?: string, geo = 'GH'): LogEvent {
    const port = 40000 + ri(25000)
    const action = ok ? 'success' : 'failure'
    const raw = `${fmtSyslog(t)} vpn-gw01 sslvpn[2213]: auth=${action} user=${user} src_ip=${src} src_port=${port} geo=${geo}${reason ? ` reason="${reason}"` : ''}`
    return {
      id: id++, _time: t, index: 'auth', sourcetype: 'sslvpn', host: 'vpn-gw01', raw,
      fields: { action, user, src_ip: src, src_port: port, geo, ...(reason ? { reason } : {}), app: 'vpn' },
    }
  }
  function win(t: number, code: number, user: string, src: string): LogEvent {
    const desc: Record<number, string> = {
      4624: 'An account was successfully logged on', 4625: 'An account failed to log on', 4740: 'A user account was locked out',
    }
    const raw = `${new Date(t).toISOString()} DC01 EventCode=${code} "${desc[code]}" Account_Name=${user} Source_Network_Address=${src} Logon_Type=${code === 4740 ? '-' : 3}`
    return {
      id: id++, _time: t, index: 'auth', sourcetype: 'wineventlog', host: 'DC01', raw,
      fields: { EventCode: code, user, src_ip: src, action: code === 4624 ? 'success' : code === 4740 ? 'lockout' : 'failure', app: 'ad' },
    }
  }

  function background(t: number): LogEvent {
    const user = STAFF[ri(STAFF.length)]
    const remote = r() < 0.5
    const src = remote ? HOME_IPS[ri(HOME_IPS.length)] : OFFICE_IPS[ri(2)] + (10 + ri(200))
    const fail = r() < 0.08
    return remote ? vpn(t, user, src, !fail, fail ? 'bad password' : undefined) : win(t, fail ? 4625 : 4624, user, src)
  }

  function spray(t: number): LogEvent[] {
    if (blocked.has(SPRAY_IP)) return []
    const user = STAFF[(sprayIdx * 7) % STAFF.length]
    sprayIdx++
    const out = [vpn(t, user, SPRAY_IP, false, 'bad password', 'NL')]
    // Real users who already mistyped get locked out by the extra failure.
    if (sprayIdx % 13 === 0) out.push(win(t + 40, 4740, user, SPRAY_IP))
    // One account uses the sprayed password. The attacker gets in.
    if (sprayIdx === 29) out.push(vpn(t + 90, 's.agbeko', SPRAY_IP, true, undefined, 'NL'))
    return out
  }

  return {
    blocked,
    block(ip) { blocked.add(ip) },
    next(now) {
      const out: LogEvent[] = []
      if (r() < 0.55) out.push(background(now - ri(400)))
      if (r() < 0.7) out.push(...spray(now - ri(300)))
      return out
    },
    history(now, minutes) {
      const out: LogEvent[] = []
      const start = now - minutes * 60_000
      for (let t = start; t < now; t += 1500 + ri(2500)) {
        out.push(background(t))
        // attack ramps up in the last ~6 minutes
        if (t > now - 6 * 60_000 && r() < 0.8) out.push(...spray(t + 500))
      }
      return out
    },
  }
}
