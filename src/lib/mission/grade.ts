/** Pure scoring helpers for the mission runner (unit-tested). */
import type { AppId, Grade, StageResult, Evidence } from './types'
import type { IconName } from '$lib/components/icons/Icon.svelte'

/** A stage below this score triggers fail-forward: a one-line hint and a retry. */
export const PASS = 0.5

export function gradeOf(score: number): Grade {
  if (score >= 0.95) return 'S'
  if (score >= 0.85) return 'A'
  if (score >= 0.7) return 'B'
  if (score >= PASS) return 'C'
  return 'F'
}

/**
 * Combine stage attempts. A retried stage counts at 80% so a clean first run is always
 * worth more, but a retry still lifts you out of a fail.
 */
export function combine(attempts: StageResult[][]): { score: number; evidence: Evidence[] } {
  if (!attempts.length) return { score: 0, evidence: [] }
  let total = 0
  const evidence: Evidence[] = []
  for (const tries of attempts) {
    const best = tries.reduce((m, r, i) => Math.max(m, i === 0 ? r.score : r.score * 0.8), 0)
    total += best
    // Only the first attempt is evidence of what you knew; the retry is evidence of learning.
    evidence.push(...(tries[0]?.evidence ?? []))
    if (tries.length > 1) evidence.push(...tries[tries.length - 1].evidence.filter((e) => e.ok))
  }
  return { score: total / attempts.length, evidence }
}

/** Fraction correct over a set of booleans, as a StageResult. */
export function tally(items: { concept: string; ok: boolean }[], notes: string[] = []): StageResult {
  const n = items.length || 1
  return { score: items.filter((i) => i.ok).length / n, evidence: items.map(({ concept, ok }) => ({ concept, ok })), notes }
}

export const XP: Record<Grade, number> = { S: 400, A: 300, B: 220, C: 150, F: 40 }

export const APPS: Record<AppId, { name: string; sub: string; icon: IconName; accent: 'cyan' | 'amber' | 'coral' }> = {
  lantern: { name: 'Lantern', sub: 'SIEM · sikarail-prod', icon: 'lantern', accent: 'amber' },
  gatekeeper: { name: 'Gatekeeper', sub: 'Firewall · edge-fw01', icon: 'gatekeeper', accent: 'cyan' },
  sonar: { name: 'Sonar', sub: 'Vulnerability scanner', icon: 'sonar', accent: 'cyan' },
  keyring: { name: 'Keyring', sub: 'Identity & access', icon: 'keyring', accent: 'amber' },
  post: { name: 'Post', sub: 'Mail gateway', icon: 'post', accent: 'cyan' },
  sentry: { name: 'Sentry', sub: 'Endpoint detection & sandbox', icon: 'sentry', accent: 'cyan' },
  forge: { name: 'Forge', sub: 'Crypto bench', icon: 'forge', accent: 'coral' },
  loom: { name: 'Loom', sub: 'Network designer', icon: 'loom', accent: 'cyan' },
  ledger: { name: 'Ledger', sub: 'Governance, risk, compliance', icon: 'ledger', accent: 'amber' },
  relay: { name: 'Relay', sub: 'Automation & SOAR', icon: 'relay', accent: 'cyan' },
  kasa: { name: 'Kasa', sub: 'Team chat', icon: 'kasa', accent: 'coral' },
  scene: { name: 'Field', sub: 'On site', icon: 'eye', accent: 'amber' },
}

export function shuffle<T>(a: T[], seed = Math.random()): T[] {
  const out = a.slice()
  let s = Math.floor(seed * 2 ** 31) || 1
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 48271) % 2147483647
    const j = s % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * Mission data lists the right answer first (easy to author and review). Shuffle the options
 * on screen and move the answer index with them, so position never gives the answer away.
 */
export function shuffleOptions<Q extends { options: string[]; answer: number }>(q: Q, seed = Math.random()): Q {
  const order = shuffle(q.options.map((_, i) => i), seed)
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) }
}
