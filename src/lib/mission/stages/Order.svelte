<script lang="ts">
  import { flip } from 'svelte/animate'
  import { fly } from 'svelte/transition'
  import Icon from '$lib/components/icons/Icon.svelte'
  import StageFoot from '../StageFoot.svelte'
  import { shuffle } from '../grade'
  import type { OrderStage, StageResult } from '../types'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /** Order: arrange the steps. Drag a card, or use its arrows. Scored on correct neighbours. */
  let { stage, onfinish }: { stage: OrderStage; onfinish: (r: StageResult) => void } = $props()
  const truth = stage.steps.map((s) => s.id)
  let list = $state(reshuffle())
  let checked = $state(false)
  let result = $state<StageResult | null>(null)
  let dragId = $state<string | null>(null)

  function reshuffle() {
    let l = shuffle(stage.steps)
    // Never hand the player the answer.
    for (let t = 0; t < 5 && l.every((s, i) => s.id === truth[i]); t++) l = shuffle(stage.steps)
    return l
  }
  function move(i: number, d: number) {
    const j = i + d
    if (checked || j < 0 || j >= list.length) return
    const l = list.slice()
    ;[l[i], l[j]] = [l[j], l[i]]
    list = l
    sfx('place')
  }
  function dropOn(targetId: string) {
    if (!dragId || dragId === targetId || checked) return
    const l = list.slice()
    const from = l.findIndex((s) => s.id === dragId)
    const to = l.findIndex((s) => s.id === targetId)
    const [it] = l.splice(from, 1)
    l.splice(to, 0, it)
    list = l
    sfx('place')
  }
  function check() {
    let pairs = 0
    for (let i = 0; i < list.length - 1; i++) if (truth.indexOf(list[i + 1].id) === truth.indexOf(list[i].id) + 1) pairs++
    const exact = list.filter((s, i) => s.id === truth[i]).length
    const score = Math.max(pairs / (list.length - 1), exact / list.length)
    result = { score, evidence: [{ concept: stage.concept, ok: score >= 0.8 }], notes: [] }
    checked = true
    sfx(score >= 0.85 ? 'success' : score >= 0.5 ? 'notify' : 'deny')
  }
</script>

<div class="flex h-full flex-col">
  <div class="no-scrollbar relative flex min-h-0 flex-1 gap-6 overflow-y-auto p-6">
    <ol class="mx-auto flex w-full max-w-[720px] flex-col gap-2">
      {#each list as s, i (s.id)}
        {@const ok = checked && s.id === truth[i]}
        <li animate:flip={{ duration: settings.calm ? 0 : 260 }} class="flex items-center gap-3"
          ondragover={(e) => e.preventDefault()} ondrop={(e) => { e.preventDefault(); dropOn(s.id) }}>
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-sm font-mono text-sm ring-1 {checked ? (ok ? 'bg-jade-500/15 text-jade-300 ring-jade-400/40' : 'bg-coral-500/10 text-coral-400 ring-coral-500/40') : 'bg-ink-950/60 text-amber-300 ring-white/10'}">{i + 1}</span>
          <div class="tile flex-1 cursor-grab {checked ? (ok ? 'is-ok' : 'is-bad') : ''} {dragId === s.id ? 'opacity-50' : ''}" draggable={!checked} role="listitem"
            ondragstart={() => (dragId = s.id)} ondragend={() => (dragId = null)}>
            <Icon name="grip" size={15} class="text-mist-400" />
            {#if s.icon}<Icon name={s.icon} size={18} class="text-amber-300" accent="currentColor" />{/if}
            <span class="min-w-0 flex-1"><span class="block">{s.text}</span>{#if s.sub}<span class="hud-label block !text-[10px]">{s.sub}</span>{/if}</span>
            {#if checked && !ok}<span class="font-mono text-[11px] text-coral-400">→ {truth.indexOf(s.id) + 1}</span>{/if}
            {#if !checked}
              <span class="flex flex-col">
                <button class="text-mist-400 hover:text-amber-300 disabled:opacity-20" disabled={i === 0} aria-label="Move up" onclick={() => move(i, -1)}><Icon name="chevronDown" size={14} class="rotate-180" /></button>
                <button class="text-mist-400 hover:text-amber-300 disabled:opacity-20" disabled={i === list.length - 1} aria-label="Move down" onclick={() => move(i, 1)}><Icon name="chevronDown" size={14} /></button>
              </span>
            {/if}
          </div>
        </li>
      {/each}
      {#if checked && stage.why}
        <p class="mt-2 flex items-start gap-2 text-[13px] text-mist-200" in:fly={{ y: 8, duration: settings.calm ? 0 : 300 }}><Icon name="bulb" size={14} class="mt-0.5 text-amber-400" />{stage.why}</p>
      {/if}
    </ol>
  </div>
  <StageFoot {checked} score={result?.score ?? 0} oncheck={check} oncontinue={() => result && onfinish(result)} label="Lock order">
    {#snippet status()}<span class="hud-label">Drag to reorder · or use the arrows</span>{/snippet}
  </StageFoot>
</div>
