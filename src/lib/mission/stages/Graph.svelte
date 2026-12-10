<script lang="ts">
  import { onMount } from 'svelte'
  import { fly, scale } from 'svelte/transition'
  import Icon from '$lib/components/icons/Icon.svelte'
  import StageFoot from '../StageFoot.svelte'
  import type { GraphStage, StageResult, Evidence } from '../types'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /**
   * Graph, two modes.
   * contain: an infection spreads along links on a clock. Click hosts to isolate them. Save the
   *   critical systems without cutting off the whole business.
   * route (authorised red-team view): pick a technique to step to the next host. Loud steps fill
   *   the detection meter. Reach the goal without getting caught.
   */
  let { stage, onfinish }: { stage: GraphStage; onfinish: (r: StageResult) => void } = $props()
  const N = Object.fromEntries(stage.nodes.map((n) => [n.id, n]))
  const nbrs = (id: string) => stage.edges.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []))

  // ---------- contain ----------
  let infected = $state(new Set<string>([stage.start]))
  let isolated = $state(new Set<string>())
  let ticks = $state(0)
  let over = $state(false)
  let result = $state<StageResult | null>(null)
  const speed = (stage.speed ?? 2600) * (settings.data.relaxedTimers ? 1.5 : 1)
  const critical = stage.nodes.filter((n) => n.critical)

  function spread() {
    if (over) return
    const nu = new Set(infected)
    for (const id of infected) if (!isolated.has(id)) for (const m of nbrs(id)) if (!isolated.has(m)) nu.add(m)
    const grew = nu.size > infected.size
    infected = nu
    ticks++
    if (grew) sfx('alert', 0.8)
    // Spread is over when no infected, un-isolated host touches a clean, un-isolated one.
    const live = [...infected].some((id) => !isolated.has(id) && nbrs(id).some((m) => !infected.has(m) && !isolated.has(m)))
    if (!live) endContain()
  }
  function isolate(id: string) {
    if (over || stage.mode !== 'contain') return
    const s = new Set(isolated)
    s.has(id) ? s.delete(id) : s.add(id)
    isolated = s
    sfx(s.has(id) ? 'deny' : 'click')
  }
  function endContain() {
    over = true
    const safe = critical.filter((n) => !infected.has(n.id)).length / Math.max(1, critical.length)
    const needless = [...isolated].filter((id) => !infected.has(id) && !N[id].critical).length
    const score = Math.max(0, Math.min(1, safe * 0.75 + 0.25 * (1 - needless / Math.max(1, stage.nodes.length - 2))))
    result = { score, evidence: [{ concept: stage.concept, ok: score >= 0.7 }], notes: [] }
    sfx(score >= 0.7 ? 'success' : 'fail')
  }
  // A grace period before the first spread, so the player can read the map before it moves.
  let armed = $state(false)
  onMount(() => {
    if (stage.mode !== 'contain') return
    let iv: ReturnType<typeof setInterval> | undefined
    const t = setTimeout(() => { armed = true; iv = setInterval(spread, speed) }, speed * 2)
    return () => { clearTimeout(t); clearInterval(iv) }
  })

  // ---------- route ----------
  let at = $state(stage.start)
  let path = $state<string[]>([stage.start])
  let noise = $state(0)
  let pending = $state<string | null>(null)
  let used: Evidence[] = []
  const caught = $derived(noise >= 1)
  function step(to: string, m: { noise: number; concept: string }) {
    noise = Math.min(1, noise + m.noise)
    used.push({ concept: m.concept, ok: m.noise < 0.35 })
    at = to
    path = [...path, to]
    pending = null
    sfx(m.noise >= 0.35 ? 'alarm' : 'whoosh')
    if (noise >= 1 || to === stage.goal) {
      over = true
      const reached = to === stage.goal && noise < 1
      const score = reached ? Math.max(0.5, 1 - noise * 0.5) : 0.2
      result = { score, evidence: [...used, { concept: stage.concept, ok: reached }], notes: [] }
      sfx(reached ? 'success' : 'fail')
    }
  }
  const reachable = $derived(stage.mode === 'route' && !over ? nbrs(at).filter((n) => !path.includes(n)) : [])

  const nodeCls = (id: string) => {
    if (stage.mode === 'contain') return isolated.has(id) ? (infected.has(id) ? 'n-iso-inf' : 'n-iso') : infected.has(id) ? 'n-inf' : N[id].critical ? 'n-crit' : ''
    return id === at ? (caught ? 'n-inf' : 'n-at') : path.includes(id) ? 'n-path' : id === stage.goal ? 'n-crit' : reachable.includes(id) ? 'n-reach' : ''
  }
  const edgeCls = (a: string, b: string) => stage.mode === 'contain'
    ? (isolated.has(a) || isolated.has(b) ? 'e-cut' : infected.has(a) && infected.has(b) ? 'e-inf' : '')
    : (path.includes(a) && path.includes(b) && Math.abs(path.indexOf(a) - path.indexOf(b)) === 1 ? 'e-path' : '')
