<script lang="ts">
  import type { Snippet } from 'svelte'
  import { onMount } from 'svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { cn } from '$lib/utils'

  /**
   * Aspect-locked painted stage. The painting always COVERS the viewport, and children
   * are positioned in percentages of the painting, so hotspots stay glued to the art at
   * any window size. Pointer parallax shifts layers by depth (transform only).
   */
  interface Props {
    src: string
    ratio?: number
    class?: string
    imgClass?: string
    depth?: number
    children?: Snippet<[{ readonly x: number; readonly y: number }]>
    overlay?: Snippet
  }
  let { src, ratio = 1920 / 1072, class: klass = '', imgClass = '', depth = 14, children, overlay }: Props = $props()
  let px = $state(0), py = $state(0)
  /** Live pointer offset (-1..1) so children can add their own depth. */
  const pos = { get x() { return px }, get y() { return py } }

  onMount(() => {
    let tx = 0, ty = 0, raf = 0
    const move = (e: PointerEvent) => {
      tx = (e.clientX / innerWidth - 0.5) * 2
      ty = (e.clientY / innerHeight - 0.5) * 2
    }
    const tick = () => {
      // Only write state while the layer is still easing (no per-frame work at rest).
      if (settings.parallax && (Math.abs(tx - px) > 0.002 || Math.abs(ty - py) > 0.002)) { px += (tx - px) * 0.06; py += (ty - py) * 0.06 }
      raf = requestAnimationFrame(tick)
    }
    addEventListener('pointermove', move)
    raf = requestAnimationFrame(tick)
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  })
</script>

<div class={cn('absolute inset-0 overflow-hidden bg-ink-950', klass)}>
  <div class="stage absolute left-1/2 top-1/2" style="--r:{ratio};transform:translate(-50%,-50%) translate3d({-px * depth}px,{-py * depth * 0.6}px,0) scale(1.04)">
    <img {src} alt="" draggable="false" class={cn('absolute inset-0 h-full w-full', imgClass)} />
    {#if children}{@render children(pos)}{/if}
  </div>
  {#if overlay}{@render overlay()}{/if}
</div>

<style>
  .stage {
    width: max(100vw, calc(100vh * var(--r)));
    height: max(100vh, calc(100vw / var(--r)));
    will-change: transform;
  }
</style>
