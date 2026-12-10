/** Mission registry: each shift is its own chunk so only what you play is downloaded. */
import type { Mission } from '$lib/mission/types'

const LOADERS: Record<number, () => Promise<{ default: Mission[] }>> = {
  1: () => import('./shift1'),
  2: () => import('./shift2'),
  3: () => import('./shift3'),
  4: () => import('./shift4'),
  5: () => import('./shift5'),
  6: () => import('./shift6'),
  7: () => import('./shift7'),
  8: () => import('./shift8'),
  9: () => import('./shift9'),
}
const cache = new Map<number, Mission[]>()

export async function loadShift(n: number): Promise<Mission[]> {
  if (!cache.has(n)) cache.set(n, (await LOADERS[n]()).default)
  return cache.get(n)!
}
export async function loadMission(id: string): Promise<Mission | undefined> {
  const n = Number(id.split('.')[0])
  if (!LOADERS[n]) return undefined
  return (await loadShift(n)).find((m) => m.id === id)
}
