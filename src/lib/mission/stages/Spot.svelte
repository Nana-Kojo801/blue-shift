<script lang="ts">
  import { fly, scale } from 'svelte/transition'
  import Icon from '$lib/components/icons/Icon.svelte'
  import StageFoot from '../StageFoot.svelte'
  import type { SpotStage, StageResult } from '../types'
  import { envUrl } from '$lib/data/assets'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /**
   * Spot: flag what is wrong. Scene mode puts hotspots on a painting (they reveal under the
   * lens); doc mode makes phrases in a document clickable. Decoys cost points.
   */
  let { stage, onfinish }: { stage: SpotStage; onfinish: (r: StageResult) => void } = $props()
  let flagged = $state<Record<string, boolean>>({})
  let checked = $state(false)
  let result = $state<StageResult | null>(null)
  let focus = $state<string | null>(null)
  const bad = stage.targets.filter((t) => t.bad)
  const byId = Object.fromEntries(stage.targets.map((t) => [t.id, t]))
  const count = $derived(Object.values(flagged).filter(Boolean).length)

  function toggle(id: string) {
    if (checked) { focus = id; return }
    flagged[id] = !flagged[id]
    focus = id
    sfx(flagged[id] ? 'ping' : 'click')
  }
  function check() {
    const hits = bad.filter((t) => flagged[t.id]).length
    const wrong = stage.targets.filter((t) => !t.bad && flagged[t.id]).length
    const score = Math.max(0, (hits - wrong * 0.5) / bad.length)
    result = {
      score,
      evidence: stage.targets.filter((t) => t.bad || flagged[t.id]).map((t) => ({ concept: t.concept, ok: t.bad === !!flagged[t.id] })),
      notes: [],
    }
    checked = true
    focus = bad.find((t) => !flagged[t.id])?.id ?? bad[0]?.id ?? null
    sfx(score >= 0.85 ? 'success' : score >= 0.5 ? 'notify' : 'deny')
  }

  /** Split "text [[phrase|id]] more" into plain and clickable segments. */
  function segs(line: string) {
    const out: { t: string; id?: string }[] = []
    const re = /\[\[([^|\]]+)\|([^\]]+)\]\]/g
    let last = 0, m: RegExpExecArray | null
    while ((m = re.exec(line))) {
      if (m.index > last) out.push({ t: line.slice(last, m.index) })
      out.push({ t: m[1], id: m[2] })
      last = m.index + m[0].length
    }
    if (last < line.length) out.push({ t: line.slice(last) })
    return out
  }
  const segCls = (id: string) => {
    const t = byId[id]
    if (checked) return t?.bad ? (flagged[id] ? 'bg-jade-500/20 text-jade-200 ring-jade-400/60' : 'bg-coral-500/15 text-coral-300 ring-coral-500/60 animate-pulse') : flagged[id] ? 'bg-coral-500/10 text-mist-300 line-through ring-coral-500/40' : 'ring-transparent'
    return flagged[id] ? 'bg-amber-400/20 text-amber-100 ring-amber-400/70' : 'ring-transparent hover:bg-white/[.06] hover:ring-white/20'
  }
  const f = $derived(focus ? byId[focus] : null)
</script>

