<script lang="ts">
  import type { Snippet } from 'svelte'
  import { onMount } from 'svelte'
  import { gsap } from 'gsap'
  import Icon, { type IconName } from '$lib/components/icons/Icon.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'
  import { cn } from '$lib/utils'

  interface Props {
    title: string
    subtitle?: string
    icon: IconName
    accent?: 'cyan' | 'amber' | 'coral'
    class?: string
    status?: Snippet
    children: Snippet
    onclose?: () => void
  }
  let { title, subtitle, icon, accent = 'cyan', class: klass = '', status, children, onclose }: Props = $props()
  let el: HTMLElement
  const accentText = $derived({ cyan: 'text-cyan-400', amber: 'text-amber-400', coral: 'text-coral-500' }[accent])

  onMount(() => {
    sfx('open')
    if (settings.calm) return
    gsap.fromTo(el, { opacity: 0, scale: 0.94, y: 18 }, { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'expo.out', delay: 0.15 })
    gsap.fromTo(el.querySelector('.win-body'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'expo.out', delay: 0.3 })
  })
</script>

<section bind:this={el} class={cn('chamfer glass glass-blur relative flex flex-col overflow-hidden', klass)} style="transform-origin:50% 60%">
  <!-- Title bar: brushed metal, app glyph, status lamps -->
  <header class="metal relative z-10 flex h-10 shrink-0 items-center gap-3 px-3">
    <span class={cn('grid h-6 w-6 place-items-center rounded-sm bg-ink-950/60 ring-1 ring-white/5', accentText)}>
      <Icon name={icon} size={15} accent="currentColor" />
    </span>
    <div class="flex min-w-0 items-baseline gap-2">
      <h2 class="font-display text-[13px] font-medium tracking-wide text-mist-50">{title}</h2>
      {#if subtitle}<span class="hud-label truncate">{subtitle}</span>{/if}
    </div>
    <div class="ml-auto flex items-center gap-3">
      {#if status}{@render status()}{/if}
      <div class="flex items-center gap-1.5" aria-hidden="true">
        <span class="h-2 w-2 rounded-full bg-jade-400 shadow-[0_0_6px_#5FD39B]"></span>
        <span class="h-2 w-2 rounded-full bg-amber-400/70"></span>
        <span class="h-2 w-2 rounded-full bg-ink-500"></span>
      </div>
      {#if onclose}
        <button class="grid h-7 w-7 place-items-center rounded-sm text-mist-400 transition hover:bg-coral-500/15 hover:text-coral-400" onclick={() => { sfx('close'); onclose?.() }} aria-label="Close">
          <Icon name="close" size={14} />
        </button>
      {/if}
    </div>
    <div class="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent"></div>
  </header>
  <div class="win-body relative min-h-0 flex-1">
    {@render children()}
  </div>
</section>
