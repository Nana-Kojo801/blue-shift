<script lang="ts">
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import StageFoot from '../StageFoot.svelte'
  import { tally } from '../grade'
  import type { ToggleStage, StageResult } from '../types'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /**
   * Toggles: harden a system by flipping switches, then run the probe. Each probe fires at the
   * system in turn and either bounces off (green) or lands (red), so the result is visible.
   */
  let { stage, onfinish }: { stage: ToggleStage; onfinish: (r: StageResult) => void } = $props()
  let on = $state<Record<string, boolean>>(Object.fromEntries(stage.toggles.map((t) => [t.id, t.on])))
  let probing = $state(-1)
  let checked = $state(false)
  let result = $state<StageResult | null>(null)
  const changed = $derived(stage.toggles.filter((t) => on[t.id] !== t.on).length)

  function flipT(id: string) { if (probing >= 0 || checked) return; on[id] = !on[id]; sfx('toggle') }
  async function run() {
    for (let i = 0; i < stage.toggles.length; i++) {
      probing = i
      const t = stage.toggles[i]
      sfx(on[t.id] === t.should ? 'deny' : 'alert')
      await new Promise((r) => setTimeout(r, settings.calm ? 120 : 520))
    }
    result = tally(stage.toggles.map((t) => ({ concept: t.concept, ok: on[t.id] === t.should })))
    checked = true
    sfx(result.score >= 0.85 ? 'success' : 'notify')
  }
</script>

<div class="flex h-full flex-col">
  <div class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] grid-cols-[1fr_380px] gap-px bg-ink-950/50">
    <div class="no-scrollbar grid content-start gap-2 overflow-y-auto bg-ink-900/55 p-5 sm:grid-cols-2">
      {#each stage.toggles as t, i (t.id)}
        {@const res = checked || probing >= i ? (on[t.id] === t.should ? 'ok' : 'bad') : null}
        <button class="tile !items-start !gap-3 !p-3.5 {res === 'ok' ? 'is-ok' : res === 'bad' ? 'is-bad' : ''}" onclick={() => flipT(t.id)}>
          <span class="mt-0.5 text-amber-300"><Icon name={t.icon} size={20} accent="currentColor" /></span>
          <span class="min-w-0 flex-1">
            <span class="block text-[14px] font-semibold">{t.label}</span>
            {#if checked && on[t.id] !== t.should}<span class="mt-1 block text-[12.5px] leading-snug text-coral-300" in:fly={{ y: 6, duration: settings.calm ? 0 : 250 }}>{t.why}</span>
            {:else if checked}<span class="mt-1 block text-[12px] leading-snug text-mist-300">{t.why}</span>{/if}
          </span>
          <span class="relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition {on[t.id] ? 'bg-jade-500/80 shadow-[0_0_12px_-2px_#5FD39B]' : 'bg-ink-600'}">
            <span class="absolute top-0.5 h-5 w-5 rounded-full bg-mist-50 shadow transition-transform duration-200 {on[t.id] ? 'translate-x-[22px]' : 'translate-x-0.5'}"></span>
          </span>
        </button>
      {/each}
    </div>

    <!-- probe console: the target with probes bouncing off or getting through -->
    <div class="relative flex flex-col overflow-hidden bg-ink-950/70 p-5">
      <div class="relative mx-auto mt-4 grid h-44 w-44 place-items-center">
        <div class="absolute inset-0 rounded-full ring-1 ring-cyan-400/20"></div>
        <div class="absolute inset-4 rounded-full ring-1 ring-cyan-400/10"></div>
        <div class="shield absolute inset-2 rounded-full transition-opacity duration-500" style="opacity:{0.15 + 0.85 * (stage.toggles.filter((t) => on[t.id] === t.should).length / stage.toggles.length)}"></div>
        <div class="relative grid h-20 w-20 place-items-center rounded-full bg-ink-800 ring-1 ring-white/10 text-cyan-300"><Icon name={stage.target.icon} size={36} accent="currentColor" /></div>
        {#if probing >= 0 && probing < stage.toggles.length && !checked}
          {@const t = stage.toggles[probing]}
          {#key probing}<span class="probe {on[t.id] === t.should ? 'bounce' : 'land'}"></span>{/key}
        {/if}
      </div>
      <div class="mt-3 text-center font-display text-[13px] text-mist-50">{stage.target.name}</div>
      <div class="no-scrollbar mt-4 min-h-0 flex-1 space-y-1 overflow-y-auto font-mono text-[11.5px]">
        {#each stage.toggles.slice(0, probing + 1) as t (t.id)}
          <div class="flex gap-2" in:fly={{ x: -8, duration: settings.calm ? 0 : 200, easing: cubicOut }}>
            <span class={on[t.id] === t.should ? 'text-jade-400' : 'text-alarm-400'}>{on[t.id] === t.should ? 'BLOCKED' : 'LANDED '}</span>
            <span class="truncate text-mist-300">{t.probe}</span>
          </div>
        {/each}
      </div>
    </div>
  </div>
  <StageFoot ready={probing < 0} {checked} score={result?.score ?? 0} oncheck={run} oncontinue={() => result && onfinish(result)} label="Run probe">
    {#snippet status()}<span class="hud-label">{changed} setting{changed === 1 ? '' : 's'} changed · flip what is wrong, then probe</span>{/snippet}
  </StageFoot>
</div>

<style>
  .shield { background: radial-gradient(circle, transparent 55%, rgba(79, 209, 217, 0.35) 70%, transparent 72%); }
  .probe { position: absolute; left: -10%; top: 50%; width: 12px; height: 12px; border-radius: 9999px; background: #ff3b4e; box-shadow: 0 0 12px #ff3b4e; }
  .bounce { animation: bounce 0.5s cubic-bezier(.3, .7, .4, 1) forwards; }
  .land { animation: land 0.5s cubic-bezier(.3, .7, .4, 1) forwards; }
  @keyframes bounce { 0% { transform: translate(0, -50%); } 60% { transform: translate(60px, -50%) scale(1.3); } 100% { transform: translate(-20px, -120%); opacity: 0; } }
  @keyframes land { 0% { transform: translate(0, -50%); } 100% { transform: translate(100px, -50%) scale(2); opacity: 0.2; } }
</style>
