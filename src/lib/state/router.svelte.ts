/**
 * Hash router with one optional parameter: #/mission/1.5, #/codex, #/hub.
 * Screen swaps happen while the kente wipe covers the screen (see Wipe.svelte).
 */
export type RouteName = 'title' | 'hub' | 'mission' | 'codex' | 'clearance' | 'check' | 'profile'
export const ROUTES: RouteName[] = ['title', 'hub', 'mission', 'codex', 'clearance', 'check', 'profile']
export interface Loc { name: RouteName; param: string }

function parse(): Loc {
  const [n, p = ''] = location.hash.replace(/^#\/?/, '').split('/')
  const name = (ROUTES as string[]).includes(n) ? (n as RouteName) : 'title'
  return { name, param: decodeURIComponent(p) }
}
const same = (a: Loc, b: Loc) => a.name === b.name && a.param === b.param

class Router {
  current = $state<Loc>(typeof location === 'undefined' ? { name: 'title', param: '' } : parse())
  pending = $state<Loc | null>(null)
  /** A hash change that arrived mid-transition (back button, typed URL); applied when the wipe ends. */
  private queued: Loc | null = null

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', () => {
        const l = parse()
        if (this.pending) { this.queued = l; return }
        if (!same(l, this.current)) this.go(l.name, l.param, false)
      })
    }
  }
  go(name: RouteName, param = '', push = true) {
    const l = { name, param }
    if (same(l, this.current) || this.pending) return
    this.pending = l
    if (push) history.pushState(null, '', `#/${name}${param ? '/' + encodeURIComponent(param) : ''}`)
  }
  commit() { if (this.pending) this.current = this.pending }
  done() {
    this.pending = null
    const q = this.queued
    this.queued = null
    if (q && !same(q, this.current)) this.go(q.name, q.param, false)
  }
}

export const router = new Router()
