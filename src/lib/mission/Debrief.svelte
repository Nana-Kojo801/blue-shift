<script lang="ts">
  import { onMount } from 'svelte'
  import { fly, scale } from 'svelte/transition'
  import { cubicOut, backOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import Chip from '$lib/components/ui/Chip.svelte'
  import { CONCEPTS } from '$lib/data/concepts'
  import type { Mission, Grade, Evidence } from './types'
  import { router } from '$lib/state/router.svelte'
  import { nextMission } from '$lib/state/progress'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /**
   * Debrief: grade stamp, then at most three cards (what happened, the concept, the exam lens).
   * A strip of concept chips shows what you proved and what to review.
   */
  interface Props { mission: Mission; outcome: { grade: Grade; score: number; evidence: Evidence[]; xp: number; first: boolean }; onreplay: () => void }
  let { mission, outcome, onreplay }: Props = $props()
  let shown = $state(0)
  const tone: Record<Grade, string> = { S: '#FFC874', A: '#5FD39B', B: '#4FD1D9', C: '#F2A541', F: '#E8684A' }
  const word: Record<Grade, string> = { S: 'Outstanding', A: 'Sharp work', B: 'Solid', C: 'Scraped through', F: 'Not this time' }

  // One chip per concept: green if every piece of evidence for it was right.
  const chips = $derived.by(() => {
    const m = new Map<string, boolean>()
    for (const e of outcome.evidence) m.set(e.concept, (m.get(e.concept) ?? true) && e.ok)
    return [...m.entries()].filter(([c]) => CONCEPTS[c]).map(([c, ok]) => ({ c, ok }))
  })
  const next = nextMission(mission.id)

  onMount(() => {
    sfx(outcome.grade === 'F' ? 'fail' : 'success')
    const ts = mission.debrief.slice(0, 3).map((_, i) => setTimeout(() => { shown = i + 1; sfx('open') }, settings.calm ? 0 : 700 + i * 260))
    return () => ts.forEach(clearTimeout)
  })
</script>

<div class="absolute inset-0 z-30 overflow-y-auto bg-ink-950/75 backdrop-blur-[2px]">
  <div class="mx-auto flex min-h-full max-w-[1180px] flex-col gap-6 px-8 pb-10 pt-[120px]">
    <!-- grade -->
    <div class="flex items-center gap-6">
      <div class="relative grid h-32 w-32 shrink-0 place-items-center" in:scale={{ start: 1.8, duration: settings.calm ? 0 : 600, easing: backOut }}>
        <div class="absolute inset-0 rotate-[-8deg] rounded-md" style="box-shadow:inset 0 0 0 4px {tone[outcome.grade]}, 0 0 40px -6px {tone[outcome.grade]}"></div>
        <span class="font-display text-[72px] leading-none" style="color:{tone[outcome.grade]};text-shadow:0 0 24px {tone[outcome.grade]}88">{outcome.grade}</span>
      </div>
      <div in:fly={{ x: 20, duration: settings.calm ? 0 : 500, delay: 200, easing: cubicOut }}>
        <div class="hud-label !text-amber-300">Debrief · {mission.id}</div>
        <h2 class="font-display text-[28px] leading-tight text-mist-50">{word[outcome.grade]}</h2>
        <div class="mt-2 flex flex-wrap items-center gap-3 text-[13px] text-mist-200">
          <span class="font-mono num">{Math.round(outcome.score * 100)}%</span>
          <span class="flex items-center gap-1"><Icon name="bolt" size={14} class="text-amber-400" /><span class="font-mono num">+{outcome.xp}</span> XP</span>
          {#if !outcome.first}<Chip>Replay</Chip>{/if}
        </div>
      </div>
      <div class="ml-auto flex gap-2" in:fly={{ y: 10, duration: settings.calm ? 0 : 400, delay: 400 }}>
        <button class="btn-ghost" onclick={() => { sfx('click'); onreplay() }}><Icon name="reset" size={14} />Replay</button>
        <button class="btn-ghost" onclick={() => router.go('hub')}><Icon name="home" size={14} />Office</button>
        {#if next && outcome.grade !== 'F'}<button class="btn-plate" onclick={() => router.go('mission', next)}>Next <Icon name="arrowRight" size={14} /></button>{/if}
      </div>
    </div>

    <!-- cards -->
    <div class="grid gap-4 md:grid-cols-3">
      {#each mission.debrief.slice(0, 3) as card, i}
        {#if shown > i}
          {@const c = CONCEPTS[card.concept]}
          <article class="chamfer glass glass-noise relative flex flex-col gap-3 p-5" in:fly={{ y: 30, duration: settings.calm ? 0 : 520, easing: cubicOut }}>
            <div class="absolute inset-x-0 top-0 h-[2px] kente-band opacity-70"></div>
            <div class="flex items-center gap-2">
              <span class="grid h-9 w-9 place-items-center rounded-sm bg-ink-950/60 text-amber-300 ring-1 ring-white/10"><Icon name={card.icon ?? 'bulb'} size={18} accent="currentColor" /></span>
              <div class="min-w-0">
                <div class="font-display text-[15px] leading-tight text-mist-50">{c?.term ?? card.concept}</div>
                {#if c?.full}<div class="truncate text-[11.5px] text-mist-300">{c.full}</div>{/if}
              </div>
            </div>
            <p class="text-[15px] leading-snug text-mist-100">{card.line}</p>
            <div class="mt-auto rounded-sm bg-amber-400/[.07] p-3 ring-1 ring-amber-400/20">
              <div class="hud-label mb-1 flex items-center gap-1.5 !text-amber-300"><Icon name="target" size={12} />Exam lens</div>
              <p class="text-[13px] leading-snug text-amber-50/90">{card.lens}</p>
            </div>
            {#if card.confused}<p class="flex items-start gap-1.5 text-[12px] leading-snug text-mist-300"><Icon name="warn" size={13} class="mt-0.5 shrink-0 text-coral-400" />Not to be confused with: {card.confused}</p>{/if}
            {#if c}<div class="flex gap-1">{#each c.obj as o}<span class="rounded-sm bg-ink-950/60 px-1.5 py-0.5 font-mono text-[10px] text-mist-300 ring-1 ring-white/10">{o}</span>{/each}</div>{/if}
          </article>
        {/if}
      {/each}
    </div>

    <!-- concept chips -->
    {#if chips.length}
      <div in:fly={{ y: 10, duration: settings.calm ? 0 : 400, delay: 1300 }}>
        <div class="hud-label mb-2">Concepts in play · added to your Codex</div>
        <div class="flex flex-wrap gap-1.5">
          {#each chips as ch}
            <span class="inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-[12.5px] ring-1 {ch.ok ? 'bg-jade-500/10 text-jade-200 ring-jade-400/30' : 'bg-coral-500/10 text-coral-200 ring-coral-500/30'}">
              <Icon name={ch.ok ? 'check' : 'reset'} size={12} />{CONCEPTS[ch.c].term}
            </span>
          {/each}
        </div>
        {#if chips.some((c) => !c.ok)}<p class="mt-2 text-[12px] text-mist-300">Red ones come back as Quick Calls on the hub.</p>{/if}
      </div>
    {/if}
  </div>
</div>
