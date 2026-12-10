/**
 * Question generation for Quick Calls and Cert Check.
 * - Definition calls are generated from the concept registry (two directions), with
 *   distractors drawn from the same objective first, then the same domain.
 * - Scenario questions come from the hand-written bank (data/bank.ts).
 */
import { CONCEPTS, type Concept } from './concepts'
import { BANK, type BankQ } from './bank'
import { seeded } from '$lib/utils'

export interface Q { text: string; options: string[]; answer: number; concept: string; why: string; domain: string; kind: 'def' | 'scenario' }

function shuffle<T>(a: T[], r: () => number): T[] {
  const o = a.slice()
  for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] }
  return o
}

function distractors(c: Concept, n: number, r: () => number): Concept[] {
  const all = Object.values(CONCEPTS).filter((x) => x.id !== c.id && x.term !== c.term)
  const same = shuffle(all.filter((x) => x.obj[0] === c.obj[0]), r)
  const dom = shuffle(all.filter((x) => x.obj[0][0] === c.obj[0][0] && x.obj[0] !== c.obj[0]), r)
  return [...same, ...dom].slice(0, n)
}

/** A definition call for one concept. Direction alternates by seed. */
export function defQuestion(id: string, seed = Date.now()): Q {
  const r = seeded(seed)
  const c = CONCEPTS[id]
  const ds = distractors(c, 3, r)
  const termFirst = r() < 0.45
  const opts = shuffle([c, ...ds], r)
  const label = (x: Concept) => (x.full ? `${x.term} (${x.full})` : x.term)
  return termFirst
    ? { text: `Which best describes ${label(c)}?`, options: opts.map((x) => x.def), answer: opts.indexOf(c), concept: id, why: `${c.term}: ${c.def}`, domain: c.obj[0][0], kind: 'def' }
    : { text: c.def, options: opts.map(label), answer: opts.indexOf(c), concept: id, why: `${label(c)}.`, domain: c.obj[0][0], kind: 'def' }
}

const fromBank = (b: BankQ, r: () => number): Q => {
  const order = shuffle(b.options.map((_, i) => i), r)
  return { text: b.q, options: order.map((i) => b.options[i]), answer: order.indexOf(b.answer), concept: b.concept, why: b.why, domain: CONCEPTS[b.concept]?.obj[0][0] ?? '1', kind: 'scenario' }
}

/** A Quick Call for a concept: a bank scenario when one exists (60%), otherwise a definition. */
export function quickCall(id: string, seed = Date.now()): Q {
  const r = seeded(seed)
  const pool = BANK.filter((b) => b.concept === id)
  return pool.length && r() < 0.6 ? fromBank(pool[Math.floor(r() * pool.length)], r) : defQuestion(id, seed)
}

/**
 * An exam form weighted by domain (12/22/18/28/20). Scenario questions first; definition
 * questions top up any domain the bank cannot fill.
 */
export function examForm(n: number, seed = Date.now()): Q[] {
  const r = seeded(seed)
  const weights: Record<string, number> = { '1': 12, '2': 22, '3': 18, '4': 28, '5': 20 }
  const out: Q[] = []
  for (const d of Object.keys(weights)) {
    const want = Math.round((weights[d] / 100) * n)
    const scen = shuffle(BANK.filter((b) => (CONCEPTS[b.concept]?.obj[0][0] ?? '') === d), r).slice(0, Math.ceil(want * 0.8))
    out.push(...scen.map((b) => fromBank(b, r)))
    const used = new Set(scen.map((b) => b.concept))
    const defs = shuffle(Object.values(CONCEPTS).filter((c) => c.obj[0][0] === d && !used.has(c.id)), r).slice(0, want - scen.length)
    out.push(...defs.map((c, i) => defQuestion(c.id, seed + i * 7919)))
  }
  return shuffle(out, r).slice(0, n)
}

/** CompTIA-style scaled score: 100–900, 750 to pass. Linear map from raw percent, for practice only. */
export const scaled = (pct: number) => Math.round(100 + 800 * pct)
