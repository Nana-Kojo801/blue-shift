/** Shift (chapter) metadata. Missions live in data/missions/shiftN.ts and load lazily. */
import type { EnvName } from './assets'

export interface ShiftMeta {
  n: number
  name: string
  tagline: string
  /** Opening line on the hub when the shift starts. */
  objective: string
  /** In-game clock at the start of the shift (minutes after midnight). */
  clock: number
  threat: number
  ids: string[]
  bg: EnvName
}

const ids = (s: number, n: number) => Array.from({ length: n }, (_, i) => `${s}.${i + 1}`)

export const SHIFTS: ShiftMeta[] = [
  { n: 1, name: 'First Shift', tagline: 'Efua walks you in. By Friday, Harmattan knocks.', objective: 'Learn the floor, then hold it', clock: 8 * 60 + 40, threat: 1, ids: ids(1, 7), bg: 'hub' },
  { n: 2, name: 'Dust on the Wire', tagline: 'Inès finds an open door. So does Harmattan.', objective: 'Segment, filter and close the gaps', clock: 18 * 60 + 10, threat: 2, ids: ids(2, 7), bg: 'hub' },
  { n: 3, name: 'The Human Layer', tagline: 'Harmattan stops knocking on ports and starts knocking on people.', objective: 'Protect the people, not just the boxes', clock: 9 * 60 + 20, threat: 2, ids: ids(3, 8), bg: 'hub' },
  { n: 4, name: 'Patch Season', tagline: 'A zero-day in a payments library. No patch. Ship anyway?', objective: 'Find, rank and fix what is broken', clock: 14 * 60 + 5, threat: 3, ids: ids(4, 8), bg: 'hub' },
  { n: 5, name: 'Keys to the Kingdom', tagline: 'Every lock is only as good as where you keep the key.', objective: 'Get the cryptography right', clock: 20 * 60 + 30, threat: 3, ids: ids(5, 8), bg: 'hub' },
  { n: 6, name: 'Red Shift', tagline: 'Two weeks with Baobab Red. You are the attacker now.', objective: 'Break in, by the rules', clock: 10 * 60, threat: 2, ids: ids(6, 8), bg: 'hub' },
  { n: 7, name: 'Ransom Season', tagline: 'It was always going to be ransomware.', objective: 'Respond, preserve, recover', clock: 2 * 60 + 14, threat: 4, ids: ids(7, 8), bg: 'hub' },
  { n: 8, name: 'The Auditors', tagline: 'The regulator is in the building.', objective: 'Prove it, on paper and in practice', clock: 9 * 60, threat: 2, ids: ids(8, 9), bg: 'hub' },
  { n: 9, name: 'Blue Shift', tagline: 'The update was signed. The insider was trusted. The night is long.', objective: 'End it', clock: 23 * 60 + 5, threat: 5, ids: ids(9, 5), bg: 'hub' },
]

export const ALL_IDS = SHIFTS.flatMap((s) => s.ids)
export const shiftOf = (id: string) => SHIFTS[Number(id.split('.')[0]) - 1]
