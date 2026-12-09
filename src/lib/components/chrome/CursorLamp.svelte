<script lang="ts">
  import { onMount } from 'svelte'
  import { settings } from '$lib/state/settings.svelte'

  let el: HTMLDivElement | undefined = $state()
  onMount(() => {
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = 0
    // The lamp is unmounted in calm/low modes: do no work at all then.
    const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; if (!raf && el) raf = requestAnimationFrame(tick) }
    const tick = () => {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22
      if (!el) { raf = 0; return }
      el.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0
    }
    addEventListener('pointermove', move, { passive: true })
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  })
</script>

{#if settings.quality !== 'low' && !settings.calm}
  <!-- Warm "lamp" that follows the cursor: light as feedback. -->
  <div bind:this={el} class="pointer-events-none fixed left-0 top-0 z-[80] h-[520px] w-[520px] will-transform" aria-hidden="true"
    style="background:radial-gradient(circle at center, rgba(255,200,116,.075), rgba(255,200,116,.03) 35%, transparent 65%);mix-blend-mode:screen;"></div>
{/if}
