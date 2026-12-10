<script lang="ts">
  import { onMount } from 'svelte'
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import Chip from '$lib/components/ui/Chip.svelte'
  import { CONCEPTS, conceptsFor } from '$lib/data/concepts'
  import { DOMAINS, OBJECTIVES } from '$lib/data/objectives'
  import { quickCall, type Q } from '$lib/data/questions'
  import { save, masteryOf, levelOf, LEVELS } from '$lib/state/save.svelte'
  import { router } from '$lib/state/router.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx, music } from '$lib/audio/audio'

  /**
   * Clearance: five domain rings filled by mastery, and every objective as a bar.
   * Quick Calls (#/clearance/calls) run a short spaced-review session: due concepts first.
   */
  const objMastery = (o: string) => {
    const cs = conceptsFor(o).filter((c) => c.obj[0] === o)
    return cs.length ? cs.reduce((s, c) => s + masteryOf(save.data.concepts[c.id]), 0) / cs.length : 0
  }
  const domMastery = (d: string) => {
    const os = Object.keys(OBJECTIVES).filter((o) => o.startsWith(d))
    return os.reduce((s, o) => s + objMastery(o), 0) / os.length
  }
  const overall = $derived(DOMAINS.reduce((s, d) => s + domMastery(d.id) * d.weight, 0) / 100)

  // ---------- Quick Calls ----------
  let calls = $state<Q[]>([])
  let ci = $state(0)
  let pick = $state<number | null>(null)
  let right = $state(0)
  const inCalls = $derived(router.current.param === 'calls')
  onMount(() => {
    music('hub')
    if (!inCalls) return
    let ids = save.due()
    // Nothing due? Drill the weakest concepts you have met.
    if (ids.length < 5) ids = [...new Set([...ids, ...save.data.codex.slice().sort((a, b) => masteryOf(save.data.concepts[a]) - masteryOf(save.data.concepts[b]))])]
    calls = ids.filter((id) => CONCEPTS[id]).slice(0, 8).map((id, i) => quickCall(id, Date.now() + i * 104729))
  })
  function answer(n: number) {
    if (pick !== null) return
    pick = n
    const q = calls[ci]
    const ok = n === q.answer
    if (ok) right++
    save.evidence([{ concept: q.concept, ok }])
    save.data.stats.quickCalls++
    sfx(ok ? 'success' : 'deny')
  }
  function next() { pick = null; ci++; if (ci >= calls.length) sfx('success') }
  function key(e: KeyboardEvent) {
    if (!inCalls || ci >= calls.length) return
    const n = Number(e.key)
    if (n >= 1 && n <= 4) answer(n - 1)
    else if (pick !== null && e.key === 'Enter') next()
  }
  const R = 46, C = 2 * Math.PI * R
</script>

<svelte:window onkeydown={key} />

<div class="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_10%,#0F2A33,#060A14)]"></div>

