import { describe, expect, it } from 'vitest'
import { BREACH, ROUTE_BREACH, ROUTE_GATE, along, dist, isLit, sees, simulate, type Item } from './index'

describe('campus engine', () => {
  it('walks the breach route by default and the gate route once the fence is repaired', () => {
    expect(simulate([]).route).toBe(ROUTE_BREACH)
    expect(simulate([{ id: 'f', kind: 'fence', ...BREACH }]).route).toBe(ROUTE_GATE)
  })

  it('interpolates along the path by length', () => {
    const p = along([{ x: 0, y: 0 }, { x: 0, y: 1 }], 0.5)
    expect(p.y).toBeCloseTo(0.5)
  })

  it('a normal camera cannot see in the dark, an IR camera can', () => {
    const dark = { x: 0.53, y: 0.14 }
    expect(isLit(dark, [])).toBe(false)
    const cam: Item = { id: 'c', kind: 'camera', x: 0.53, y: 0.25, angle: -Math.PI / 2 }
    expect(sees(cam, dark, [cam])).toBe(false)
    expect(sees({ ...cam, kind: 'ircamera' }, dark, [cam])).toBe(true)
    const light: Item = { id: 'l', kind: 'light', x: 0.53, y: 0.15 }
    expect(sees(cam, dark, [cam, light])).toBe(true)
  })

  it('cameras only see inside their field of view', () => {
    const cam: Item = { id: 'c', kind: 'ircamera', x: 0.5, y: 0.5, angle: 0 }
    expect(sees(cam, { x: 0.55, y: 0.5 }, [cam])).toBe(true)
    expect(sees(cam, { x: 0.45, y: 0.5 }, [cam])).toBe(false)
  })

  it('a badge reader on the data-centre door stops an undetected intruder', () => {
    const out = simulate([{ id: 'b', kind: 'badge', x: 0.842, y: 0.36 }])
    expect(out.detectedAt).toBeNull()
    expect(out.stoppedAtDoor).toBe(true)
    expect(out.reachedDoor).toBe(false)
  })

  it('distance is aspect-corrected', () => {
    expect(dist({ x: 0, y: 0 }, { x: 0.1, y: 0 })).toBeGreaterThan(dist({ x: 0, y: 0 }, { x: 0, y: 0.1 }))
  })
})
