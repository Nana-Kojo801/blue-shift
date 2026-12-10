/** Shared fixtures for content tests: every mission, and the concepts each stage scores. */
import type { Mission, Stage } from '$lib/mission/types'
import s1 from '../missions/shift1'
import s2 from '../missions/shift2'
import s3 from '../missions/shift3'
import s4 from '../missions/shift4'
import s5 from '../missions/shift5'
import s6 from '../missions/shift6'
import s7 from '../missions/shift7'
import s8 from '../missions/shift8'
import s9 from '../missions/shift9'

export const MISSIONS: Mission[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9].flat()

/** Every concept id a stage can award evidence for. */
export function stageConcepts(st: Stage): string[] {
  switch (st.kind) {
    case 'sort': return st.items.map((i) => i.concept)
    case 'order': case 'graph': case 'firewall': case 'campus': case 'custom': return [st.concept, ...(st.kind === 'graph' ? Object.values(st.moves ?? {}).flat().map((m) => m.concept) : [])]
    case 'spot': return st.targets.map((t) => t.concept)
    case 'choice': return st.decisions.flatMap((d) => d.options.map((o) => o.concept))
    case 'toggles': return st.toggles.map((t) => t.concept)
    case 'slots': return st.slots.map((s) => s.concept)
    case 'calc': return [st.question.concept]
    case 'mail': return st.messages.map((m) => m.concept)
    case 'siem': return [...st.questions.map((q) => q.concept), ...(st.action ? [st.action.concept] : [])]
    case 'quiz': return st.questions.map((q) => q.concept)
  }
}

