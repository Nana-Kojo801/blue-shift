import { describe, it, expect } from 'vitest'
import { CONCEPTS } from '../concepts'
import { OBJECTIVE_IDS } from '../objectives'
import { SHIFTS, ALL_IDS } from '../shifts'
import { BANK } from '../bank'
import { MISSIONS, stageConcepts } from './helpers'

describe('mission content', () => {
  it('has 68 missions matching the shift table, in order', () => {
    expect(MISSIONS.length).toBe(68)
    expect(MISSIONS.map((m) => m.id)).toEqual(ALL_IDS)
    for (const sh of SHIFTS) expect(MISSIONS.filter((m) => m.shift === sh.n).map((m) => m.id)).toEqual(sh.ids)
  })

  it('every concept referenced by a mission exists', () => {
    const missing: string[] = []
    for (const m of MISSIONS) {
      for (const st of m.stages) for (const c of stageConcepts(st)) if (!CONCEPTS[c]) missing.push(`${m.id}: ${c}`)
      for (const d of m.debrief) if (!CONCEPTS[d.concept]) missing.push(`${m.id} debrief: ${d.concept}`)
    }
    expect(missing).toEqual([])
  })

  it('every one of the 28 objectives is practised by mission evidence', () => {
    const hit = new Set<string>()
    for (const m of MISSIONS) for (const st of m.stages) for (const c of stageConcepts(st)) CONCEPTS[c]?.obj.forEach((o) => hit.add(o))
    expect(OBJECTIVE_IDS.filter((o) => !hit.has(o))).toEqual([])
  })

  it('every objective is listed by at least one mission', () => {
    const listed = new Set(MISSIONS.flatMap((m) => m.objectives))
    expect(OBJECTIVE_IDS.filter((o) => !listed.has(o))).toEqual([])
  })

  it('each shift has exactly one boss, last', () => {
    for (const sh of SHIFTS) {
      const ms = MISSIONS.filter((m) => m.shift === sh.n)
      expect(ms.filter((m) => m.boss).map((m) => m.id)).toEqual([sh.ids.at(-1)])
    }
  })

  it('answers point at real options and sort items at real bins', () => {
    for (const m of MISSIONS) for (const st of m.stages) {
      if (st.kind === 'quiz' || st.kind === 'siem') for (const q of st.questions) expect(q.answer, `${m.id} ${q.text}`).toBeLessThan(q.options.length)
      if (st.kind === 'calc') expect(st.question.answer).toBeLessThan(st.question.options.length)
      if (st.kind === 'sort') { const bins = new Set(st.bins.map((b) => b.id)); for (const it of st.items) expect(bins.has(it.bin), `${m.id} ${it.text}`).toBe(true) }
      if (st.kind === 'slots') { const tiles = new Set(st.tiles.map((t) => t.id)); for (const s of st.slots) for (const a of s.accept) expect(tiles.has(a), `${m.id} ${s.label}`).toBe(true) }
      if (st.kind === 'spot') expect(st.targets.some((t) => t.bad), m.id).toBe(true)
      if (st.kind === 'graph') { const ids = new Set(st.nodes.map((n) => n.id)); for (const [a, b] of st.edges) expect(ids.has(a) && ids.has(b), m.id).toBe(true) }
    }
  })

  it('keeps dialogue short (under 140 characters; 3+ sentences only as clipped fragments under 80)', () => {
    const long: string[] = []
    for (const m of MISSIONS) {
      const lines = [...m.brief, ...(m.win ?? []), ...(m.lose ?? []), ...m.stages.flatMap((s) => (s.kind === 'choice' ? s.decisions.flatMap((d) => [...d.lead, ...d.options.flatMap((o) => o.reply)]) : []))]
      for (const l of lines) {
        const sentences = l.text.match(/[.!?](\s|$)/g)?.length ?? 0
        // Clipped fragments ("Freeze it. Prove it. Fast.") read in a glance; long multi-sentence lines do not.
        if (l.text.length > 140 || (sentences > 2 && l.text.length > 80)) long.push(`${m.id}: ${l.text}`)
      }
    }
    expect(long).toEqual([])
  })

  it('uses only documentation IP ranges and private ranges', () => {
    const ips = JSON.stringify(MISSIONS).match(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g) ?? []
    const ok = (ip: string) => /^(192\.0\.2|198\.51\.100|203\.0\.113)\./.test(ip) || /^10\./.test(ip) || /^0\.0\.0\.0$/.test(ip)
    expect(ips.filter((ip) => !ok(ip))).toEqual([])
  })
})

describe('question bank', () => {
  it('every bank question has a valid concept and answer', () => {
    for (const b of BANK) {
      expect(CONCEPTS[b.concept], b.q).toBeTruthy()
      expect(b.answer).toBeLessThan(b.options.length)
    }
  })
  it('covers all five domains', () => {
    const d = new Set(BANK.map((b) => CONCEPTS[b.concept].obj[0][0]))
    expect([...d].sort()).toEqual(['1', '2', '3', '4', '5'])
  })
})
