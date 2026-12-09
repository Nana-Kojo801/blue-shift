import { describe, expect, it } from 'vitest'
import { evaluate, inCidr, ipToInt, shadowed, toIptables, conflicts, type Packet, type Rule } from './index'

const web: Packet = { proto: 'tcp', srcZone: 'WAN', srcIp: '203.0.113.9', dstZone: 'DMZ', dstIp: '10.10.20.10', dport: 443 }
const rdp: Packet = { ...web, dstZone: 'LAN', dstIp: '10.10.30.5', dport: 3389 }

describe('firewall engine', () => {
  it('parses IPv4 and rejects garbage', () => {
    expect(ipToInt('10.0.0.1')).toBe(167772161)
    expect(ipToInt('256.0.0.1')).toBeNull()
    expect(ipToInt('nope')).toBeNull()
  })
  it('matches CIDR blocks', () => {
    expect(inCidr('203.0.113.77', '203.0.113.0/24')).toBe(true)
    expect(inCidr('203.0.114.1', '203.0.113.0/24')).toBe(false)
    expect(inCidr('8.8.8.8', '0.0.0.0/0')).toBe(true)
    expect(inCidr('10.1.2.3', '10.1.2.3')).toBe(true)
  })
  it('defaults to implicit deny', () => {
    expect(evaluate([], web)).toEqual({ action: 'deny', ruleId: null, index: 0 })
  })
  it('first match wins: a broad allow above a deny lets traffic through', () => {
    const rules: Rule[] = [
      { id: 'a', action: 'allow', proto: 'tcp', src: 'WAN', dst: 'any', dport: 'any' },
      { id: 'b', action: 'deny', proto: 'tcp', src: 'WAN', dst: 'LAN', dport: 3389 },
    ]
    expect(evaluate(rules, rdp).ruleId).toBe('a')
    expect(evaluate([...rules].reverse(), rdp)).toMatchObject({ action: 'deny', ruleId: 'b' })
  })
  it('honours protocol, ports, ranges, zones and disabled rules', () => {
    const rules: Rule[] = [
      { id: 'off', action: 'allow', proto: 'any', src: 'any', dst: 'any', dport: 'any', enabled: false },
      { id: 'https', action: 'allow', proto: 'tcp', src: 'WAN', dst: '10.10.20.10', dport: 443 },
      { id: 'eph', action: 'allow', proto: 'udp', src: 'LAN', dst: 'WAN', dport: [1024, 65535] },
    ]
    expect(evaluate(rules, web).ruleId).toBe('https')
    expect(evaluate(rules, { ...web, proto: 'udp' }).ruleId).toBeNull()
    expect(evaluate(rules, { proto: 'udp', srcZone: 'LAN', srcIp: '10.10.30.2', dstZone: 'WAN', dstIp: '198.51.100.4', dport: 5000 }).ruleId).toBe('eph')
  })
  it('never matches a port rule against ICMP', () => {
    const rules: Rule[] = [{ id: 'p', action: 'allow', proto: 'any', src: 'any', dst: 'any', dport: 80 }]
    expect(evaluate(rules, { proto: 'icmp', srcZone: 'WAN', srcIp: '1.2.3.4', dstZone: 'DMZ', dstIp: '10.10.20.10' }).ruleId).toBeNull()
  })
  it('detects shadowed rules', () => {
    const rules: Rule[] = [
      { id: 'any', action: 'allow', proto: 'any', src: 'WAN', dst: 'any', dport: 'any' },
      { id: 'rdp', action: 'deny', proto: 'tcp', src: 'WAN', dst: 'LAN', dport: 3389 },
    ]
    expect(shadowed(rules)).toEqual(['rdp'])
  })
  it('renders iptables syntax', () => {
    expect(toIptables({ id: 'x', action: 'deny', proto: 'tcp', src: 'WAN', dst: '10.10.30.0/24', dport: 3389 }, { WAN: 'eth0' }))
      .toBe('-A FORWARD -i eth0 -d 10.10.30.0/24 -p tcp --dport 3389 -j DROP')
  })
})

describe('conflicts', () => {
  it('flags an earlier allow that overrides part of a later deny', () => {
    const rules: Rule[] = [
      { id: 'web', action: 'allow', proto: 'tcp', src: 'WAN', dst: 'DMZ', dport: 443 },
      { id: 'rdp', action: 'allow', proto: 'tcp', src: 'any', dst: 'MGMT', dport: 3389 },
      { id: 'mgmt', action: 'deny', proto: 'tcp', src: 'WAN', dst: 'MGMT', dport: 'any' },
    ]
    expect(conflicts(rules)).toEqual([{ earlier: 'rdp', later: 'mgmt' }])
    expect(conflicts([rules[0], rules[2], rules[1]])).toEqual([{ earlier: 'mgmt', later: 'rdp' }])
    expect(conflicts(rules.map((r) => (r.id === 'rdp' ? { ...r, enabled: false } : r)))).toEqual([])
  })
})
