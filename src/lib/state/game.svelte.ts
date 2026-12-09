import type { CastId, Expression } from '$lib/data/assets'
import type { IconName } from '$lib/components/icons/Icon.svelte'

/** One Kasa (team chat) message. Kept to 1–2 short sentences by design. */
export interface KasaMsg {
  id: number
  from: CastId
  expr?: Expression
  text: string
  action?: { label: string; icon: IconName; run: () => void }
}

/**
 * Live shift state shared by the HUD and screens. Phase 2 slice: Shift 1, night of the
 * VPN password spray. In Phase 3 this is driven by the mission engine + save system.
 */
class Game {
  shift = $state({ n: 1, name: 'First Light', objective: 'Find out why VPN logins are failing' })
  /** In-game clock, minutes after midnight. */
  clock = $state(21 * 60 + 47)
  threat = $state(3) // 0–5
  trust = $state(62) // 0–100 team trust
  xp = $state(1240)
  alerts = $state(3)
  kasa = $state<KasaMsg[]>([])
  private seq = 0
  private timer: ReturnType<typeof setInterval> | null = null

  start() {
    if (this.timer) return
    // One in-game minute every 6 real seconds keeps the clock visibly alive.
    this.timer = setInterval(() => { this.clock = (this.clock + 1) % 1440 }, 6000)
  }
  say(m: Omit<KasaMsg, 'id'>, ttl = 9000) {
    const msg = { ...m, id: ++this.seq }
    this.kasa = [...this.kasa.slice(-2), msg]
    if (ttl) setTimeout(() => this.dismiss(msg.id), ttl)
    return msg.id
  }
  dismiss(id: number) { this.kasa = this.kasa.filter((k) => k.id !== id) }
  get time() {
    const h = Math.floor(this.clock / 60), m = this.clock % 60
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  }
}

export const game = new Game()
