<script lang="ts">
  import { onMount } from 'svelte'
  import { scale } from 'svelte/transition'
  import { backOut } from 'svelte/easing'
  import Chip from '$lib/components/ui/Chip.svelte'
  import Icon, { type IconName } from '$lib/components/icons/Icon.svelte'
  import Dust from '$lib/components/chrome/Dust.svelte'
  import { envUrl } from '$lib/data/assets'
  import { KINDS, ASPECT, LAMPS, BREACH, DC_DOOR, along, sees, simulate, isLit, type Item, type Kind, type Category } from '$lib/engines/campus'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'
  import StageFoot from '../StageFoot.svelte'
  import type { CampusStage, StageResult } from '../types'

  /**
   * Sentry: the campus at night, top-down. Place controls within budget, then run the night
   * test: an intruder walks from the damaged north wall to the data centre. Cameras only see
   * lit ground unless they are infrared; sensors and guards see nearby; badge readers stop entry.
   */
  let { stage, onfinish }: { stage: CampusStage; onfinish: (r: StageResult) => void } = $props()
  const BUDGET = stage.budget
  const ICON: Record<Kind, IconName> = { camera: 'camera', ircamera: 'eye', light: 'bulb', bollard: 'bollard', fence: 'fence', badge: 'badge', vestibule: 'vestibule', sensor: 'sensor', guard: 'guard', sign: 'warn' }
  const CAT_TONE: Record<Category, string> = { deterrent: '#F2A541', preventive: '#4FD1D9', detective: '#5FD39B', compensating: '#E8684A' }
  const ok = (k: Kind) => !stage.allow || stage.allow.includes(k)
  const GROUPS: { cat: Category; kinds: Kind[] }[] = ([
    { cat: 'preventive', kinds: ['fence', 'badge', 'vestibule', 'bollard'] },
    { cat: 'detective', kinds: ['camera', 'ircamera', 'sensor'] },
    { cat: 'deterrent', kinds: ['light', 'guard', 'sign'] },
  ] as { cat: Category; kinds: Kind[] }[]).map((g) => ({ ...g, kinds: g.kinds.filter(ok) })).filter((g) => g.kinds.length)

  let items = $state<Item[]>((stage.preset ?? []).map((i) => ({ ...i })))
  let runs = $state(0)
  let res = $state<StageResult | null>(null)
  let seq = 10
  let placing = $state<Kind | null>(null)
  let ghost = $state<{ x: number; y: number } | null>(null)
  let selected = $state<string | null>(null)
  let running = $state(false)
  let t = $state(0) // intruder progress 0..1
  let outcome = $state<ReturnType<typeof simulate> | null>(null)
  let spottedBy = $state<string | null>(null)

  const sim = $derived(simulate(items))
  const spent = $derived(sim.spent)
  const left = $derived(BUDGET - spent)
  const intruder = $derived(along(sim.route, t))
  const watching = $derived(items.filter((i) => sees(i, intruder, items)).map((i) => i.id))

  // ---------- fit the painting (contain) ----------
  let host: HTMLDivElement
  let box = $state({ w: 0, h: 0 })
  onMount(() => {
    const ro = new ResizeObserver(() => {
      const W = host.clientWidth, H = host.clientHeight
      box = W / H > ASPECT ? { w: H * ASPECT, h: H } : { w: W, h: W / ASPECT }
    })
    ro.observe(host)
    return () => ro.disconnect()
  })

  // ---------- canvas: light pools, camera cones, path, intruder ----------
  let canvas: HTMLCanvasElement
  onMount(() => {
    const ctx = canvas.getContext('2d')!
    let raf = 0, last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      const W = box.w, H = box.h
      if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr) }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const X = (x: number) => x * W, Y = (y: number) => y * H, R = (r: number) => r * H

      // advance intruder: slow preview loop, or the real test run
      if (running) {
        t += dt * 0.085
        const o = outcome!
        if (o.detectedAt !== null && t >= o.detectedAt) { t = o.detectedAt; running = false; finish() }
        else if (t >= 1) { t = 1; running = false; finish() }
      } else if (!outcome && !settings.calm) { t = (t + dt * 0.035) % 1 }

      // darkness pass is the painting itself; add light pools (additive)
      ctx.globalCompositeOperation = 'lighter'
      for (const it of items.filter((i) => i.kind === 'light')) {
        const g = ctx.createRadialGradient(X(it.x), Y(it.y), 0, X(it.x), Y(it.y), R(KINDS.light.range))
        g.addColorStop(0, 'rgba(255,196,120,.7)'); g.addColorStop(0.5, 'rgba(255,170,80,.25)'); g.addColorStop(1, 'rgba(255,170,80,0)')
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X(it.x), Y(it.y), R(KINDS.light.range), 0, Math.PI * 2); ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'

      // camera cones
      for (const it of items.filter((i) => i.kind === 'camera' || i.kind === 'ircamera')) {
        const spec = KINDS[it.kind], a = it.angle ?? 0
        const hot = watching.includes(it.id)
        const base = it.kind === 'ircamera' ? '139,230,234' : '95,211,155'
        const g = ctx.createRadialGradient(X(it.x), Y(it.y), 0, X(it.x), Y(it.y), R(spec.range))
        g.addColorStop(0, `rgba(${hot ? '255,59,78' : base},${hot ? 0.6 : 0.45})`); g.addColorStop(1, `rgba(${hot ? '255,59,78' : base},0)`)
        ctx.fillStyle = g
        ctx.beginPath(); ctx.moveTo(X(it.x), Y(it.y))
        // cone in aspect-corrected space: angle measured with x scaled by ASPECT, so draw in pixel space directly
        ctx.arc(X(it.x), Y(it.y), R(spec.range), a - spec.fov! / 2, a + spec.fov! / 2)
        ctx.closePath(); ctx.fill()
        ctx.strokeStyle = `rgba(${hot ? '255,59,78' : base},.8)`; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]); ctx.stroke(); ctx.setLineDash([])
      }
      // sensors + guard rings
      for (const it of items.filter((i) => i.kind === 'sensor' || i.kind === 'guard')) {
        const hot = watching.includes(it.id)
        const pulse = (now / 1400 + it.x * 3) % 1
        ctx.strokeStyle = hot ? 'rgba(255,59,78,.8)' : it.kind === 'guard' ? 'rgba(242,165,65,.5)' : 'rgba(95,211,155,.5)'
        ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.arc(X(it.x), Y(it.y), R(KINDS[it.kind].range), 0, Math.PI * 2); ctx.stroke()
        ctx.globalAlpha = 1 - pulse
        ctx.beginPath(); ctx.arc(X(it.x), Y(it.y), R(KINDS[it.kind].range) * pulse, 0, Math.PI * 2); ctx.stroke()
        ctx.globalAlpha = 1
      }

      // predicted threat path
      ctx.strokeStyle = 'rgba(255,59,78,.75)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -now * 0.02
      ctx.beginPath(); sim.route.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y)))); ctx.stroke(); ctx.setLineDash([])

      // intruder: hooded red marker with heading + footsteps trail
      const p = intruder
      const lit = isLit(p, items)
      for (let k = 1; k <= 6; k++) {
        const q = along(sim.route, Math.max(0, t - k * 0.012))
        ctx.fillStyle = `rgba(255,59,78,${0.35 - k * 0.05})`; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), 2.2, 0, Math.PI * 2); ctx.fill()
      }
      const spotted = watching.length > 0
      // halo
      const hp = (now / 900) % 1
      ctx.strokeStyle = `rgba(255,59,78,${0.6 * (1 - hp)})`; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 9 + hp * 10, 0, Math.PI * 2); ctx.stroke()
      ctx.shadowColor = '#FF3B4E'; ctx.shadowBlur = settings.quality === 'low' ? 0 : 18
      ctx.fillStyle = spotted ? '#FF3B4E' : lit ? '#FF6B79' : 'rgba(255,107,121,.75)'
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 9, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0
      // hooded figure glyph
      ctx.fillStyle = '#060A14'
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y) - 2.5, 2.6, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.ellipse(X(p.x), Y(p.y) + 4, 4.6, 3.2, 0, Math.PI, 0); ctx.fill()
      if (spotted) {
        const s = (now / 600) % 1
        ctx.strokeStyle = `rgba(255,59,78,${1 - s})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 10 + s * 22, 0, Math.PI * 2); ctx.stroke()
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  })

  // ---------- interactions ----------
  const norm = (e: PointerEvent) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height } }
  function place(e: PointerEvent) {
    if (!placing) { selected = null; return }
    if (KINDS[placing].cost > left) { sfx('deny'); return }
    const p = norm(e)
    const angle = placing === 'camera' || placing === 'ircamera' ? Math.atan2(BREACH.y - p.y, (BREACH.x - p.x) * ASPECT) : undefined
    items = [...items, { id: `i${++seq}`, kind: placing, ...p, angle }]
    sfx('place'); outcome = null; res = null
    if (!(placing === 'camera' || placing === 'light' || placing === 'sensor')) placing = null
  }
  function rotate(e: WheelEvent, id: string) {
    e.preventDefault()
    items = items.map((i) => (i.id === id && i.angle !== undefined ? { ...i, angle: i.angle + Math.sign(e.deltaY) * 0.18 } : i))
  }
  function remove(id: string) { items = items.filter((i) => i.id !== id); selected = null; sfx('close'); outcome = null; res = null }
  function runTest() {
    outcome = simulate(items); t = 0; running = true; spottedBy = null; runs++
    sfx('alert')
  }
  function finish() {
    const o = outcome!
    let score = 0
    if (o.detectedAt !== null) { spottedBy = o.by?.id ?? null; sfx('alarm'); score = Math.max(0.65, 1 - o.detectedAt * 0.5) + (o.stoppedAtDoor ? 0.15 : 0) }
    else if (o.stoppedAtDoor) { sfx('deny'); score = stage.win === 'detect-or-stop' ? 0.7 : 0.35 }
    else sfx('fail')
    // Iterating is encouraged, but each extra night test costs a little.
    score = Math.max(0, Math.min(1, score) - Math.max(0, runs - 1) * 0.08)
    const cats = new Set(items.map((i) => KINDS[i.kind].cat))
    res = { score, evidence: [{ concept: stage.concept, ok: score >= 0.6 }, { concept: 'control-categories', ok: cats.size >= 2 }], notes: [] }
  }
  const pct = (n: number) => `${Math.round(n * 100)}%`
  const cedi = (n: number) => `₵${(n / 1000).toFixed(n % 1000 ? 1 : 0)}k`
</script>

<div class="flex h-full flex-col">
<div class="relative flex min-h-0 flex-1 gap-0 bg-ink-950/60">
  <!-- ============ map ============ -->
  <div bind:this={host} class="relative m-3 grid min-w-0 flex-1 place-items-center">
    <div class="chamfer relative overflow-hidden shadow-glass" style="width:{box.w}px;height:{box.h}px">
      <img src={envUrl('campus')} alt="SikaRail campus, top-down at night" class="absolute inset-0 h-full w-full" draggable="false" />
      <!-- night grade -->
      <div class="pointer-events-none absolute inset-0 bg-[#06102a]/25 mix-blend-multiply"></div>
      <canvas bind:this={canvas} class="absolute inset-0 h-full w-full"></canvas>
      <Dust count={50} color="210,230,255" drift={0.6} class="absolute inset-0 h-full w-full opacity-60" />

      <!-- breach + target markers -->
      <div class="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" style="left:{BREACH.x * 100}%;top:{BREACH.y * 100}%">
        <Chip tone={sim.route[0] === BREACH ? 'alarm' : 'jade'} pulse={sim.route[0] === BREACH} class="!h-5 !text-[10px]">{sim.route[0] === BREACH ? 'Wall breach' : 'Repaired'}</Chip>
      </div>
      <div class="pointer-events-none absolute -translate-x-1/2" style="left:{DC_DOOR.x * 100}%;top:{DC_DOOR.y * 100 + 3}%">
        <div class="chamfer-sm flex items-center gap-1.5 bg-ink-950/85 px-2 py-1 ring-1 ring-cyan-400/40"><Icon name="server" size={12} class="text-cyan-400" /><span class="font-cond text-[10px] font-semibold uppercase tracking-hud text-cyan-300">Data centre</span></div>
      </div>

      <!-- placement surface -->
      <div class="absolute inset-0 {placing ? 'cursor-crosshair' : ''}" role="presentation" onpointerdown={place}
        onpointermove={(e) => (ghost = placing ? norm(e) : null)} onpointerleave={() => (ghost = null)}></div>

      {#if ghost && placing}
        <div class="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full" style="left:{ghost.x * 100}%;top:{ghost.y * 100}%;width:{KINDS[placing].range * 2 * box.h}px;height:{KINDS[placing].range * 2 * box.h}px;box-shadow:inset 0 0 0 1.5px {CAT_TONE[KINDS[placing].cat]};background:{CAT_TONE[KINDS[placing].cat]}18"></div>
      {/if}

      <!-- placed items -->
      {#each items as it (it.id)}
        {@const spec = KINDS[it.kind]}
        {@const hot = watching.includes(it.id) || spottedBy === it.id}
        <button class="absolute -translate-x-1/2 -translate-y-1/2" style="left:{it.x * 100}%;top:{it.y * 100}%"
          in:scale={{ start: 0.3, duration: settings.calm ? 0 : 420, easing: backOut }}
          onclick={(e) => { e.stopPropagation(); selected = selected === it.id ? null : it.id; sfx('click') }} onwheel={(e) => rotate(e, it.id)} aria-label={spec.name}>
          <span class="relative grid h-8 w-8 place-items-center rounded-md bg-ink-950/90 transition-transform duration-200 hover:scale-110 {hot ? 'scale-110' : ''}" style="box-shadow:inset 0 0 0 1.5px {hot ? '#FF3B4E' : CAT_TONE[spec.cat]}, 0 0 14px -2px {hot ? '#FF3B4E' : CAT_TONE[spec.cat]}; color:{hot ? '#FF6B79' : CAT_TONE[spec.cat]}">
            <Icon name={ICON[it.kind]} size={17} accent="currentColor" />
          </span>
          {#if selected === it.id}
            <span class="chamfer-sm glass absolute left-1/2 top-full z-10 mt-1.5 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap px-2 py-1" transition:scale={{ start: 0.9, duration: 150 }}>
              <span class="text-[11px] text-mist-100">{spec.name}</span>
              {#if it.angle !== undefined}<span class="hud-label !text-[9px]">scroll to aim</span>{/if}
              <span role="button" tabindex="0" class="grid h-5 w-5 place-items-center rounded-sm text-coral-400 hover:bg-coral-500/20" onclick={(e) => { e.stopPropagation(); remove(it.id) }} onkeydown={() => {}}><Icon name="close" size={12} /></span>
            </span>
          {/if}
        </button>
      {/each}

      <!-- compass + scale -->
      <div class="pointer-events-none absolute bottom-3 left-3 flex items-center gap-3 rounded-sm bg-ink-950/70 px-2.5 py-1.5 ring-1 ring-white/10">
        <span class="font-display text-[11px] text-amber-300">N ↑</span>
        <span class="h-px w-12 bg-mist-300"></span><span class="font-mono text-[10px] text-mist-300">25 m</span>
        <span class="font-mono text-[10px] text-mist-400">· 00:{String(Math.floor(t * 59)).padStart(2, '0')} night test</span>
      </div>
      {#if placing}
        <div class="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 chamfer-sm glass px-3 py-1.5 text-[12px] text-mist-100">
          Placing <span class="text-amber-300">{KINDS[placing].name}</span> · click the map · <span class="font-mono text-mist-400">Esc</span> to stop
        </div>
      {/if}
    </div>
  </div>

  <!-- ============ toolbox ============ -->
  <aside class="flex w-[310px] shrink-0 flex-col overflow-hidden border-l border-white/5 bg-ink-900/70">
    <!-- budget -->
    <div class="border-b border-white/5 p-3">
      <div class="flex items-baseline justify-between"><span class="hud-label">Budget</span><span class="font-mono text-[13px] num {left < 3000 ? 'text-coral-400' : 'text-mist-50'}">{cedi(left)} <span class="text-mist-400">/ {cedi(BUDGET)}</span></span></div>
      <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-950/80 ring-1 ring-white/5"><div class="kente-band h-full origin-left transition-transform duration-500 ease-out-expo" style="transform:scaleX({spent / BUDGET})"></div></div>
    </div>
    <div class="no-scrollbar min-h-0 flex-1 overflow-y-auto p-3">
      {#each GROUPS as g}
        <div class="mb-3">
          <div class="mb-1.5 flex items-center gap-2"><span class="h-2 w-2 rotate-45" style="background:{CAT_TONE[g.cat]}"></span><span class="hud-label" style="color:{CAT_TONE[g.cat]}">{g.cat}</span><span class="h-px flex-1 bg-white/5"></span></div>
          <div class="grid grid-cols-2 gap-1.5">
            {#each g.kinds as k}
              {@const spec = KINDS[k]}
              {@const afford = spec.cost <= left}
              <button class="chamfer-sm group relative flex items-center gap-2 bg-ink-800/80 p-2 text-left ring-1 transition duration-200 {placing === k ? 'ring-amber-400/70 bg-amber-400/10' : 'ring-white/[.06] hover:bg-ink-700/80'} {afford ? '' : 'opacity-40'}"
                onclick={() => { placing = placing === k ? null : k; sfx(afford ? 'click' : 'deny') }} onmouseenter={() => sfx('hover')} title={spec.blurb}>
                <span style="color:{CAT_TONE[spec.cat]}"><Icon name={ICON[k]} size={20} accent="currentColor" /></span>
                <span class="min-w-0"><span class="block truncate text-[12px] text-mist-50">{spec.name}</span><span class="block font-mono text-[10px] text-mist-400">{cedi(spec.cost)}</span></span>
              </button>
            {/each}
          </div>
        </div>
      {/each}
      <div class="mb-3">
        <div class="mb-1.5 flex items-center gap-2"><span class="hud-label">Placed</span><span class="font-mono text-[10px] text-mist-400">{items.length}</span><span class="h-px flex-1 bg-white/5"></span></div>
        <div class="flex flex-wrap gap-1">
          {#each items as it (it.id)}
            <button class="flex h-6 items-center gap-1 rounded-sm bg-ink-900/80 pl-1.5 pr-2 text-[11px] text-mist-200 ring-1 ring-white/[.06] hover:ring-coral-500/40" onclick={() => remove(it.id)} title="Remove">
              <span style="color:{CAT_TONE[KINDS[it.kind].cat]}"><Icon name={ICON[it.kind]} size={12} /></span>{KINDS[it.kind].name}
            </button>
          {/each}
        </div>
      </div>
      <div class="rounded-sm bg-ink-950/50 p-2.5 ring-1 ring-white/5">
        <div class="hud-label mb-1.5 flex items-center gap-1.5"><Icon name="shield" size={12} />Control types</div>
        <div class="space-y-1 text-[11.5px] leading-snug text-mist-300">
          <div><span style="color:{CAT_TONE.deterrent}">Deterrent</span> discourages.</div>
          <div><span style="color:{CAT_TONE.preventive}">Preventive</span> stops.</div>
          <div><span style="color:{CAT_TONE.detective}">Detective</span> notices.</div>
        </div>
      </div>
    </div>
    <!-- ratings + run -->
    <div class="border-t border-white/5 bg-ink-950/50 p-3">
      <div class="mb-2.5 grid grid-cols-3 gap-3">
        {#each [{ k: 'Deter', v: sim.deter, c: '#F2A541' }, { k: 'Detect', v: outcome ? outcome.detect : sim.detect, c: '#5FD39B' }, { k: 'Delay', v: sim.delay, c: '#4FD1D9' }] as r}
          <div>
            <div class="flex items-baseline justify-between"><span class="hud-label !text-[10px]">{r.k}</span><span class="font-mono text-[11px] text-mist-200 num">{pct(r.v)}</span></div>
            <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-ink-800"><div class="h-full origin-left rounded-full transition-transform duration-700 ease-out-expo" style="background:{r.c};box-shadow:0 0 8px {r.c};transform:scaleX({Math.max(0.02, r.v)})"></div></div>
          </div>
        {/each}
      </div>
      {#if outcome && !running}
        <div class="mb-2.5 flex items-center gap-2 rounded-sm px-2.5 py-2 text-[12.5px] ring-1 {outcome.detectedAt !== null ? 'bg-jade-400/10 text-jade-300 ring-jade-400/30' : outcome.stoppedAtDoor ? 'bg-amber-400/10 text-amber-300 ring-amber-400/30' : 'bg-alarm-500/10 text-alarm-400 ring-alarm-500/30'}">
          <Icon name={outcome.detectedAt !== null ? 'eye' : outcome.stoppedAtDoor ? 'lock' : 'skull'} size={16} />
          {outcome.detectedAt !== null ? `Spotted at ${pct(outcome.detectedAt)} of the route` : outcome.stoppedAtDoor ? 'Entry blocked, never seen' : 'Intruder reached the data centre'}
        </div>
      {/if}
      <button class="btn-plate w-full" onclick={runTest} disabled={running}><Icon name={running ? 'pause' : 'play'} size={13} />{running ? 'Night test running…' : runs ? 'Run again' : 'Run night test'}</button>
    </div>
  </aside>
</div>
  <StageFoot ready={false} checked={!!res && !running} score={res?.score ?? 0} oncontinue={() => res && onfinish(res)} label="Run the night test">
    {#snippet status()}<span class="hud-label">Place controls, then run the night test{runs > 1 ? ` · ${runs} runs` : ''}</span>{/snippet}
  </StageFoot>
</div>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') placing = null }} />
