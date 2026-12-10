<script lang="ts">
  import { fly } from 'svelte/transition'
  import Icon from '$lib/components/icons/Icon.svelte'
  import StageFoot from '../StageFoot.svelte'
  import { shuffle, tally } from '../grade'
  import type { SlotStage, StageResult } from '../types'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /**
   * Slots: build something from tiles (a DNS record, a CVSS vector, a playbook, a report).
   * Click a tile then a slot, or drag. With a template, slots sit inline in the artefact.
   */
  let { stage, onfinish }: { stage: SlotStage; onfinish: (r: StageResult) => void } = $props()
  const tiles = shuffle(stage.tiles)
  let fill = $state<Record<string, string>>({})
  let picked = $state<string | null>(null)
  let checked = $state(false)
  let result = $state<StageResult | null>(null)
  const used = $derived(new Set(Object.values(fill)))
  const tileText = (id?: string) => tiles.find((t) => t.id === id)?.text ?? ''
  const okSlot = (sid: string) => stage.slots.find((s) => s.id === sid)!.accept.includes(fill[sid])

  function put(sid: string, tid?: string | null) {
    if (checked) return
    const t = tid ?? picked
    if (!t) { if (fill[sid]) { delete fill[sid]; sfx('click') } return }
    for (const k of Object.keys(fill)) if (fill[k] === t) delete fill[k]
    fill[sid] = t
    picked = null
    sfx('place')
  }
  function check() {
    result = tally(stage.slots.map((s) => ({ concept: s.concept, ok: okSlot(s.id) })))
    checked = true
    sfx(result.score >= 0.85 ? 'success' : result.score >= 0.5 ? 'notify' : 'deny')
  }
  const parts = $derived(stage.template ? stage.template.split(/(\{[\w-]+\})/g).map((p) => (/^\{[\w-]+\}$/.test(p) ? { slot: p.slice(1, -1) } : { text: p })) : [])
  const slotCls = (sid: string) => checked ? (okSlot(sid) ? 'bg-jade-500/15 ring-jade-400/60 text-jade-200' : 'bg-coral-500/10 ring-coral-500/60 text-coral-300') : fill[sid] ? 'bg-amber-400/10 ring-amber-400/50 text-amber-100' : picked ? 'bg-amber-400/5 ring-amber-400/40 animate-pulse' : 'bg-ink-950/60 ring-white/15'
</script>

<div class="flex h-full flex-col">
  <div class="no-scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-6">
    {#if stage.template}
      <div class="chamfer bg-ink-950/70 p-5 ring-1 ring-white/5 {stage.mono ? 'font-mono text-[14px]' : 'text-[16px]'} leading-[2.4] text-mist-100">
        {#each parts as p}
          {#if p.slot}
            {@const s = stage.slots.find((x) => x.id === p.slot)}
            <button class="mx-0.5 inline-flex min-w-[96px] items-center justify-center rounded-[3px] px-2 align-middle leading-7 ring-1 transition {slotCls(p.slot)}" title={s?.label}
              ondragover={(e) => e.preventDefault()} ondrop={(e) => { e.preventDefault(); put(p.slot!, e.dataTransfer?.getData('text/plain')) }}
              onclick={() => put(p.slot!)}>{fill[p.slot] ? tileText(fill[p.slot]) : s?.label}</button>
          {:else}<span class="whitespace-pre-wrap">{p.text}</span>{/if}
        {/each}
      </div>
    {:else}
      <div class="grid gap-2.5" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">
        {#each stage.slots as s, i (s.id)}
          <div class="flex flex-col gap-1.5">
            <span class="hud-label flex items-center gap-1.5"><span class="font-mono text-amber-300">{i + 1}</span>{s.label}</span>
            <button class="chamfer-sm flex h-12 items-center gap-2 px-3 text-left text-[14px] ring-1 transition {slotCls(s.id)}"
              ondragover={(e) => e.preventDefault()} ondrop={(e) => { e.preventDefault(); put(s.id, e.dataTransfer?.getData('text/plain')) }}
              onclick={() => put(s.id)}>
              {#if fill[s.id]}{tileText(fill[s.id])}{:else}<span class="text-mist-400">Drop here</span>{/if}
              {#if checked}<Icon name={okSlot(s.id) ? 'check' : 'close'} size={14} class="ml-auto" />{/if}
            </button>
            {#if checked && !okSlot(s.id)}
              <span class="text-[12px] leading-snug text-mist-300" in:fly={{ y: 4, duration: settings.calm ? 0 : 200 }}>→ {tileText(s.accept[0])}{s.why ? `. ${s.why}` : ''}</span>
            {/if}
          </div>
        {/each}
      </div>
    {/if}

    {#if checked && stage.template}
      <div class="space-y-1">
        {#each stage.slots.filter((s) => !okSlot(s.id)) as s}
          <p class="flex items-start gap-2 text-[13px] text-mist-200"><Icon name="bulb" size={14} class="mt-0.5 text-amber-400" /><span><b class="text-mist-50">{s.label}</b> → {tileText(s.accept[0])}{s.why ? `. ${s.why}` : ''}</span></p>
        {/each}
      </div>
    {/if}

    <div class="mt-auto">
      <div class="hud-label mb-2">Tiles</div>
      <div class="flex flex-wrap gap-2">
        {#each tiles as t (t.id)}
          <button class="tile !py-2 {stage.mono ? 'font-mono !text-[13px]' : ''} {picked === t.id ? 'is-picked' : ''} {used.has(t.id) ? 'opacity-35' : ''}" draggable={!checked}
            ondragstart={(e) => e.dataTransfer?.setData('text/plain', t.id)}
            onclick={() => { if (!checked) { picked = picked === t.id ? null : t.id; sfx('click') } }}>
            {#if t.icon}<Icon name={t.icon} size={15} class="text-amber-300" />{/if}{t.text}
          </button>
        {/each}
      </div>
    </div>
  </div>
  <StageFoot ready={stage.slots.every((s) => fill[s.id])} {checked} score={result?.score ?? 0} oncheck={check} oncontinue={() => result && onfinish(result)}>
    {#snippet status()}<span class="hud-label">{Object.keys(fill).length} / {stage.slots.length} filled · click a tile, then a slot</span>{/snippet}
  </StageFoot>
</div>
