/**
 * Career save: progress, mastery, review queue, codex, stats. Versioned + migrated,
 * stored in localStorage, exportable as a JSON file and importable again.
 */
import type { Grade, Evidence } from '$lib/mission/types'

export const SAVE_VERSION = 1
const KEY = 'blueshift.save'

export interface MissionRecord { best: Grade | null; first: number | null; attempts: number; done: boolean; last: number }
/** Per-concept mastery with a Leitner box (0..5) driving spaced review. */
export interface ConceptRecord { seen: number; ok: number; streak: number; box: number; due: number; last: number }
export interface CheckRecord { kind: 'mini' | 'full'; scaled: number; at: number; byDomain: Record<string, number> }

export interface SaveData {
  v: number
  created: number
  name: string
  missions: Record<string, MissionRecord>
  concepts: Record<string, ConceptRecord>
  codex: string[]
  stats: { incidents: number; saved: number; hints: number; quickCalls: number; playMs: number }
  trust: number
  xp: number
  checks: CheckRecord[]
  flags: Record<string, boolean>
}

const DAY = 86_400_000
/** Leitner ladder: 1, 3, 7, 14, 30 days. A due item also surfaces after 2 completed missions. */
export const LADDER = [0, 1, 3, 7, 14, 30]

export function fresh(name = ''): SaveData {
  return { v: SAVE_VERSION, created: Date.now(), name, missions: {}, concepts: {}, codex: [], stats: { incidents: 0, saved: 0, hints: 0, quickCalls: 0, playMs: 0 }, trust: 50, xp: 0, checks: [], flags: {} }
}

/** Upgrade older saves. Unknown future versions are rejected rather than corrupted. */
export function migrate(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') throw new Error('Not a Blue Shift save file')
  const d = raw as Partial<SaveData> & { v?: number }
  if (typeof d.v !== 'number') throw new Error('Save has no version')
  if (d.v > SAVE_VERSION) throw new Error(`Save is from a newer version (v${d.v})`)
  // v1 is current; future migrations chain here: if (d.v === 1) { ...; d.v = 2 }
  const base = fresh()
  return { ...base, ...d, stats: { ...base.stats, ...(d.stats ?? {}) }, v: SAVE_VERSION } as SaveData
}

/** Apply one piece of evidence to a concept record (pure, for tests). */
export function applyEvidence(rec: ConceptRecord | undefined, ok: boolean, now = Date.now()): ConceptRecord {
  const r = rec ?? { seen: 0, ok: 0, streak: 0, box: 0, due: 0, last: 0 }
  const box = ok ? Math.min(5, r.box + 1) : Math.max(0, r.box - 1)
  return {
    seen: r.seen + 1,
    ok: r.ok + (ok ? 1 : 0),
    streak: ok ? r.streak + 1 : 0,
    box,
    // Wrong answers come back soon (same day); right ones climb the ladder.
    due: ok ? now + LADDER[box] * DAY : now + 10 * 60_000,
    last: now,
  }
}

/** 0..100 mastery: accuracy weighted by box height, decaying gently with time since last seen. */
export function masteryOf(r: ConceptRecord | undefined, now = Date.now()): number {
  if (!r || !r.seen) return 0
  const acc = r.ok / r.seen
  const boxW = 0.45 + 0.11 * r.box
  const days = (now - r.last) / DAY
  const decay = Math.max(0.6, 1 - Math.max(0, days - LADDER[r.box]) * 0.02)
  return Math.round(Math.min(100, acc * boxW * decay * 100))
}

export const LEVELS = ['Unseen', 'Introduced', 'Practiced', 'Solid', 'Mastered'] as const
export const levelOf = (m: number) => (m <= 0 ? 0 : m < 35 ? 1 : m < 60 ? 2 : m < 85 ? 3 : 4)

class Save {
  data = $state<SaveData>(fresh())
  loaded = $state(false)

  constructor() {
    if (typeof localStorage === 'undefined') return
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) { this.data = migrate(JSON.parse(raw)); this.loaded = true }
    } catch (e) { console.warn('Save could not be read; starting fresh', e) }
  }
  get exists() { return this.loaded && !!this.data.name }
  persist() { try { localStorage.setItem(KEY, JSON.stringify(this.data)) } catch { /* quota/private mode */ } }

  newGame(name: string) { this.data = fresh(name.trim() || 'Analyst'); this.loaded = true; this.persist() }
  reset() { localStorage.removeItem(KEY); this.data = fresh(); this.loaded = false }

  addXp(n: number) { this.data.xp += n; this.persist() }
  record(missionId: string, grade: Grade, score: number) {
    const m = this.data.missions[missionId] ?? { best: null, first: null, attempts: 0, done: false, last: 0 }
    const order: Grade[] = ['F', 'C', 'B', 'A', 'S']
    m.attempts++
    if (m.first === null) m.first = score
    if (!m.best || order.indexOf(grade) > order.indexOf(m.best)) m.best = grade
    if (grade !== 'F') m.done = true
    m.last = Date.now()
    this.data.missions[missionId] = m
    this.persist()
  }
  evidence(ev: Evidence[]) {
    const now = Date.now()
    for (const e of ev) {
      this.data.concepts[e.concept] = applyEvidence(this.data.concepts[e.concept], e.ok, now)
      if (!this.data.codex.includes(e.concept)) this.data.codex.push(e.concept)
    }
    this.persist()
  }
  unlock(concepts: string[]) {
    for (const c of concepts) if (!this.data.codex.includes(c)) this.data.codex.push(c)
    this.persist()
  }
  /** Concepts due for a Quick Call, weakest first. */
  due(now = Date.now()): string[] {
    return Object.entries(this.data.concepts)
      .filter(([, r]) => r.due <= now && r.box < 5)
      .sort((a, b) => a[1].box - b[1].box || a[1].due - b[1].due)
      .map(([k]) => k)
  }
  export(): string { return JSON.stringify(this.data, null, 1) }
  import(json: string) { this.data = migrate(JSON.parse(json)); this.loaded = true; this.persist() }
}

export const save = new Save()
