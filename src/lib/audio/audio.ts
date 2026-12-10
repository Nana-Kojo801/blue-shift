/**
 * Audio system: music + SFX buses on Howler (MP3 for old Safari).
 * - Named slots: missing files fail silently, so the game runs cleanly without audio.
 * - Music crossfades between tracks; dialogue ducks music by ~8 dB.
 * - SFX are rate-limited (max 4 per name per second).
 * Files are lazy-loaded on first use.
 */
import { Howl, Howler } from 'howler'
import { settings } from '$lib/state/settings.svelte'
import { resumeSynth, synth } from './synth'

const sfxFiles = import.meta.glob('../assets/audio/sfx/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const musicFiles = import.meta.glob('../assets/audio/music/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

const byName = (files: Record<string, string>) =>
  Object.fromEntries(Object.entries(files).map(([p, url]) => [p.split('/').pop()!.replace('.mp3', ''), url]))

const SFX_URLS = byName(sfxFiles)
const MUSIC_URLS = byName(musicFiles)

export type SfxName =
  | 'click' | 'hover' | 'toggle' | 'notify' | 'ping' | 'alert' | 'alarm' | 'success' | 'fail'
  | 'whoosh' | 'type' | 'deny' | 'allow' | 'door' | 'camera' | 'place' | 'open' | 'close' | 'buzz'

export type MusicName = 'theme' | 'hub' | 'investigate' | 'incident' | 'map' | 'boss' | 'victory' | 'failure'

const SFX_VOL: Partial<Record<SfxName, number>> = { hover: 0.25, type: 0.35, click: 0.5, alarm: 0.55, whoosh: 0.45, allow: 0.3, deny: 0.4 }

const sfxCache = new Map<string, Howl>()
const lastPlayed = new Map<string, number[]>()
let unlocked = false

function vol(v: number) { return settings.data.muted ? 0 : v }

export function sfx(name: SfxName, rate = 1) {
  const url = SFX_URLS[name]
  const now = performance.now()
  const times = (lastPlayed.get(name) ?? []).filter((t) => now - t < 1000)
  if (times.length >= 4) return
  times.push(now); lastPlayed.set(name, times)
  const v = vol(settings.data.sfx * (SFX_VOL[name] ?? 0.7))
  if (!url) { if (v > 0) synth(name, v); return }
  let h = sfxCache.get(name)
  if (!h) { h = new Howl({ src: [url], preload: true }); sfxCache.set(name, h) }
  const id = h.play()
  h.volume(v, id)
  if (rate !== 1) h.rate(rate, id)
}

// ---------------- Music ----------------
let current: { name: MusicName; howl: Howl } | null = null
let duck = 1
const MUSIC_BASE = 0.55

function musicVolume() { return vol(settings.data.music * MUSIC_BASE * duck) }

export function music(name: MusicName | null, fade = 1600) {
  if (current?.name === name) return
  const prev = current
  if (prev) { prev.howl.fade(prev.howl.volume(), 0, fade); setTimeout(() => prev.howl.unload(), fade + 50) }
  current = null
  if (!name) return
  const url = MUSIC_URLS[name]
  if (!url) return
  const loop = !['victory', 'failure'].includes(name)
  const howl = new Howl({ src: [url], loop, volume: 0, html5: false })
  howl.play()
  howl.fade(0, musicVolume(), fade)
  current = { name, howl }
}

/** Duck music under dialogue (≈ -8 dB). */
export function duckMusic(on: boolean) {
  duck = on ? 0.4 : 1
  if (current) current.howl.fade(current.howl.volume(), musicVolume(), 150)
}

export function applyVolumes() {
  if (current) current.howl.volume(musicVolume())
  Howler.mute(settings.data.muted)
}

/** Browsers block audio until a gesture; call on first pointerdown. */
export function unlockAudio() {
  if (unlocked) return
  unlocked = true
  resumeSynth()
  const ctx = Howler.ctx
  if (ctx && ctx.state === 'suspended') void ctx.resume()
  // SFX files are tiny (~200 KB total): decode them all now so the first hit has no lag.
  for (const [name, url] of Object.entries(SFX_URLS)) if (!sfxCache.has(name)) sfxCache.set(name, new Howl({ src: [url], preload: true }))
}

export const audioStatus = () => ({ sfx: Object.keys(SFX_URLS), music: Object.keys(MUSIC_URLS) })