</script>

<div class="flex h-full flex-col">
  <div class="relative flex min-h-0 flex-1">
    <div class="relative min-w-0 flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_center,#101B30,#060A14)]">
      <div class="grid-bg absolute inset-0 opacity-30"></div>
      <svg class="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
        {#each stage.edges as [a, b]}
          <line x1={N[a].x} y1={N[a].y} x2={N[b].x} y2={N[b].y} class="edge {edgeCls(a, b)}" vector-effect="non-scaling-stroke" />
        {/each}
      </svg>
      {#each stage.nodes as n (n.id)}
        <button class="node absolute -translate-x-1/2 -translate-y-1/2 {nodeCls(n.id)}" style="left:{n.x}%;top:{n.y}%"
          onclick={() => (stage.mode === 'contain' ? isolate(n.id) : reachable.includes(n.id) && (pending = n.id))} aria-label={n.label}>
          <span class="disc grid h-14 w-14 place-items-center rounded-full"><Icon name={n.icon} size={24} accent="currentColor" /></span>
          {#if stage.mode === 'contain' && isolated.has(n.id)}<span class="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-cyan-400 text-ink-950" in:scale><Icon name="block" size={12} /></span>{/if}
          <span class="mt-1.5 block whitespace-nowrap text-center font-cond text-[11px] font-semibold uppercase tracking-hud text-mist-100">{n.label}</span>
          {#if n.tag}<span class="block text-center font-mono text-[10px] text-mist-400">{n.tag}</span>{/if}
        </button>
      {/each}

      {#if pending && stage.moves?.[pending]}
        <div class="absolute bottom-4 left-1/2 z-10 w-[min(560px,90%)] -translate-x-1/2" in:fly={{ y: 16, duration: settings.calm ? 0 : 260 }}>
          <div class="chamfer glass glass-blur p-3">
            <div class="hud-label mb-2">Technique to reach {N[pending].label}</div>
            <div class="grid gap-1.5">
              {#each stage.moves[pending] as m}
                <button class="tile !py-2" onclick={() => step(pending!, m)}>
                  <span class="flex-1">{m.label}</span>
                  <span class="flex gap-0.5" title="Noise">{#each Array(4) as _, i}<span class="h-3 w-1 rounded-sm {i < Math.ceil(m.noise * 4) ? 'bg-coral-500' : 'bg-ink-600'}"></span>{/each}</span>
                </button>
              {/each}
            </div>
          </div>
        </div>
      {/if}
    </div>

    <aside class="w-[250px] shrink-0 border-l border-white/5 bg-ink-900/60 p-4">
      {#if stage.mode === 'contain'}
        <div class="hud-label mb-2">Spread</div>
        <div class="font-mono text-3xl text-coral-400 num">{infected.size}<span class="text-base text-mist-400"> / {stage.nodes.length}</span></div>
        <div class="mt-4 hud-label mb-1">Critical systems</div>
        {#each critical as c}
          <div class="flex items-center gap-2 py-1 text-[13px]"><span class="h-2 w-2 rounded-full {infected.has(c.id) ? 'bg-alarm-500 shadow-[0_0_6px_#FF3B4E]' : 'bg-jade-400'}"></span>{c.label}</div>
        {/each}
        <div class="mt-4 hud-label mb-1">Isolated</div>
        <div class="font-mono text-lg text-cyan-300">{isolated.size}</div>
        <p class="mt-4 text-[12.5px] leading-snug text-mist-300">Click a host to isolate it. Cut too much and the business stops too.</p>
      {:else}
        <div class="hud-label mb-2">Detection</div>
        <div class="h-3 overflow-hidden rounded-full bg-ink-700"><div class="h-full origin-left rounded-full transition-transform duration-500 {noise > 0.66 ? 'bg-alarm-500' : noise > 0.33 ? 'bg-amber-400' : 'bg-jade-400'}" style="transform:scaleX({noise})"></div></div>
        <div class="mt-4 hud-label mb-1">Path</div>
        <ol class="space-y-1 font-mono text-[12px]">{#each path as p, i}<li class="text-mist-100"><span class="text-mist-400">{i}.</span> {N[p].label}</li>{/each}</ol>
        <p class="mt-4 text-[12.5px] leading-snug text-mist-300">Click a glowing host, then pick how to get there. Quiet beats fast.</p>
        <div class="mt-3 rounded-sm bg-amber-400/5 p-2 text-[11px] leading-snug text-amber-200/80 ring-1 ring-amber-400/15">Authorised engagement · signed rules of engagement · simulated range.</div>
      {/if}
    </aside>
  </div>
  <StageFoot ready={false} checked={over} score={result?.score ?? 0} oncontinue={() => result && onfinish(result)} label={stage.mode === 'contain' ? 'Containing…' : 'In progress'}>
    {#snippet status()}<span class="hud-label">{stage.mode === 'contain' ? (over ? 'Spread stopped' : armed ? `Tick ${ticks} · spreads every ${(speed / 1000).toFixed(1)}s` : 'Read the map. Spreading starts in a moment…') : over ? (caught ? 'Detected by the blue team' : 'Objective reached') : `At ${N[at].label}`}</span>{/snippet}
  </StageFoot>
</div>

<style>
  .grid-bg { background-image: linear-gradient(rgba(79, 209, 217, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(79, 209, 217, 0.08) 1px, transparent 1px); background-size: 40px 40px; }
  .edge { stroke: rgba(139, 230, 234, 0.25); stroke-width: 2; transition: stroke 0.4s; }
  .e-inf { stroke: #ff3b4e; stroke-dasharray: 6 6; animation: dash 0.8s linear infinite; }
  .e-cut { stroke: rgba(90, 110, 142, 0.25); stroke-dasharray: 2 6; }
  .e-path { stroke: #f2a541; stroke-width: 3; }
  @keyframes dash { to { stroke-dashoffset: -24; } }
  .disc { background: #101b30; color: #8be6ea; box-shadow: 0 0 0 1px rgba(139, 230, 234, 0.25), 0 10px 24px -10px #000; transition: background 0.3s, box-shadow 0.3s, color 0.3s, transform 0.2s; }
  .node:hover .disc { transform: scale(1.08); }
  .n-inf .disc { background: #3b0d14; color: #ff6b79; box-shadow: 0 0 0 2px #ff3b4e, 0 0 24px #ff3b4e; }
  .n-iso .disc { background: #0b3540; color: #4fd1d9; box-shadow: 0 0 0 2px #4fd1d9; }
  .n-iso-inf .disc { background: #2a1520; color: #ff6b79; box-shadow: 0 0 0 2px #4fd1d9, 0 0 14px #ff3b4e; }
  .n-crit .disc { box-shadow: 0 0 0 2px #f2a541, 0 0 18px -4px #f2a541; color: #ffc874; }
  .n-at .disc { background: #3a2a0a; color: #ffc874; box-shadow: 0 0 0 3px #f2a541, 0 0 26px #f2a541; }
  .n-path .disc { color: #f2a541; box-shadow: 0 0 0 1px #f2a541; }
  /* Static ring so the cue survives calm mode; the pulse is an extra. */
  .n-reach .disc { color: #c9f6f8; background: #0e2a36; box-shadow: 0 0 0 2px rgba(139, 230, 234, 0.75), 0 0 18px -4px #4fd1d9; animation: reach 1.4s ease-in-out infinite; }
  @keyframes reach { 50% { box-shadow: 0 0 0 3px #8be6ea, 0 0 26px -2px #4fd1d9; } }
</style>
