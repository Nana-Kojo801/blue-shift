/**
 * Sentry physical-security engine (Security+ 1.2 physical controls; 1.1 control types).
 * Coordinates are normalised to the campus painting: x,y in [0,1]. Distances use the
 * painting's aspect so circles stay round.
 */
export const ASPECT = 1920 / 1072

export type Category = 'deterrent' | 'preventive' | 'detective' | 'compensating'
export type Kind = 'camera' | 'ircamera' | 'light' | 'bollard' | 'fence' | 'badge' | 'vestibule' | 'sensor' | 'guard' | 'sign'

export interface KindSpec {
  name: string
  cost: number
  cat: Category
  /** Effect radius in painting-height units. */
  range: number
  /** Camera field of view, radians. */
  fov?: number
  blurb: string
}

export const KINDS: Record<Kind, KindSpec> = {
  camera: { name: 'Camera', cost: 5000, cat: 'detective', range: 0.2, fov: Math.PI / 3, blurb: 'Sees lit areas only' },
  ircamera: { name: 'IR camera', cost: 8000, cat: 'detective', range: 0.18, fov: Math.PI / 3.4, blurb: 'Sees in the dark' },
  light: { name: 'Lighting', cost: 2000, cat: 'deterrent', range: 0.09, blurb: 'Deters, lets cameras see' },
  sensor: { name: 'Motion sensor', cost: 2500, cat: 'detective', range: 0.06, blurb: 'Infrared, short range' },
  guard: { name: 'Guard patrol', cost: 10000, cat: 'deterrent', range: 0.07, blurb: 'Deters and responds' },
  fence: { name: 'Repair fence', cost: 6000, cat: 'preventive', range: 0.04, blurb: 'Closes the breach' },
  bollard: { name: 'Bollards', cost: 4000, cat: 'preventive', range: 0.03, blurb: 'Stops vehicles' },
  badge: { name: 'Badge reader', cost: 3000, cat: 'preventive', range: 0.025, blurb: 'Locks the door' },
  vestibule: { name: 'Access vestibule', cost: 12000, cat: 'preventive', range: 0.03, blurb: 'Stops tailgating' },
  sign: { name: 'Warning signs', cost: 500, cat: 'deterrent', range: 0.05, blurb: 'Cheap deterrent' },
}

export interface Item { id: string; kind: Kind; x: number; y: number; angle?: number }
export type Pt = { x: number; y: number }

/** Intruder routes: over the damaged north wall, or (if repaired) through the vehicle gate. */
export const BREACH: Pt = { x: 0.485, y: 0.06 }
export const DC_DOOR: Pt = { x: 0.842, y: 0.36 }
export const ROUTE_BREACH: Pt[] = [BREACH, { x: 0.53, y: 0.14 }, { x: 0.61, y: 0.18 }, { x: 0.665, y: 0.29 }, { x: 0.7, y: 0.385 }, { x: 0.8, y: 0.395 }, DC_DOOR]
export const ROUTE_GATE: Pt[] = [{ x: 0.59, y: 0.95 }, { x: 0.62, y: 0.8 }, { x: 0.665, y: 0.62 }, { x: 0.63, y: 0.47 }, { x: 0.7, y: 0.39 }, { x: 0.8, y: 0.395 }, DC_DOOR]
/** Existing (painted) campus lamps that already light the ground. */
export const LAMPS: Pt[] = [{ x: 0.676, y: 0.335 }, { x: 0.68, y: 0.6 }, { x: 0.5, y: 0.71 }, { x: 0.613, y: 0.81 }, { x: 0.222, y: 0.6 }, { x: 0.078, y: 0.71 }, { x: 0.224, y: 0.89 }, { x: 0.863, y: 0.4 }]

export const dist = (a: Pt, b: Pt) => Math.hypot((a.x - b.x) * ASPECT, a.y - b.y)

export function route(items: readonly Item[]): Pt[] {
  return items.some((i) => i.kind === 'fence' && dist(i, BREACH) < 0.08) ? ROUTE_GATE : ROUTE_BREACH
}

/** Point at fraction t (0..1) along a polyline, by length. */
export function along(path: readonly Pt[], t: number): Pt {
  const segs = path.slice(1).map((p, i) => dist(path[i], p))
  const total = segs.reduce((a, b) => a + b, 0)
  let d = Math.max(0, Math.min(1, t)) * total
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i]) { const k = segs[i] ? d / segs[i] : 0; return { x: path[i].x + (path[i + 1].x - path[i].x) * k, y: path[i].y + (path[i + 1].y - path[i].y) * k } }
    d -= segs[i]
  }
  return path[path.length - 1]
}

export function isLit(p: Pt, items: readonly Item[]): boolean {
  const r = KINDS.light.range
  return LAMPS.some((l) => dist(l, p) < r * 0.85) || items.some((i) => i.kind === 'light' && dist(i, p) < r)
}

/** Can this item detect someone standing at p? */
export function sees(item: Item, p: Pt, items: readonly Item[]): boolean {
  const spec = KINDS[item.kind]
  const d = dist(item, p)
  if (d > spec.range) return false
  if (item.kind === 'camera' || item.kind === 'ircamera') {
    const a = Math.atan2(p.y - item.y, (p.x - item.x) * ASPECT)
    let diff = Math.abs(a - (item.angle ?? 0))
    if (diff > Math.PI) diff = Math.PI * 2 - diff
    if (diff > spec.fov! / 2) return false
    return item.kind === 'ircamera' || isLit(p, items)
  }
  return item.kind === 'sensor' || item.kind === 'guard'
}

export interface Outcome {
  /** Fraction along the route where the intruder was first detected, or null. */
  detectedAt: number | null
  by: Item | null
  /** True if a preventive control at the door stopped entry. */
  stoppedAtDoor: boolean
  reachedDoor: boolean
  route: Pt[]
  spent: number
  /** 0..1 ratings by control function. */
  deter: number
  detect: number
  delay: number
}

export function simulate(items: readonly Item[], steps = 240): Outcome {
  const path = route(items)
  let detectedAt: number | null = null
  let by: Item | null = null
  for (let s = 0; s <= steps && detectedAt === null; s++) {
    const p = along(path, s / steps)
    for (const it of items) if (sees(it, p, items)) { detectedAt = s / steps; by = it; break }
  }
  const atDoor = (k: Kind) => items.some((i) => i.kind === k && dist(i, DC_DOOR) < 0.06)
  const stoppedAtDoor = atDoor('badge') || atDoor('vestibule')
  const spent = items.reduce((s, i) => s + KINDS[i.kind].cost, 0)
  const count = (c: Category) => items.filter((i) => KINDS[i.kind].cat === c).length
  const deter = Math.min(1, count('deterrent') * 0.22 + (path === ROUTE_GATE ? 0.2 : 0))
  const detect = detectedAt === null ? Math.min(0.35, count('detective') * 0.1) : Math.max(0.4, 1 - detectedAt * 0.8)
  const delay = Math.min(1, (path === ROUTE_GATE ? 0.4 : 0) + (stoppedAtDoor ? 0.45 : 0) + (atDoor('vestibule') ? 0.15 : 0) + items.filter((i) => i.kind === 'bollard').length * 0.05)
  return { detectedAt, by, stoppedAtDoor, reachedDoor: detectedAt === null && !stoppedAtDoor, route: path, spent, deter, detect, delay }
}