<div class="flex h-full flex-col">
  <div class="relative flex min-h-0 flex-1">
    <div class="relative flex min-w-0 flex-1 items-center justify-center overflow-hidden p-4">
      {#if stage.mode === 'scene'}
        <div class="lens relative max-h-full w-full overflow-hidden rounded-sm ring-1 ring-white/10" style="aspect-ratio:1920/1072;max-width:calc((100vh - 260px) * 1.79)">
          <img src={envUrl(stage.bg ?? 'hub')} alt="" class="absolute inset-0 h-full w-full object-cover" draggable="false" />
          <div class="pointer-events-none absolute inset-0 bg-ink-950/20"></div>
          {#each stage.targets as t (t.id)}
            {@const st = checked ? (t.bad ? (flagged[t.id] ? 'ok' : 'miss') : flagged[t.id] ? 'wrong' : 'none') : flagged[t.id] ? 'flag' : 'none'}
            <button class="spot absolute -translate-x-1/2 -translate-y-1/2 st-{st}" style="left:{t.x}%;top:{t.y}%" aria-label={t.label} onclick={() => toggle(t.id)}>
              <span class="ring"></span>
              {#if st !== 'none'}
                <span class="absolute left-1/2 top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink-950/80" in:scale={{ duration: settings.calm ? 0 : 200 }}>
                  <Icon name={st === 'ok' || st === 'flag' ? 'warn' : st === 'miss' ? 'eye' : 'close'} size={14} />
                </span>
              {/if}
              <span class="label">{t.label}</span>
            </button>
          {/each}
        </div>
      {:else if stage.doc}
        <article class="paper no-scrollbar relative max-h-full w-full max-w-[760px] overflow-y-auto rounded-sm px-10 py-8 shadow-lift">
          {#if stage.doc.title}<h3 class="font-display text-[17px] text-ink-950">{stage.doc.title}</h3>{/if}
          {#if stage.doc.meta}<p class="mb-4 mt-1 font-mono text-[11px] text-ink-600">{stage.doc.meta}</p>{/if}
          {#each stage.doc.lines as line}
            <p class="mb-2.5 text-[15px] leading-relaxed text-ink-900">
              {#each segs(line) as s}{#if s.id}<button class="rounded-[3px] px-0.5 ring-1 transition {segCls(s.id)}" onclick={() => toggle(s.id!)}>{s.t}</button>{:else}{s.t}{/if}{/each}
            </p>
          {/each}
        </article>
      {/if}
    </div>

    <!-- findings rail -->
    <aside class="no-scrollbar w-[290px] shrink-0 overflow-y-auto border-l border-white/5 bg-ink-900/60 p-4">
      <div class="hud-label mb-3 flex items-center justify-between">Findings <span class="font-mono text-mist-200">{count} / {bad.length}</span></div>
      <div class="mb-4 flex gap-1">{#each bad as _, i}<span class="h-1.5 flex-1 rounded-full {i < count ? 'bg-amber-400 shadow-[0_0_6px_#F2A541]' : 'bg-ink-700'}"></span>{/each}</div>
      {#if f && (checked || flagged[f.id])}
        {#key f.id}
          <div class="chamfer-sm bg-ink-800/80 p-3 ring-1 {checked ? (f.bad ? 'ring-jade-400/30' : 'ring-coral-500/30') : 'ring-amber-400/30'}" in:fly={{ y: 8, duration: settings.calm ? 0 : 260 }}>
            <div class="mb-1 flex items-center gap-2 font-display text-[13px] text-mist-50"><Icon name={f.bad ? 'warn' : 'check'} size={14} class={f.bad ? 'text-amber-400' : 'text-jade-400'} />{f.label}</div>
            {#if checked}<p class="text-[13px] leading-snug text-mist-200">{f.why}</p>{:else}<p class="text-[12px] text-mist-300">Flagged. Click again to clear.</p>{/if}
          </div>
        {/key}
      {:else}
        <p class="text-[13px] leading-snug text-mist-300">{stage.mode === 'scene' ? 'Sweep the lens across the scene. Click anything that is a risk.' : 'Click every phrase that is a red flag.'}</p>
      {/if}
      {#if checked}
        <div class="mt-4 space-y-1">
          {#each stage.targets.filter((t) => t.bad || flagged[t.id]) as t (t.id)}
            <button class="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-[12.5px] transition hover:bg-white/5 {focus === t.id ? 'bg-white/5' : ''}" onclick={() => (focus = t.id)}>
              <Icon name={t.bad === !!flagged[t.id] ? 'check' : 'close'} size={13} class={t.bad === !!flagged[t.id] ? 'text-jade-400' : 'text-coral-400'} />
              <span class="truncate text-mist-100">{t.label}</span>
            </button>
          {/each}
        </div>
      {/if}
    </aside>
  </div>
  <StageFoot ready={count > 0} {checked} score={result?.score ?? 0} oncheck={check} oncontinue={() => result && onfinish(result)} label="Report findings">
    {#snippet status()}<span class="hud-label">Wrong flags cost half a point</span>{/snippet}
  </StageFoot>
</div>

<style>
  .spot { width: 7%; aspect-ratio: 1; border-radius: 9999px; }
  .spot .ring { position: absolute; inset: 0; border-radius: 9999px; border: 2px solid rgba(255, 200, 116, 0); transition: border-color 0.2s, transform 0.3s; }
  .lens:hover .spot .ring { border-color: rgba(255, 200, 116, 0.18); }
  .spot:hover .ring { border-color: rgba(255, 200, 116, 0.85) !important; transform: scale(1.08); box-shadow: 0 0 20px rgba(242, 165, 65, 0.35); }
  .spot .label { position: absolute; left: 50%; top: 100%; transform: translate(-50%, 4px); white-space: nowrap; font-size: 11px; padding: 2px 6px; border-radius: 3px; background: rgba(6, 10, 20, 0.85); color: #eef3fa; opacity: 0; transition: opacity 0.2s; pointer-events: none; }
  .spot:hover .label, .st-ok .label, .st-miss .label, .st-wrong .label { opacity: 1; }
  .st-flag { color: #ffc874; } .st-flag .ring { border-color: #f2a541 !important; box-shadow: 0 0 18px rgba(242, 165, 65, 0.5); }
  .st-ok { color: #93e6bc; } .st-ok .ring { border-color: #5fd39b !important; }
  .st-miss { color: #f28a6f; } .st-miss .ring { border-color: #e8684a !important; border-style: dashed; animation: pulse 1.4s infinite; }
  .st-wrong { color: #f28a6f; } .st-wrong .ring { border-color: rgba(232, 104, 74, 0.5) !important; }
  @keyframes pulse { 50% { transform: scale(1.12); } }
</style>
