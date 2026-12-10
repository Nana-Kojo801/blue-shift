/// <reference types="node" />
/**
 * Keeps docs/coverage.md honest. The "Built coverage" section is generated from the mission
 * data itself. Run `GEN_COVERAGE=1 npx vitest run coverage` to rewrite it; a normal test run
 * fails if the document has drifted from the content.
 */
import { describe, it, expect } from 'vitest'
import { readFileSync, writeFileSync } from 'node:fs'
import { CONCEPTS, conceptsFor } from '../concepts'
import { OBJECTIVES, OBJECTIVE_IDS, DOMAINS } from '../objectives'
import { BANK } from '../bank'
import { MISSIONS, stageConcepts } from './helpers'

const DOC = new URL('../../../../docs/coverage.md', import.meta.url)
const START = '<!-- coverage:start -->'
const END = '<!-- coverage:end -->'

function build(): string {
  const listed = new Map<string, string[]>()
  const practised = new Map<string, Set<string>>()
  const conceptsHit = new Map<string, Set<string>>()
  for (const m of MISSIONS) {
    for (const o of m.objectives) listed.set(o, [...(listed.get(o) ?? []), m.id])
    for (const st of m.stages) for (const c of stageConcepts(st)) for (const o of CONCEPTS[c]?.obj ?? []) {
      if (!practised.has(o)) practised.set(o, new Set())
      practised.get(o)!.add(m.id)
      if (!conceptsHit.has(o)) conceptsHit.set(o, new Set())
      conceptsHit.get(o)!.add(c)
    }
  }
  const bankBy = (o: string) => BANK.filter((q) => CONCEPTS[q.concept]?.obj.includes(o)).length
  const attacker = MISSIONS.filter((m) => m.view.includes('A'))
  const manager = MISSIONS.filter((m) => m.view.includes('M'))
  const gaps = OBJECTIVE_IDS.filter((o) => !listed.get(o)?.length || !practised.get(o)?.size)
  const lines = [
    START,
    '## Built coverage (generated from the mission data)',
    '',
    `**${MISSIONS.length} missions, ${Object.keys(CONCEPTS).length} concepts, ${BANK.length} bank questions. ${OBJECTIVE_IDS.length - gaps.length} / ${OBJECTIVE_IDS.length} objectives covered, ${gaps.length} gaps.** Attacker seat in ${attacker.length} missions; manager seat in ${manager.length}.`,
    '',
    '"Listed by" = the mission names the objective in its header. "Practised in" = a scored element in the mission awards evidence for a concept of that objective. "Concepts" = concepts of the objective that missions score / all concepts of the objective in the Codex (the rest are reached through Quick Calls, the question bank and Cert Check).',
    '',
  ]
  for (const d of DOMAINS) {
    lines.push(`### Domain ${d.id}: ${d.name} (${d.weight}%)`, '', '| Obj | Objective | Listed by | Practised in | Concepts | Bank Qs |', '|---|---|---|---|---|---|')
    for (const o of OBJECTIVE_IDS.filter((x) => x.split('.')[0] === d.id)) {
      const p = [...(practised.get(o) ?? [])]
      lines.push(`| ${o} | ${OBJECTIVES[o]} | ${(listed.get(o) ?? []).join(', ') || '**none**'} | ${p.join(', ') || '**none**'} | ${conceptsHit.get(o)?.size ?? 0} / ${conceptsFor(o).length} | ${bankBy(o)} |`)
    }
    lines.push('')
  }
  lines.push(`Attacker-seat missions: ${attacker.map((m) => m.id).join(', ')}.`, '', END)
  return lines.join('\n')
}

describe('coverage document', () => {
  it('matches the built content', () => {
    const doc = readFileSync(DOC, 'utf8')
    const gen = build()
    const has = doc.includes(START) && doc.includes(END)
    if (process.env.GEN_COVERAGE) {
      const next = has ? doc.slice(0, doc.indexOf(START)) + gen + doc.slice(doc.indexOf(END) + END.length) : doc.replace('\n---\n', `\n---\n\n${gen}\n\n---\n`)
      writeFileSync(DOC, next)
      return
    }
    expect(has, 'run GEN_COVERAGE=1 npx vitest run coverage').toBe(true)
    expect(doc.slice(doc.indexOf(START), doc.indexOf(END) + END.length)).toBe(gen)
  })
})
