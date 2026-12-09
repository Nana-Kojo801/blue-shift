<script lang="ts">
  import { gsap } from 'gsap'
  import { router } from '$lib/state/router.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /**
   * Kente-weave screen transition: stepped diagonal bands sweep in, the route swaps
   * while covered, then the bands sweep out. Calm motion: a plain crossfade.
   */
  const BANDS = 9
  const palette = ['#0A1222', '#101B30', '#D9A441', '#0A1222', '#2E7D5B', '#101B30', '#B23A2B', '#0A1222', '#18263F']
  let root: HTMLDivElement
  let veil: HTMLDivElement

  $effect(() => {
    const target = router.pending
    if (!target) return
    sfx('whoosh')
    if (settings.calm) {
      gsap.timeline()
        .set(veil, { display: 'block' })
        .fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 0.18 })
        .add(() => router.commit())
        .to(veil, { opacity: 0, duration: 0.22, delay: 0.05 })
        .set(veil, { display: 'none' })
        .add(() => router.done())
      return
    }
    const bands = root.querySelectorAll<HTMLElement>('.band')
    gsap.timeline()
      .set(root, { display: 'block' })
      .fromTo(bands, { xPercent: -130 }, { xPercent: 0, duration: 0.42, ease: 'expo.out', stagger: 0.03 })
      .add(() => router.commit())
      .to(bands, { xPercent: 130, duration: 0.5, ease: 'expo.in', stagger: 0.03, delay: 0.08 })
      .set(root, { display: 'none' })
      .add(() => router.done())
  })
</script>

<div bind:this={root} class="pointer-events-none fixed inset-0 z-[100] hidden overflow-hidden" aria-hidden="true">
  {#each Array(BANDS) as _, i}
    <div class="band absolute left-[-20%] w-[140%] kente-weave"
      style="top:{(i / BANDS) * 100 - 2}%;height:{100 / BANDS + 4}%;background-color:{palette[i]};transform:skewX(-18deg);
      box-shadow:0 1px 0 rgba(255,255,255,.06) inset, 0 -1px 0 rgba(0,0,0,.4) inset;"></div>
  {/each}
  <div class="absolute inset-0 grid place-items-center">
    <span class="font-display text-sm tracking-[0.5em] text-amber-300/80">BLUE SHIFT</span>
  </div>
</div>
<div bind:this={veil} class="pointer-events-none fixed inset-0 z-[100] hidden bg-ink-950" aria-hidden="true"></div>
