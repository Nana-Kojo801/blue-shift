<script lang="ts">
  import { onMount } from 'svelte'
  import { flip } from 'svelte/animate'
  import { fly, scale } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import StageFoot from '../StageFoot.svelte'
  import { shuffle, tally } from '../grade'
  import type { SortStage, StageResult } from '../types'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /**
   * Sort: drag (or click, then click a bin, or press 1–4) each card into the right bin.
   * Conveyor mode: cards arrive one at a time on a moving belt; miss one and it counts wrong.
   */
  let { stage, onfinish }: { stage: SortStage; onfinish: (r: StageResult) => void } = $props()
  const TONE: Record<string, string> = { cyan: '#4FD1D9', amber: '#F2A541', coral: '#E8684A', jade: '#5FD39B', alarm: '#FF3B4E', mist: '#A3B4CC' }
  const items = shuffle(stage.items)
  let placed = $state<Record<string, string>>({})
  let picked = $state<string | null>(null)
  let checked = $state(false)
  let result = $state<StageResult | null>(null)
  let over = $state<string | null>(null)
  let flash = $state<Record<string, 'ok' | 'bad'>>({})

  const pool = $derived(items.filter((i) => !placed[i.id]))
  const inBin = (b: string) => items.filter((i) => placed[i.id] === b)

  // ---------- conveyor ----------
  const BELT_MS = (stage.timer ?? 7) * 1000 * (settings.data.relaxedTimers ? 1.5 : 1)
  let beltIdx = $state(0)
  let beltKey = $state(0)
  const current = $derived(stage.conveyor ? items[beltIdx] : null)
  let beltTimer: ReturnType<typeof setTimeout> | undefined
  function armBelt() {
    clearTimeout(beltTimer)
    if (!stage.conveyor || beltIdx >= items.length) return
    beltTimer = setTimeout(() => { if (current) drop(current.id, '__missed') }, BELT_MS)
  }
  onMount(() => { armBelt(); return () => clearTimeout(beltTimer) })

  function drop(id: string, bin: string) {
    if (checked) return
    placed[id] = bin
    picked = null
    if (stage.conveyor) {
      // Conveyor gives instant feedback: it is a reflex drill.
      const it = items.find((i) => i.id === id)!
      const ok = it.bin === bin
      flash[id] = ok ? 'ok' : 'bad'
      sfx(ok ? 'success' : 'deny')
      beltIdx++
      beltKey++
      if (beltIdx >= items.length) setTimeout(check, 500)
      else armBelt()
    } else sfx('place')
  }
  function check() {
    const marks = items.map((i) => ({ concept: i.concept, ok: placed[i.id] === i.bin }))
    result = tally(marks)
    checked = true
    sfx(result.score >= 0.85 ? 'success' : result.score >= 0.5 ? 'notify' : 'deny')
  }
  function key(e: KeyboardEvent) {
    const n = Number(e.key)
    if (!(n >= 1 && n <= stage.bins.length)) return
    const id = stage.conveyor ? current?.id : picked
    if (id) drop(id, stage.bins[n - 1].id)
  }
  const why = $derived(checked ? items.filter((i) => placed[i.id] !== i.bin && i.why).slice(0, 3) : [])
</script>

<svelte:window onkeydown={key} />

