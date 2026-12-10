import { describe, it, expect, beforeEach } from 'vitest'
import { gradeOf, combine, tally, shuffle, shuffleOptions, XP, PASS } from '$lib/mission/grade'
import { migrate, fresh, applyEvidence, masteryOf, levelOf, LADDER, SAVE_VERSION, save } from '$lib/state/save.svelte'
import { unlocked, shiftUnlocked, currentShift, nextMission, completedCount } from '$lib/state/progress'
import { SHIFTS } from '$lib/data/shifts'

const DAY = 86_400_000

describe('grading', () => {
  it('maps scores to grade bands', () => {
    expect(gradeOf(1)).toBe('S')
    expect(gradeOf(0.95)).toBe('S')
    expect(gradeOf(0.9)).toBe('A')
    expect(gradeOf(0.7)).toBe('B')
    expect(gradeOf(PASS)).toBe('C')
    expect(gradeOf(0.49)).toBe('F')
  })
  it('XP rises with grade', () => {
    expect(XP.S > XP.A && XP.A > XP.B && XP.B > XP.C && XP.C > XP.F).toBe(true)
  })
  it('counts a retry at 80% and never below the first try', () => {
    const r = (score: number) => ({ score, evidence: [{ concept: 'cia', ok: score > 0.5 }], notes: [] })
    expect(combine([[r(1)]]).score).toBe(1)
    expect(combine([[r(0.2), r(1)]]).score).toBeCloseTo(0.8)
    expect(combine([[r(0.6), r(0.7)]]).score).toBeCloseTo(0.6)
    expect(combine([]).score).toBe(0)
  })
  it('keeps first-try evidence and adds only correct retry evidence', () => {
    const first = { score: 0, evidence: [{ concept: 'a', ok: false }], notes: [] }
    const retry = { score: 1, evidence: [{ concept: 'a', ok: true }, { concept: 'b', ok: false }], notes: [] }
    expect(combine([[first, retry]]).evidence).toEqual([{ concept: 'a', ok: false }, { concept: 'a', ok: true }])
  })
  it('tallies booleans', () => {
    const t = tally([{ concept: 'x', ok: true }, { concept: 'y', ok: false }])
    expect(t.score).toBe(0.5)
    expect(tally([]).score).toBe(0)
  })
  it('shuffles options but keeps the answer pointing at the same text', () => {
    const q = { options: ['right', 'w1', 'w2', 'w3'], answer: 0 }
    const positions = new Set<number>()
    for (let k = 1; k < 40; k++) {
      const s = shuffleOptions(q, k / 41)
      expect(s.options[s.answer]).toBe('right')
      expect([...s.options].sort()).toEqual([...q.options].sort())
      positions.add(s.answer)
    }
    expect(positions.size).toBeGreaterThan(2)
  })
  it('shuffles deterministically by seed without losing items', () => {
    const a = [1, 2, 3, 4, 5, 6, 7, 8]
    expect(shuffle(a, 0.3)).toEqual(shuffle(a, 0.3))
    expect([...shuffle(a, 0.7)].sort()).toEqual(a)
  })
})

describe('save file', () => {
  it('migrates v1 and fills missing stats', () => {
    const d = migrate({ v: 1, name: 'Ama', stats: { hints: 3 } })
    expect(d.v).toBe(SAVE_VERSION)
    expect(d.name).toBe('Ama')
    expect(d.stats.hints).toBe(3)
    expect(d.stats.playMs).toBe(0)
    expect(d.missions).toEqual({})
  })
  it('rejects garbage and future versions', () => {
    expect(() => migrate(null)).toThrow()
    expect(() => migrate({ name: 'x' })).toThrow()
    expect(() => migrate({ v: SAVE_VERSION + 1 })).toThrow()
  })
  it('round-trips through JSON', () => {
    const d = fresh('Kofi')
    expect(migrate(JSON.parse(JSON.stringify(d)))).toEqual(d)
  })
})

describe('Leitner ladder and mastery', () => {
  const now = 1_000 * DAY
  it('climbs on right answers and drops on wrong ones', () => {
    let r = applyEvidence(undefined, true, now)
    expect(r).toMatchObject({ seen: 1, ok: 1, box: 1, streak: 1, due: now + LADDER[1] * DAY })
    r = applyEvidence(r, true, now)
    expect(r.box).toBe(2)
    r = applyEvidence(r, false, now)
    expect(r).toMatchObject({ box: 1, streak: 0, seen: 3, ok: 2 })
    expect(r.due - now).toBeLessThan(DAY)
  })
  it('caps the box at 5', () => {
    let r = applyEvidence(undefined, true, now)
    for (let i = 0; i < 10; i++) r = applyEvidence(r, true, now)
    expect(r.box).toBe(5)
  })
  it('mastery grows with box, decays with time, and maps to levels', () => {
    expect(masteryOf(undefined)).toBe(0)
    let r = applyEvidence(undefined, true, now)
    const low = masteryOf(r, now)
    for (let i = 0; i < 5; i++) r = applyEvidence(r, true, now)
    const high = masteryOf(r, now)
    expect(high).toBeGreaterThan(low)
    expect(high).toBe(100)
    expect(masteryOf(r, now + 200 * DAY)).toBeLessThan(high)
    expect(masteryOf(r, now + 2000 * DAY)).toBeGreaterThanOrEqual(60)
    expect(levelOf(0)).toBe(0)
    expect(levelOf(high)).toBe(4)
  })
})

describe('records and unlocks', () => {
  beforeEach(() => { save.data = fresh('Test') })

  it('records best grade, first score and completion', () => {
    save.record('1.1', 'F', 0.3)
    expect(save.data.missions['1.1']).toMatchObject({ best: 'F', first: 0.3, attempts: 1, done: false })
    save.record('1.1', 'B', 0.75)
    save.record('1.1', 'C', 0.55)
    expect(save.data.missions['1.1']).toMatchObject({ best: 'B', first: 0.3, attempts: 3, done: true })
    expect(completedCount()).toBe(1)
  })
  it('collects evidence into the codex and the review queue', () => {
    save.evidence([{ concept: 'cia', ok: false }, { concept: 'mfa', ok: true }])
    expect(save.data.codex).toEqual(['cia', 'mfa'])
    const later = Date.now() + 2 * DAY
    expect(save.due(later)[0]).toBe('cia')
  })
  it('opens shift 1 only, and its boss only after the rest', () => {
    const s1 = SHIFTS[0]
    expect(shiftUnlocked(1)).toBe(true)
    expect(shiftUnlocked(2)).toBe(false)
    expect(unlocked(s1.ids[0])).toBe(true)
    expect(unlocked(s1.ids.at(-1)!)).toBe(false)
    for (const id of s1.ids.slice(0, -1)) save.record(id, 'C', 0.6)
    expect(unlocked(s1.ids.at(-1)!)).toBe(true)
    expect(nextMission()).toBe(s1.ids.at(-1))
    save.record(s1.ids.at(-1)!, 'A', 0.9)
    expect(shiftUnlocked(2)).toBe(true)
    expect(currentShift()).toBe(2)
    expect(nextMission()).toBe(SHIFTS[1].ids[0])
  })
  it('unlockAll opens everything', () => {
    save.data.flags.unlockAll = true
    expect(unlocked(SHIFTS.at(-1)!.ids.at(-1)!)).toBe(true)
  })
})