{#if inCalls}
  <div class="absolute inset-x-0 bottom-0 top-[70px] z-10 grid place-items-center px-8 pb-8">
    {#if !calls.length}
      <div class="text-center"><p class="text-mist-200">Nothing to review yet. Play a mission first.</p><button class="btn-plate mt-4" onclick={() => router.go('hub')}>Back to the office</button></div>
    {:else if ci < calls.length}
      {@const q = calls[ci]}
      {#key ci}
        <div class="w-[min(760px,92vw)]" in:fly={{ x: 40, duration: settings.calm ? 0 : 380, easing: cubicOut }}>
          <div class="mb-4 flex items-center gap-3">
            <span class="grid h-10 w-10 place-items-center rounded-full bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/40"><Icon name="phone" size={18} /></span>
            <div><div class="hud-label !text-amber-300">Quick Call {ci + 1} of {calls.length}</div><div class="text-[12px] text-mist-400">{CONCEPTS[q.concept]?.obj.join(' · ')}</div></div>
            <div class="ml-auto flex gap-1">{#each calls as _, k}<span class="h-1.5 w-6 rounded-full {k < ci ? 'bg-amber-400' : k === ci ? 'bg-amber-300 animate-pulse' : 'bg-ink-600'}"></span>{/each}</div>
          </div>
          <div class="chamfer glass glass-blur glass-noise p-6">
            <p class="text-[19px] leading-snug text-mist-50">{q.text}</p>
            <div class="mt-5 grid gap-2">
              {#each q.options as o, n}
                <button class="tile !py-3 {pick === null ? '' : n === q.answer ? 'is-ok' : n === pick ? 'is-bad' : 'opacity-45'}" onclick={() => answer(n)}>
                  <span class="grid h-6 w-6 shrink-0 place-items-center rounded-sm bg-ink-950/60 font-mono text-[11px] text-mist-300 ring-1 ring-white/10">{n + 1}</span><span class="flex-1">{o}</span>
                </button>
              {/each}
            </div>
            {#if pick !== null}
              <div class="mt-4 flex items-start gap-3" in:fly={{ y: 8, duration: settings.calm ? 0 : 240 }}>
                <p class="flex flex-1 items-start gap-2 text-[14px] leading-snug text-mist-200"><Icon name="bulb" size={15} class="mt-0.5 text-amber-400" />{q.why}</p>
                <button class="btn-plate" onclick={next}>Next <Icon name="arrowRight" size={14} /></button>
              </div>
            {/if}
          </div>
        </div>
      {/key}
    {:else}
      <div class="chamfer glass glass-blur p-8 text-center" in:fly={{ y: 20, duration: settings.calm ? 0 : 400 }}>
        <div class="font-display text-[48px] text-amber-300">{right}/{calls.length}</div>
        <p class="mt-1 text-mist-200">Right answers climb the ladder: back in 1, 3, 7, 14 and 30 days.<br />Misses come back today.</p>
        <div class="mt-5 flex justify-center gap-2">
          <button class="btn-ghost" onclick={() => router.go('clearance')}>See Clearance</button>
          <button class="btn-plate" onclick={() => router.go('hub')}>Back to the office</button>
        </div>
      </div>
    {/if}
  </div>
{:else}
  <div class="no-scrollbar absolute inset-x-0 bottom-0 top-[70px] z-10 overflow-y-auto px-8 pb-10">
    <div class="flex items-end gap-6 pb-6">
      <div><div class="hud-label !text-amber-300">Clearance</div><h1 class="font-display text-[26px] text-mist-50">{Math.round(overall)}% <span class="text-mist-400">exam-weighted mastery</span></h1></div>
      <button class="btn-plate ml-auto" onclick={() => router.go('clearance', 'calls')}><Icon name="phone" size={14} />Quick Calls{save.due().length ? ` · ${save.due().length} due` : ''}</button>
    </div>
    <div class="grid grid-cols-5 gap-4">
      {#each DOMAINS as d, i}
        {@const m = domMastery(d.id)}
        <div class="chamfer glass flex flex-col items-center p-4 text-center" in:fly={{ y: 16, duration: settings.calm ? 0 : 500, delay: i * 70, easing: cubicOut }}>
          <svg viewBox="0 0 110 110" class="h-28 w-28 -rotate-90">
            <circle cx="55" cy="55" r={R} fill="none" stroke="#18263F" stroke-width="9" />
            <circle cx="55" cy="55" r={R} fill="none" stroke={d.color} stroke-width="9" stroke-linecap="round" stroke-dasharray={C} stroke-dashoffset={C * (1 - m / 100)} style="filter:drop-shadow(0 0 6px {d.color});transition:stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)" />
          </svg>
          <div class="-mt-[74px] mb-10 font-display text-[22px] text-mist-50 num">{Math.round(m)}%</div>
          <div class="font-mono text-[11px]" style="color:{d.color}">Domain {d.id} · {d.weight}%</div>
          <div class="text-[13px] leading-tight text-mist-100">{d.name}</div>
        </div>
      {/each}
    </div>
    <div class="mt-8 grid gap-x-8 gap-y-1.5 md:grid-cols-2">
      {#each Object.entries(OBJECTIVES) as [o, t]}
        {@const m = objMastery(o)}
        {@const d = DOMAINS.find((x) => x.id === o[0])!}
        <div class="flex items-center gap-3 rounded-sm px-2 py-1.5 hover:bg-white/[.03]">
          <span class="w-8 font-mono text-[12px]" style="color:{d.color}">{o}</span>
          <span class="w-[46%] truncate text-[13px] text-mist-100">{t}</span>
          <span class="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-700"><span class="block h-full origin-left rounded-full" style="background:{d.color};transform:scaleX({m / 100})"></span></span>
          <span class="w-20 text-right font-cond text-[10.5px] uppercase tracking-hud text-mist-300">{LEVELS[levelOf(m)]}</span>
        </div>
      {/each}
    </div>
    <p class="mt-6 text-[12px] text-mist-400">Mastery rises with right answers in missions and Quick Calls, and fades slowly if you stop reviewing. <Chip tone="mist">Unseen → Introduced → Practiced → Solid → Mastered</Chip></p>
  </div>
{/if}
