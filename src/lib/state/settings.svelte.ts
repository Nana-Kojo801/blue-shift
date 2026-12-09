import { clamp } from '$lib/utils'

export type Quality = 'high' | 'balanced' | 'low'

interface Persisted {
  v: 1
  quality: Quality | 'auto'
  detected: Quality | null
  calm: boolean | null // null = follow prefers-reduced-motion
  music: number
  sfx: number
  muted: boolean
  relaxedTimers: boolean
}

const KEY = 'blueshift.settings'
const defaults: Persisted = { v: 1, quality: 'auto', detected: null, calm: null, music: 0.6, sfx: 0.8, muted: false, relaxedTimers: false }

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...defaults, ...JSON.parse(raw) }
  } catch { /* private mode or corrupt: use defaults */ }
  return { ...defaults }
}

const prefersReduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

class Settings {
  data = $state<Persisted>(load())

  get quality(): Quality {
    return this.data.quality === 'auto' ? (this.data.detected ?? 'balanced') : this.data.quality
  }
  get calm(): boolean {
    return this.data.calm ?? prefersReduced
  }
  /** Particle / ambient density multiplier for the current quality. */
  get density(): number {
    return this.calm ? 0 : this.quality === 'high' ? 1 : this.quality === 'balanced' ? 0.55 : 0.2
  }
  get parallax(): boolean {
    return !this.calm && this.quality !== 'low'
  }

  set(patch: Partial<Persisted>) {
    this.data = { ...this.data, ...patch }
    if (patch.music !== undefined) this.data.music = clamp(this.data.music, 0, 1)
    if (patch.sfx !== undefined) this.data.sfx = clamp(this.data.sfx, 0, 1)
    this.save()
  }
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)) } catch { /* ignore */ }
  }

  /**
   * Samples frame times for ~1.4 s and picks a default quality.
   * Runs once per device (result persisted); manual choice always wins.
   */
  detect(): Promise<Quality> {
    if (this.data.detected) return Promise.resolve(this.data.detected)
    return new Promise((resolve) => {
      const samples: number[] = []
      let last = performance.now()
      const start = last
      const step = (t: number) => {
        samples.push(t - last)
        last = t
        if (t - start < 1400) requestAnimationFrame(step)
        else {
          samples.sort((a, b) => a - b)
          // Use the 75th percentile to ignore start-up hiccups but catch sustained slowness.
          const p75 = samples[Math.floor(samples.length * 0.75)] ?? 16.7
          const cores = (navigator as Navigator & { hardwareConcurrency?: number }).hardwareConcurrency ?? 4
          let q: Quality = p75 > 26 ? 'low' : p75 > 19 ? 'balanced' : 'high'
          if (cores <= 2 && q === 'high') q = 'balanced'
          this.set({ detected: q })
          resolve(q)
        }
      }
      requestAnimationFrame(step)
    })
  }
}

export const settings = new Settings()
