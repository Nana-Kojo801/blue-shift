<script lang="ts">
  import { onMount } from 'svelte'
  import { settings } from '$lib/state/settings.svelte'

  /** Harmattan dust motes drifting through light: the game's signature particle. */
  interface Props { count?: number; color?: string; class?: string; drift?: number }
  let { count = 70, color = '255,214,150', class: klass = '', drift = 1 }: Props = $props()

  let canvas: HTMLCanvasElement
  onMount(() => {
    const ctx = canvas.getContext('2d')!
    let w = 0, h = 0, raf = 0, last = performance.now()
    const dpr = Math.min(devicePixelRatio || 1, 1.5)
    type P = { x: number; y: number; r: number; vx: number; vy: number; a: number; ph: number }
    let ps: P[] = []
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const spawn = (): P => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.5 + Math.random() * 1.8,
      vx: (4 + Math.random() * 10) * drift, vy: (-2 + Math.random() * 4) * drift,
      a: 0.15 + Math.random() * 0.5, ph: Math.random() * Math.PI * 2,
    })
    const reset = () => { ps = Array.from({ length: Math.round(count * settings.density) }, spawn) }
    resize(); reset()
    const ro = new ResizeObserver(() => { resize(); reset() })
    ro.observe(canvas)
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t
      ctx.clearRect(0, 0, w, h)
      for (const p of ps) {
        p.ph += dt * 0.9
        p.x += (p.vx + Math.sin(p.ph) * 3) * dt
        p.y += (p.vy + Math.cos(p.ph * 0.7) * 2) * dt
        if (p.x > w + 4) p.x = -4
        if (p.y < -4) p.y = h + 4
        if (p.y > h + 4) p.y = -4
        ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(p.ph * 1.3))
        ctx.fillStyle = `rgb(${color})`
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
      }
      raf = requestAnimationFrame(frame)
    }
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden && ps.length) { last = performance.now(); raf = requestAnimationFrame(frame) } }
    document.addEventListener('visibilitychange', vis)
    vis()
    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', vis) }
  })
</script>

<canvas bind:this={canvas} class="pointer-events-none {klass}" aria-hidden="true"></canvas>
