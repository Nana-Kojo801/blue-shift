<script lang="ts">
  import { cn } from '$lib/utils'

  /**
   * Character portrait with expression crossfade, idle breathing, and
   * active/inactive staging (inactive speakers dim and sink).
   */
  interface Props {
    src: string
    name: string
    active?: boolean
    flip?: boolean
    class?: string
    tint?: string
  }
  let { src, name, active = true, flip = false, class: klass = '', tint }: Props = $props()

  // Keep the previous image to crossfade expression swaps (no pops).
  let shown = $state<{ src: string; key: number }[]>([])
  let key = 0
  $effect(() => {
    const s = src
    if (shown.at(-1)?.src === s) return
    shown = [...shown.slice(-1), { src: s, key: ++key }]
    const k = key
    setTimeout(() => { shown = shown.filter((x) => x.key >= k) }, 260)
  })
</script>

<figure class={cn('portrait relative select-none transition-transform duration-500 ease-out-expo', active ? 'is-active' : 'is-idle', klass)} aria-label={name}>
  <div class="breathe calm-keep relative h-full w-full" style={flip ? 'transform:scaleX(-1)' : ''}>
    {#each shown as s (s.key)}
      <img src={s.src} alt="" draggable="false" class="swap absolute inset-0 h-full w-full object-contain object-bottom" />
    {/each}
  </div>
  {#if tint}
    <div class="pointer-events-none absolute inset-0 mix-blend-color" style="background:{tint}; -webkit-mask-image:linear-gradient(transparent,#000 40%); mask-image:linear-gradient(transparent,#000 40%);"></div>
  {/if}
</figure>

<style>
  /* Filters live on the static <img> (rasterised once); only transforms animate above it. */
  .portrait img { filter: drop-shadow(0 30px 40px rgba(0, 0, 0, 0.55)); transition: filter 0.5s cubic-bezier(.16, 1, .3, 1); }
  .is-idle { transform: translateY(18px) scale(0.96); }
  .is-idle img { filter: brightness(0.42) saturate(0.7) drop-shadow(0 30px 40px rgba(0, 0, 0, 0.55)); }
  .is-active { transform: translateY(0) scale(1); }
  .breathe { animation: breathe 4.4s ease-in-out infinite; transform-origin: 50% 100%; }
  .swap { animation: swapIn 0.24s cubic-bezier(.16, 1, .3, 1) both; }
  @keyframes breathe { 0%, 100% { transform: translateY(0) scaleY(1); } 50% { transform: translateY(-3px) scaleY(1.007); } }
  @keyframes swapIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
</style>
