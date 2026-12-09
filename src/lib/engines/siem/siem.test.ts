import { describe, expect, it } from 'vitest'
import { BqlError, runQuery, topValues } from './bql'
import { SPRAY_IP, sprayScenario } from './generator'
import type { LogEvent } from './types'

const ev = (id: number, fields: Record<string, string | number>, raw = ''): LogEvent => ({
  id, _time: 1_000 + id, index: 'auth', sourcetype: 'sslvpn', host: 'vpn-gw01', raw: raw || JSON.stringify(fields), fields,
})
const data: LogEvent[] = [
  ev(1, { action: 'failure', user: 'a', src_ip: '203.0.113.77' }),
  ev(2, { action: 'failure', user: 'b', src_ip: '203.0.113.77' }),
  ev(3, { action: 'failure', user: 'c', src_ip: '203.0.113.77' }),
  ev(4, { action: 'failure', user: 'a', src_ip: '198.51.100.14' }),
  ev(5, { action: 'success', user: 'a', src_ip: '198.51.100.14', bytes: 300 }),
]

describe('BQL', () => {
  it('filters with ANDed terms, wildcards and !=', () => {
    const r = runQuery('index=auth action=failure src_ip=203.0.113.*', data)
    expect(r.kind === 'events' && r.events.map((e) => e.id)).toEqual([3, 2, 1])
    const r2 = runQuery('action!=failure', data)
    expect(r2.kind === 'events' && r2.events.length).toBe(1)
  })
  it('stats count and dc by field tells spraying from brute force', () => {
    const r = runQuery('action=failure | stats count, dc(user) as users by src_ip | sort -users', data)
    expect(r).toEqual({
      kind: 'table', columns: ['src_ip', 'count', 'users'],
      rows: [{ src_ip: '203.0.113.77', count: 3, users: 3 }, { src_ip: '198.51.100.14', count: 1, users: 1 }],
    })
  })
  it('where, head, table, dedup', () => {
    const r = runQuery('| stats count by user | where count > 1', data)
    expect(r.kind === 'table' && r.rows).toEqual([{ user: 'a', count: 3 }])
    const t = runQuery('action=failure | dedup src_ip | table src_ip user | head 1', data)
    expect(t.kind === 'table' && t.rows).toEqual([{ src_ip: '198.51.100.14', user: 'a' }])
  })
  it('matches bare words against raw text', () => {
    const r = runQuery('"203.0.113.77"', data)
    expect(r.kind === 'events' && r.events.length).toBe(3)
  })
  it('throws helpful errors', () => {
    expect(() => runQuery('* | frobnicate', data)).toThrow(BqlError)
    expect(() => runQuery('* | stats dc', data)).toThrow(/needs a field/)
  })
  it('topValues ranks field values', () => {
    expect(topValues(data, 'src_ip')[0]).toMatchObject({ value: '203.0.113.77', count: 3 })
  })
})

describe('spray scenario', () => {
  it('is deterministic and shows a spray signature', () => {
    const now = Date.UTC(2026, 11, 9, 18, 42)
    const a = sprayScenario(1).history(now, 15)
    const b = sprayScenario(1).history(now, 15)
    expect(a.map((e) => e.raw)).toEqual(b.map((e) => e.raw))
    const r = runQuery(`src_ip=${SPRAY_IP} action=failure | stats count, dc(user) as users by src_ip`, a)
    expect(r.kind === 'table' && (r.rows[0].users as number)).toBeGreaterThan(20)
  })
  it('stops attacker events once blocked', () => {
    const s = sprayScenario(2)
    s.block(SPRAY_IP)
    const evs = Array.from({ length: 50 }, (_, i) => s.next(1e12 + i * 1000)).flat()
    expect(evs.some((e) => e.fields.src_ip === SPRAY_IP)).toBe(false)
  })
})

describe('stats parsing', () => {
  it('accepts space-separated aggregations like SPL', () => {
    const evs = sprayScenario(3).history(Date.now(), 10)
    const a = runQuery('index=auth | stats count dc(user) as users by src_ip', evs)
    const b = runQuery('index=auth | stats count, dc(user) as users by src_ip', evs)
    expect(a).toEqual(b)
    expect(a.kind === 'table' && a.columns).toEqual(['src_ip', 'count', 'users'])
  })
  it('reports unreadable aggregations', () => {
    expect(() => runQuery('index=auth | stats avg(x)', [])).toThrow(/can't read/)
  })
})
