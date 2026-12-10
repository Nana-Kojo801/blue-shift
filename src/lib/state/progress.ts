/**
 * Unlock rules. Within an unlocked shift every non-boss mission is open (pick your order);
 * the boss opens when the rest are done; the next shift opens when the boss is beaten.
 */
import { SHIFTS, shiftOf } from '$lib/data/shifts'
import { save } from './save.svelte'

const isBoss = (id: string) => shiftOf(id).ids.at(-1) === id
export const done = (id: string) => !!save.data.missions[id]?.done

export function shiftUnlocked(n: number): boolean {
  if (n <= 1) return true
  if (save.data.flags.unlockAll) return true
  const prev = SHIFTS[n - 2]
  return done(prev.ids.at(-1)!)
}
export function unlocked(id: string): boolean {
  const s = shiftOf(id)
  if (!s || !shiftUnlocked(s.n)) return false
  if (save.data.flags.unlockAll) return true
  if (isBoss(id)) return s.ids.slice(0, -1).every(done)
  return true
}
/** The shift the player is "on": the first one whose boss is not yet beaten. */
export function currentShift(): number {
  for (const s of SHIFTS) if (!done(s.ids.at(-1)!)) return s.n
  return SHIFTS.length
}
export function nextMission(after?: string): string | null {
  const s = SHIFTS[currentShift() - 1]
  const pending = s.ids.filter((id) => unlocked(id) && !done(id) && id !== after)
  if (pending.length) return pending[0]
  const n = SHIFTS[s.n]
  return n && shiftUnlocked(n.n) ? n.ids[0] : null
}
export const miniUnlocked = () => done('4.8') || !!save.data.flags.unlockAll
export const fullUnlocked = () => done('9.5') || !!save.data.flags.unlockAll
export const completedCount = () => Object.values(save.data.missions).filter((m) => m.done).length
