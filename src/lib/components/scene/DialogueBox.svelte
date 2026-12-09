<script module lang="ts">
  import type { IconName } from '$lib/components/icons/Icon.svelte'
  export interface Choice { id: string; label: string; icon: IconName; hint?: string; tone?: 'amber' | 'cyan' | 'coral' }
</script>

<script lang="ts">
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import Typewriter from './Typewriter.svelte'
  import { CAST, type CastId } from '$lib/data/assets'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  interface Props { speaker: CastId; text: string; choices?: Choice[]; onchoose?: (id: string) => void; onnext?: () => void }
  let { speaker, text, choices = [], onchoose, onnext }: Props = $props()
  let done = $state(false)
  let tw: Typewriter | undefined = $state()
  $effect(() => { text; done = false })
  const who = $derived(CAST[speaker])
  const toneCls = { amber: 'hover:shadow-glow-amber text-amber-300', cyan: 'hover:shadow-glow-cyan text-cyan-300', coral: 'hover:shadow-glow-coral text-coral-400' }

  function key(e: KeyboardEvent) {
    if (!done && (e.key === ' ' || e.key === 'Enter')) { tw?.skip(); return }
    const n = Number(e.key)
    if (done && n >= 1 && n <= choices.length) { sfx('click'); onchoose?.(choices[n - 1].id) }
    else if (done && !choices.length && (e.key === ' ' || e.key === 'Enter')) onnext?.()
  }
</script>

<svelte:window onkeydown={key} />

<div class="relative mx-auto w-[min(980px,calc(100vw-80px))]">
  <!-- name plate -->
  {#key speaker}
    <div class="chamfer-sm absolute -top-4 left-8 z-10 flex items-center gap-2 px-3.5 py-1.5" style="background:linear-gradient(180deg,{who.color},{who.color}cc);box-shadow:0 0 22px -4px {who.color}"
      in:fly={{ x: -16, duration: settings.calm ? 0 : 300, easing: cubicOut }}>
      <span class="font-display text-[13px] font-semibold text-ink-950">{who.name}</span>
      <span class="font-cond text-[10px] font-semibold uppercase tracking-hud text-ink-950/70">{who.role}</span>
    </div>
  {/key}
  <div class="chamfer glass glass-blur glass-noise relative px-8 pb-5 pt-7" role="button" tabindex="-1" onclick={() => (done ? !choices.length && onnext?.() : tw?.skip())} onkeydown={() => {}}>
    <div class="absolute inset-x-0 top-0 h-[2px] kente-band opacity-70"></div>
    <p class="min-h-[60px] text-[21px] leading-snug text-mist-50">
      <Typewriter bind:this={tw} {text} ondone={() => (done = true)} />
    </p>
    {#if choices.length}
      <div class="mt-4 flex gap-3 transition-opacity duration-300 {done ? 'opacity-100' : 'pointer-events-none opacity-0'}">
        {#each choices as c, i (c.id)}
          <button class="chamfer-sm group relative flex flex-1 items-center gap-3 bg-ink-800/80 px-4 py-3 text-left ring-1 ring-white/[.07] transition duration-200 hover:-translate-y-0.5 hover:bg-ink-700/90 {toneCls[c.tone ?? 'amber']}"
            onmouseenter={() => sfx('hover')} onclick={() => { sfx('click'); onchoose?.(c.id) }}>
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-ink-950/60 ring-1 ring-white/10"><Icon name={c.icon} size={19} accent="currentColor" /></span>
            <span class="min-w-0">
              <span class="block text-[15px] font-semibold text-mist-50">{c.label}</span>
              {#if c.hint}<span class="block font-cond text-[11px] uppercase tracking-hud opacity-80">{c.hint}</span>{/if}
            </span>
            <span class="ml-auto font-mono text-[11px] text-mist-400 ring-1 ring-white/10 rounded px-1.5 py-0.5">{i + 1}</span>
          </button>
        {/each}
      </div>
    {:else if done && onnext}
      <div class="absolute bottom-3 right-5 flex items-center gap-1 text-amber-300"><span class="hud-label !text-amber-300">Continue</span><Icon name="chevronRight" size={14} class="animate-pulse" /></div>
    {/if}
  </div>
</div>
