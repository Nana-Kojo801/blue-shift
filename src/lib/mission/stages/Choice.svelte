<script lang="ts">
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Portrait from '$lib/components/scene/Portrait.svelte'
  import DialogueBox from '$lib/components/scene/DialogueBox.svelte'
  import Icon from '$lib/components/icons/Icon.svelte'
  import type { ChoiceStage, ChoiceOption, Line, StageResult, Evidence } from '../types'
  import { portrait, CAST, type CastId } from '$lib/data/assets'
  import { settings } from '$lib/state/settings.svelte'
  import { shuffle } from '../grade'
  import { sfx } from '$lib/audio/audio'

  /**
   * Choice: a scene with the cast on stage. Lines play, then a decision. The reply shows the
   * consequence (who reacts, how), and a chip names the effect. Several decisions chain.
   */
  let { stage, onfinish }: { stage: ChoiceStage; onfinish: (r: StageResult) => void } = $props()
  let d = $state(0)
  let queue = $state<Line[]>(stage.decisions[0].lead.slice())
  let li = $state(0)
  let phase = $state<'lead' | 'reply'>('lead')
  let chosen: ChoiceOption[] = []
  let effect = $state<{ text: string; good: boolean } | null>(null)

  const line = $derived(queue[li])
  const dec = $derived(stage.decisions[d])
  const cast = $derived<CastId[]>(stage.cast ?? [...new Set(stage.decisions.flatMap((x) => [...x.lead, ...x.options.flatMap((o) => o.reply)].map((l) => l.who)))].slice(0, 3) as CastId[])
  const atChoice = $derived(phase === 'lead' && li === queue.length - 1)
  // Data lists the best option first; show each decision's options in a shuffled order (ids keep the data index).
  const orders = stage.decisions.map((x) => shuffle(x.options.map((_, i) => i)))
  const choices = $derived(atChoice ? orders[d].map((i) => { const o = dec.options[i]; return { id: String(i), label: o.label, icon: o.icon, hint: o.hint, tone: 'amber' as const } }) : [])
  const slots = ['left-[4%]', 'right-[4%]', 'left-1/2 -translate-x-1/2']

  function next() {
    if (li < queue.length - 1) { li++; return }
    if (phase === 'reply') advance()
  }
  function choose(id: string) {
    const o = dec.options[Number(id)]
    chosen[d] = o
    effect = o.effect ? { text: o.effect, good: o.score >= 0.5 } : null
    sfx(o.score >= 1 ? 'success' : o.score > 0 ? 'notify' : 'fail')
    if (o.reply.length) { queue = o.reply.slice(); li = 0; phase = 'reply' } else advance()
  }
  function advance() {
    effect = null
    if (d < stage.decisions.length - 1) {
      d++
      queue = stage.decisions[d].lead.slice()
      li = 0
      phase = 'lead'
    } else finish()
  }
  function finish() {
    const evidence: Evidence[] = chosen.map((o) => ({ concept: o.concept, ok: o.score >= 0.5 }))
    const score = chosen.reduce((a, o) => a + o.score, 0) / chosen.length
    onfinish({ score, evidence, notes: [] })
  }
</script>

<div class="absolute inset-0">
  <!-- cast -->
  {#each cast as who, i (who)}
    {@const src = portrait(who, line?.who === who ? line.expr : 'neutral')}
    {#if src}
      <div class="pointer-events-none absolute bottom-0 h-[78vh] w-[34vw] max-w-[560px] {slots[i]}" in:fly={{ y: 40, duration: settings.calm ? 0 : 600, delay: 120 * i, easing: cubicOut }}>
        <Portrait {src} name={CAST[who].name} active={line?.who === who} flip={i === 1} class="h-full w-full" />
      </div>
    {:else if line?.who === who}
      <!-- characters without a portrait speak through a terminal glyph -->
      <div class="absolute bottom-[34vh] left-1/2 grid h-40 w-40 -translate-x-1/2 place-items-center rounded-full bg-ink-950/70 ring-1 ring-alarm-500/40" in:fly={{ y: 20, duration: settings.calm ? 0 : 400 }}>
        <Icon name="skull" size={64} class="text-alarm-400" />
      </div>
    {/if}
  {/each}

  {#if effect}
    {#key effect.text}
      <div class="absolute left-1/2 top-[18%] z-10 -translate-x-1/2" in:fly={{ y: -16, duration: settings.calm ? 0 : 420, easing: cubicOut }}>
        <div class="chamfer flex items-center gap-2 px-4 py-2 font-cond text-sm font-semibold uppercase tracking-hud {effect.good ? 'bg-jade-500/20 text-jade-200 ring-1 ring-jade-400/50' : 'bg-coral-500/20 text-coral-300 ring-1 ring-coral-500/50'}">
          <Icon name={effect.good ? 'check' : 'warn'} size={16} />{effect.text}
        </div>
      </div>
    {/key}
  {/if}

  <!-- progress pips -->
  {#if stage.decisions.length > 1}
    <div class="absolute right-6 top-[84px] flex gap-1.5">
      {#each stage.decisions as _, i}<span class="h-1.5 w-6 rounded-full {i < d ? 'bg-amber-400' : i === d ? 'bg-amber-300 animate-pulse' : 'bg-ink-600'}"></span>{/each}
    </div>
  {/if}

  {#if line}
    <div class="absolute inset-x-0 bottom-8 z-10">
      <DialogueBox speaker={line.who} text={line.text} {choices} onchoose={choose} onnext={next} />
    </div>
  {/if}
</div>
