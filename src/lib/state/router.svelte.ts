export type Route = 'hub' | 'siem' | 'firewall' | 'campus' | 'incident'
export const ROUTES: Route[] = ['hub', 'siem', 'firewall', 'campus', 'incident']

function parse(): Route {
  const h = location.hash.replace(/^#\/?/, '').split('?')[0] as Route
  return ROUTES.includes(h) ? h : 'hub'
}

class Router {
  current = $state<Route>(parse())
  /** Route being transitioned to (wipe covers the screen while this is set). */
  pending = $state<Route | null>(null)

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', () => {
        const r = parse()
        if (r !== this.current && !this.pending) this.go(r, false)
      })
    }
  }

  go(r: Route, push = true) {
    if (r === this.current || this.pending) return
    this.pending = r
    if (push) history.pushState(null, '', `#/${r}`)
  }
  /** Called by the transition layer at the moment the screen is fully covered. */
  commit() {
    if (this.pending) this.current = this.pending
  }
  done() {
    this.pending = null
  }
}

export const router = new Router()
