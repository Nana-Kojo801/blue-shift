<script lang="ts">
  import type { Snippet } from 'svelte'
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import { settings } from '$lib/state/settings.svelte'

  /**
   * Shared stage footer: left side shows live status; right side is the one primary action
   * (Check → Continue). After checking, a score strip slides in.
   */
  interface Props {
    status?: Snippet
    ready?: boolean
    checked?: boolean
    score?: number
    label?: string
    oncheck?: () => void
    oncontinue?: () => void
  }
  let { status, ready = true, checked = false, score = 0, label = 'Check', oncheck, oncontinue }: Props = $props()
  const tone = $derived(score >= 0.85 ? 'text-jade-300' : score >= 0.5 ? 'text-amber-300' : 'text-coral-400')
  const word = $derived(score >= 0.95 ? 'Flawless' : score >= 0.85 ? 'Strong' : score >= 0.5 ? 'Partly right' : 'Not yet')

  function key(e: KeyboardEvent) {
    if (e.key !== 'Enter' || (e.target as HTMLElement)?.tagName === 'INPUT') return
    if (checked) oncontinue?.()
    else if (ready) oncheck?.()
  }
</script>

<svelte:window onkeydown={key} />

<footer class="relative flex h-14 shrink-0 items-center gap-4 border-t border-white/5 bg-ink-950/50 px-4">
  <div class="min-w-0 flex-1">{#if status}{@render status()}{/if}</div>
  {#if checked}
    <div class="flex items-center gap-3" in:fly={{ x: 16, duration: settings.calm ? 0 : 380, easing: cubicOut }}>
      <div class="h-1.5 w-28 overflow-hidden rounded-full bg-ink-700"><div class="h-full origin-left rounded-full bg-current {tone} transition-transform duration-700" style="transform:scaleX({score})"></div></div>
      <span class="font-display text-[13px] {tone}">{word}</span>
    </div>
    <button class="btn-plate" onclick={oncontinue}>Continue <Icon name="arrowRight" size={14} /></button>
  {:else}
    <button class="btn-plate" disabled={!ready} onclick={oncheck}><Icon name="check" size={14} />{label}</button>
  {/if}
</footer>
