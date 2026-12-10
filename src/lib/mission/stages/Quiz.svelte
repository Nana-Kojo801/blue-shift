<script lang="ts">
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import StageFoot from '../StageFoot.svelte'
  import type { QuizStage, StageResult, Evidence } from '../types'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'
  import { shuffleOptions } from '../grade'

  /** Quiz: rapid scenario calls, one at a time. Instant feedback, one line of why. Keys 1–4. */
  let { stage, onfinish }: { stage: QuizStage; onfinish: (r: StageResult) => void } = $props()
  let i = $state(0)
  let pick = $state<number | null>(null)
  let ev: Evidence[] = []
  let done = $state(false)
  let result = $state<StageResult | null>(null)
  // Options shuffled once per stage mount (the runner keys stages, so this is stable).
  const questions = stage.questions.map((x) => shuffleOptions(x))
  const q = $derived(questions[i])

  function answer(n: number) {
    if (pick !== null || done) return
    pick = n
    const ok = n === q.answer
    ev.push({ concept: q.concept, ok })
    sfx(ok ? 'success' : 'deny')
  }
  function next() {
    if (i < questions.length - 1) { i++; pick = null; return }
    result = { score: ev.filter((e) => e.ok).length / ev.length, evidence: ev, notes: [] }
    done = true
    onfinish(result)
  }
  function key(e: KeyboardEvent) {
    const n = Number(e.key)
    if (n >= 1 && n <= q.options.length) answer(n - 1)
  }
</script>

<svelte:window onkeydown={key} />

<div class="flex h-full flex-col">
  <div class="no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto p-8">
    <div class="mb-6 flex gap-1.5">
      {#each stage.questions as _, k}<span class="h-1.5 w-8 rounded-full {k < i ? (ev[k]?.ok ? 'bg-jade-400' : 'bg-coral-500') : k === i ? 'bg-amber-300' : 'bg-ink-600'}"></span>{/each}
    </div>
    {#key i}
      <div class="w-full max-w-[760px]" in:fly={{ x: 30, duration: settings.calm ? 0 : 360, easing: cubicOut }}>
        <p class="text-[19px] leading-snug text-mist-50">{q.text}</p>
        <div class="mt-5 grid gap-2">
          {#each q.options as o, n}
            {@const st = pick === null ? '' : n === q.answer ? 'is-ok' : n === pick ? 'is-bad' : 'opacity-45'}
            <button class="tile !py-3 {st}" onclick={() => answer(n)}>
              <span class="grid h-6 w-6 shrink-0 place-items-center rounded-sm bg-ink-950/60 font-mono text-[11px] text-mist-300 ring-1 ring-white/10">{n + 1}</span>
              <span class="flex-1">{o}</span>
              {#if pick !== null && n === q.answer}<Icon name="check" size={16} class="text-jade-400" />{/if}
            </button>
          {/each}
        </div>
        {#if pick !== null}
          <p class="mt-4 flex items-start gap-2 text-[14px] leading-snug text-mist-200" in:fly={{ y: 8, duration: settings.calm ? 0 : 240 }}>
            <Icon name={pick === q.answer ? 'check' : 'bulb'} size={15} class="mt-0.5 {pick === q.answer ? 'text-jade-400' : 'text-amber-400'}" />{q.why}
          </p>
        {/if}
      </div>
    {/key}
  </div>
  <StageFoot ready={pick !== null} checked={false} oncheck={next} label={i < questions.length - 1 ? 'Next' : 'Finish'}>
    {#snippet status()}<span class="hud-label">Question {i + 1} of {questions.length} · keys 1–{q.options.length}</span>{/snippet}
  </StageFoot>
</div>
