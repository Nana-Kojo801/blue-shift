/**
 * Clean procedural UI sound effects (WebAudio). The spec allows small UI sounds to be
 * synthesised if they sound clean; music is NEVER synthesised (it comes from Higgsfield).
 * A file dropped into assets/audio/sfx/<name>.mp3 overrides the synth for that name.
 */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let noiseBuf: AudioBuffer | null = null

function ac(): AudioContext | null {
  if (ctx) return ctx
  const C = (window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
  if (!C) return null
  ctx = new C()
  master = ctx.createGain()
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -18; comp.ratio.value = 3
  master.connect(comp).connect(ctx.destination)
  const len = ctx.sampleRate * 0.5
  noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = noiseBuf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  return ctx
}

export function resumeSynth() { const c = ac(); if (c && c.state === 'suspended') void c.resume() }

function env(g: GainNode, t: number, a: number, peak: number, d: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
}

function tone(freq: number, type: OscillatorType, start: number, a: number, peak: number, d: number, detune = 0, endFreq?: number) {
  const c = ctx!, o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, start); o.detune.value = detune
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, start + a + d)
  env(g, start, a, peak, d)
  o.connect(g).connect(master!)
  o.start(start); o.stop(start + a + d + 0.05)
}

function noise(start: number, dur: number, peak: number, filter: BiquadFilterType, f0: number, f1?: number, q = 1) {
  const c = ctx!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  s.buffer = noiseBuf; f.type = filter; f.Q.value = q
  f.frequency.setValueAtTime(f0, start)
  if (f1) f.frequency.exponentialRampToValueAtTime(f1, start + dur)
  env(g, start, Math.min(0.02, dur / 4), peak, dur)
  s.connect(f).connect(g).connect(master!)
  s.start(start); s.stop(start + dur + 0.05)
}

const bell = (f: number, t: number, p = 0.12, d = 0.6) => { tone(f, 'sine', t, 0.004, p, d); tone(f * 2.01, 'sine', t, 0.004, p * 0.25, d * 0.6) }

export function synth(name: string, volume: number) {
  const c = ac(); if (!c || !master) return
  master.gain.value = volume
  const t = c.currentTime + 0.005
  switch (name) {
    case 'click': noise(t, 0.025, 0.25, 'bandpass', 3200, undefined, 2); tone(1400, 'sine', t, 0.002, 0.06, 0.04); break
    case 'hover': tone(2400, 'sine', t, 0.002, 0.025, 0.03); break
    case 'toggle': tone(660, 'triangle', t, 0.003, 0.08, 0.06); tone(990, 'triangle', t + 0.05, 0.003, 0.07, 0.07); break
    case 'place': noise(t, 0.05, 0.3, 'lowpass', 900); tone(220, 'sine', t, 0.003, 0.18, 0.12, 0, 140); break
    case 'notify': case 'ping': bell(1046.5, t, 0.1, 0.5); bell(1568, t + 0.09, 0.09, 0.7); break
    case 'open': tone(520, 'sine', t, 0.01, 0.07, 0.18, 0, 880); noise(t, 0.12, 0.05, 'highpass', 4000); break
    case 'close': tone(700, 'sine', t, 0.01, 0.06, 0.14, 0, 380); break
    case 'success': bell(784, t, 0.09); bell(988, t + 0.08, 0.09); bell(1175, t + 0.16, 0.1, 0.9); break
    case 'fail': tone(150, 'sine', t, 0.005, 0.3, 0.35, 0, 70); noise(t, 0.12, 0.12, 'lowpass', 500); tone(233, 'triangle', t + 0.02, 0.005, 0.06, 0.25, 12); break
    case 'alert': tone(880, 'triangle', t, 0.005, 0.12, 0.12); tone(660, 'triangle', t + 0.14, 0.005, 0.12, 0.18); break
    case 'alarm': for (let i = 0; i < 2; i++) { tone(740, 'sawtooth', t + i * 0.5, 0.02, 0.05, 0.22, 0, 980); tone(980, 'sawtooth', t + i * 0.5 + 0.25, 0.02, 0.05, 0.22, 0, 740) } break
    case 'whoosh': noise(t, 0.45, 0.18, 'bandpass', 400, 3200, 0.8); break
    case 'type': noise(t, 0.018, 0.15, 'bandpass', 2400 + Math.random() * 1600, undefined, 3); break
    case 'deny': tone(180, 'square', t, 0.003, 0.05, 0.09); tone(140, 'square', t + 0.09, 0.003, 0.05, 0.12); break
    case 'allow': tone(1320, 'sine', t, 0.002, 0.04, 0.06); break
    case 'door': noise(t, 0.18, 0.35, 'lowpass', 300); tone(90, 'sine', t, 0.004, 0.3, 0.25); break
    case 'camera': tone(1200, 'square', t, 0.002, 0.03, 0.03); tone(1200, 'square', t + 0.08, 0.002, 0.03, 0.03); break
    case 'buzz': for (let i = 0; i < 3; i++) tone(150, 'sawtooth', t + i * 0.13, 0.005, 0.04, 0.09); break
  }
}