<div class="flex h-full flex-col">
  <div class="relative flex min-h-0 flex-1 flex-col gap-4 p-5">
    {#if stage.conveyor}
      <!-- belt -->
      <div class="relative h-28 shrink-0 overflow-hidden rounded-sm bg-ink-950/70 ring-1 ring-white/5">
        <div class="belt absolute inset-0 opacity-40"></div>
        <div class="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-coral-500/25 to-transparent"></div>
        {#if current}
          {#key beltKey}
            <div class="ride absolute inset-0 flex items-center" style="--dur:{BELT_MS}ms">
              <div class="tile is-picked min-w-[260px] max-w-[420px] -translate-x-full text-[15px]">
                {#if current.icon}<Icon name={current.icon} size={18} class="text-amber-300" />{/if}{current.text}
              </div>
            </div>
          {/key}
        {:else}
          <div class="grid h-full place-items-center text-mist-300">Belt clear</div>
        {/if}
        <div class="absolute bottom-1.5 right-3 font-mono text-[11px] text-mist-400">{Math.min(beltIdx + 1, items.length)} / {items.length}</div>
      </div>
    {:else}
      <!-- pool -->
      <div class="flex min-h-[64px] flex-wrap content-start gap-2">
        {#each pool as it (it.id)}
          <button class="tile {picked === it.id ? 'is-picked' : ''} cursor-grab active:cursor-grabbing" draggable="true"
            animate:flip={{ duration: 250 }} out:scale={{ duration: settings.calm ? 0 : 160, start: 0.9 }}
            ondragstart={(e) => { e.dataTransfer?.setData('text/plain', it.id); picked = it.id }}
            onclick={() => { picked = picked === it.id ? null : it.id; sfx('click') }}>
            {#if it.icon}<Icon name={it.icon} size={16} class="text-amber-300" />{/if}{it.text}
          </button>
        {/each}
        {#if !pool.length && !checked}<p class="py-4 text-sm text-mist-300">All placed. Check when ready.</p>{/if}
      </div>
    {/if}

    <!-- bins -->
    <div class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-3" style="grid-template-columns:repeat({stage.bins.length},minmax(0,1fr))">
      {#each stage.bins as b, bi (b.id)}
        {@const c = TONE[b.tone ?? 'cyan']}
        <div class="chamfer relative flex min-h-0 flex-col overflow-hidden bg-ink-900/70 ring-1 transition {over === b.id ? 'ring-amber-400/70' : 'ring-white/[.06]'} {picked || current ? 'cursor-pointer hover:bg-ink-800/80' : ''}"
          role="button" tabindex="0"
          ondragover={(e) => { e.preventDefault(); over = b.id }} ondragleave={() => (over = null)}
          ondrop={(e) => { e.preventDefault(); over = null; const id = e.dataTransfer?.getData('text/plain'); if (id) drop(id, b.id) }}
          onclick={() => { const id = stage.conveyor ? current?.id : picked; if (id) drop(id, b.id) }}
          onkeydown={(e) => { if (e.key === 'Enter' && picked) drop(picked, b.id) }}>
          <div class="absolute inset-x-0 top-0 h-[3px]" style="background:{c};box-shadow:0 0 12px {c}"></div>
          <div class="flex items-center gap-2 px-3 pb-2 pt-3">
            {#if b.icon}<span style="color:{c}"><Icon name={b.icon} size={18} accent="currentColor" /></span>{/if}
            <div class="min-w-0">
              <div class="font-display text-[13px] text-mist-50">{b.label}</div>
              {#if b.sub}<div class="hud-label !text-[10px]">{b.sub}</div>{/if}
            </div>
            <span class="ml-auto font-mono text-[10px] text-mist-400 ring-1 ring-white/10 rounded px-1.5">{bi + 1}</span>
          </div>
          <div class="no-scrollbar flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-2 pb-2">
            {#each inBin(b.id) as it (it.id)}
              {@const state = checked || stage.conveyor ? (it.bin === b.id ? 'is-ok' : 'is-bad') : ''}
              <div class="tile !py-2 !text-[13px] {state}" in:fly={{ y: -10, duration: settings.calm ? 0 : 260, easing: cubicOut }} animate:flip={{ duration: 200 }}>
                {#if checked || stage.conveyor}<Icon name={it.bin === b.id ? 'check' : 'close'} size={14} class={it.bin === b.id ? 'text-jade-400' : 'text-coral-400'} />{/if}
                <span class="min-w-0 flex-1">{it.text}</span>
                {#if !checked && !stage.conveyor}<button class="text-mist-400 hover:text-mist-50" aria-label="Return card" onclick={(e) => { e.stopPropagation(); delete placed[it.id] }}><Icon name="close" size={12} /></button>{/if}
              </div>
            {/each}
          </div>
        </div>
      {/each}
    </div>

    {#if why.length}
      <div class="grid shrink-0 gap-1.5" in:fly={{ y: 10, duration: settings.calm ? 0 : 300 }}>
        {#each why as w}
          <div class="flex items-start gap-2 text-[13px] text-mist-200"><Icon name="bulb" size={14} class="mt-0.5 text-amber-400" /><span><b class="text-mist-50">{w.text}</b> → {stage.bins.find((b) => b.id === w.bin)?.label}. {w.why}</span></div>
        {/each}
      </div>
    {/if}
  </div>

  <StageFoot ready={!stage.conveyor && !pool.length} {checked} score={result?.score ?? 0} oncheck={check} oncontinue={() => result && onfinish(result)}>
    {#snippet status()}
      <span class="hud-label">{stage.conveyor ? 'Press 1–' + stage.bins.length + ' or click a bin' : `${items.length - pool.length} / ${items.length} placed · drag, or click then press 1–${stage.bins.length}`}</span>
    {/snippet}
  </StageFoot>
</div>

<style>
  .belt { background: repeating-linear-gradient(90deg, transparent 0 38px, rgba(255, 255, 255, 0.08) 38px 40px); animation: belt 1.2s linear infinite; }
  @keyframes belt { to { transform: translateX(40px); } }
  .ride { animation: ride var(--dur) linear forwards; will-change: transform; }
  @keyframes ride { from { transform: translateX(8%); } to { transform: translateX(100%); } }
</style>
