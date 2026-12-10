<script lang="ts">
  import { onMount } from 'svelte'
  import { flip } from 'svelte/animate'
  import { fly } from 'svelte/transition'
  import Chip from '$lib/components/ui/Chip.svelte'
  import Icon, { type IconName } from '$lib/components/icons/Icon.svelte'
  import StageFoot from '../StageFoot.svelte'
  import type { FirewallStage, StageResult } from '../types'
  import { evaluate, conflicts, portLabel, toIptables, type Rule, type Packet } from '$lib/engines/firewall'
  import { game } from '$lib/state/game.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /**
   * Gatekeeper: live packet flow through the perimeter firewall. Every packet is decided by
   * the real rule engine (first match wins, implicit deny). The test board on the right shows
   * which required flows currently pass or fail; fix the table until they all go green.
   */
  let { stage, onfinish }: { stage: FirewallStage; onfinish: (r: StageResult) => void } = $props()
  let rules = $state<Rule[]>(stage.rules.map((r) => ({ ...r })))
  let palette = $state<Rule[]>((stage.palette ?? []).map((r) => ({ ...r })))
  let showPalette = $state(false)
  let checked = $state(false)
  let res = $state<StageResult | null>(null)
  let hits = $state<Record<string, number>>({ implicit: 0 })
  let flash = $state<Record<string, number>>({})
  let selected = $state(stage.rules[0]?.id ?? '')
  let exposed = $state(0)
  let stats = $state({ allowed: 0, denied: 0 })
  type Decision = { id: number; t: string; action: 'allow' | 'deny'; p: Packet; rule: string; evil: boolean }
  let log = $state<Decision[]>([])
  void log
  let logSeq = 0
  const clashes = $derived(conflicts(rules))
  const clashFor = (id: string) => clashes.find((c) => c.later === id || c.earlier === id)
  const idx = (id: string) => rules.findIndex((r) => r.id === id) + 1
  const sel = $derived(rules.find((r) => r.id === selected))

  // ---------- topology ----------
  type Zone = 'WAN' | 'FW' | 'DMZ' | 'LAN' | 'MGMT'
  const NODES: Record<Zone, { x: number; y: number; label: string; sub: string; icon: IconName; tone: string }> = {
    WAN: { x: 0.09, y: 0.5, label: 'Internet', sub: 'WAN', icon: 'globe', tone: '#7F92AE' },
    FW: { x: 0.42, y: 0.5, label: 'Gatekeeper', sub: 'fw-edge01', icon: 'gatekeeper', tone: '#4FD1D9' },
    DMZ: { x: 0.83, y: 0.17, label: 'DMZ', sub: '198.51.100.0/27', icon: 'server', tone: '#F2A541' },
    LAN: { x: 0.83, y: 0.5, label: 'Staff LAN', sub: '10.10.0.0/16', icon: 'user', tone: '#5FD39B' },
    MGMT: { x: 0.83, y: 0.83, label: 'Management', sub: '10.99.0.0/24', icon: 'lock', tone: '#E8684A' },
  }
  const IPS: Record<string, string> = { DMZ: '198.51.100.10', LAN: '10.10.31.44', MGMT: '10.99.0.5', WAN: '203.0.113.50' }
  const PORT_TONE: Record<number, string> = { 443: '#4FD1D9', 25: '#FFC874', 53: '#5FD39B', 3389: '#FF3B4E', 22: '#F28A6F', 445: '#F28A6F', 23: '#F28A6F' }

  type Flow = { p: Packet; evil: boolean; w: number }
  const FLOWS: Flow[] = stage.flows.map((f) => ({ p: f.p, evil: !!f.evil, w: f.w }))
  const TOTAL_W = FLOWS.reduce((s, f) => s + f.w, 0)
  const pickFlow = () => { let r = Math.random() * TOTAL_W; for (const f of FLOWS) { if ((r -= f.w) < 0) return f } return FLOWS[0] }

  let canvas: HTMLCanvasElement
  let wrap: HTMLDivElement
  let breach = $state(0) // timestamp of last allowed attack to MGMT (drives node alarm)

  function bump(id: string) {
    hits[id] = (hits[id] ?? 0) + 1
    flash[id] = performance.now()
  }

  onMount(() => {
    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(devicePixelRatio || 1, 1.5)
    let w = 0, h = 0, raf = 0, last = performance.now(), acc = 0
    const resize = () => { w = wrap.clientWidth; h = wrap.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(wrap)

    type Dot = { flow: Flow; a: Zone; b: Zone; t: number; speed: number; color: string; stage: 0 | 1; verdict?: 'allow' | 'deny'; ruleId?: string | null; fade: number; trail: [number, number][] }
    type Spark = { x: number; y: number; t: number; color: string }
    let dots: Dot[] = []
    let sparks: Spark[] = []
    const pos = (z: Zone) => [NODES[z].x * w, NODES[z].y * h] as const

    function spawn() {
      const flow = pickFlow()
      const color = PORT_TONE[flow.p.dport ?? 0] ?? '#C9D6E8'
      dots.push({ flow, a: flow.p.srcZone as Zone, b: 'FW', t: 0, speed: 0.55 + Math.random() * 0.35, color, stage: 0, fade: 1, trail: [] })
    }

    const linkDash = (x1: number, y1: number, x2: number, y2: number, color: string, t: number, active: boolean) => {
      ctx.strokeStyle = 'rgba(58,77,107,.55)'; ctx.lineWidth = 6; ctx.setLineDash([])
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
      ctx.strokeStyle = active ? color : 'rgba(127,146,174,.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 8]); ctx.lineDashOffset = -t * 0.03
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([])
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const density = settings.calm ? 0.35 : Math.max(0.35, settings.density)
      acc += dt * 9 * density
      while (acc > 1) { spawn(); acc-- }

      ctx.clearRect(0, 0, w, h)
      const [fx, fy] = pos('FW')
      for (const z of ['WAN', 'DMZ', 'LAN', 'MGMT'] as Zone[]) {
        const [x, y] = pos(z)
        linkDash(x, y, fx, fy, NODES[z].tone, now, true)
      }

      for (const d of dots) {
        d.t += dt * d.speed
        const [x1, y1] = pos(d.a), [x2, y2] = pos(d.b)
        const tt = d.verdict === 'deny' && d.stage === 1 ? d.t : Math.min(1, d.t)
        const x = x1 + (x2 - x1) * tt, y = y1 + (y2 - y1) * tt
        d.trail.push([x, y]); if (d.trail.length > 7) d.trail.shift()
        if (d.stage === 0 && d.t >= 1) {
          // Packet reaches the firewall: the REAL rule engine decides.
          const v = evaluate(rules, d.flow.p)
          d.verdict = v.action; d.ruleId = v.ruleId
          bump(v.ruleId ?? 'implicit')
          if (Math.random() < 0.6 || d.flow.evil) log = [{ id: ++logSeq, t: game.time + ':' + String(Math.floor((now / 1000) % 60)).padStart(2, '0'), action: v.action, p: d.flow.p, rule: v.ruleId ? '#' + idx(v.ruleId) : 'implicit', evil: d.flow.evil }, ...log].slice(0, 9)
          d.stage = 1; d.t = 0; d.a = 'FW'
          if (v.action === 'allow') {
            d.b = d.flow.p.dstZone as Zone; stats.allowed++
            if (d.flow.evil) { d.color = '#FF3B4E' }
          } else {
            // bounce back toward the source and burst
            d.b = d.flow.p.srcZone as Zone; d.speed *= 0.9; stats.denied++
            sparks.push({ x: fx, y: fy, t: 0, color: d.flow.evil ? '#E8684A' : '#7F92AE' })
          }
        } else if (d.stage === 1) {
          if (d.verdict === 'deny') d.fade -= dt * 3.2
          else if (d.t >= 1) {
            d.fade = 0
            if (d.flow.evil) { exposed++; breach = performance.now(); const [mx, my] = pos(d.b); sparks.push({ x: mx, y: my, t: 0, color: '#FF3B4E' }) }
          }
        }
        // draw trail + head
        const alpha = Math.max(0, d.fade)
        for (let i = 0; i < d.trail.length; i++) {
          const [tx, ty] = d.trail[i]
          ctx.globalAlpha = alpha * (i / d.trail.length) * 0.5
          ctx.fillStyle = d.color
          ctx.beginPath(); ctx.arc(tx, ty, 2, 0, Math.PI * 2); ctx.fill()
        }
        ctx.globalAlpha = alpha
        ctx.fillStyle = d.color
        ctx.shadowColor = d.color; ctx.shadowBlur = settings.quality === 'low' ? 0 : 10
        ctx.beginPath(); ctx.arc(x, y, d.flow.evil ? 4.5 : 3.5, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0; ctx.globalAlpha = 1
      }
      dots = dots.filter((d) => d.fade > 0)

      for (const s of sparks) {
        s.t += dt * 1.8
        ctx.strokeStyle = s.color; ctx.globalAlpha = Math.max(0, 1 - s.t); ctx.lineWidth = 2
        ctx.beginPath(); ctx.arc(s.x, s.y, 28 + s.t * 40, 0, Math.PI * 2); ctx.stroke()
        ctx.globalAlpha = 1
      }
      sparks = sparks.filter((s) => s.t < 1)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(frame) } }
    document.addEventListener('visibilitychange', vis)

    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', vis) }
  })

  let pulse = $state(0)
  const tests = $derived(stage.flows.map((f) => ({ ...f, got: evaluate(rules, f.p).action })))
  const passing = $derived(tests.filter((t) => t.got === t.want).length)
  const fixed = $derived(passing === tests.length)
  const mgmtHot = $derived(pulse - breach < 900 && !fixed)
  onMount(() => { const iv = setInterval(() => (pulse = performance.now()), 300); return () => clearInterval(iv) })
  const recently = (id: string) => (pulse || 0) - (flash[id] ?? -1e9) < 350
  let wasFixed = false
  function checkFixed() {
    if (fixed && !wasFixed) sfx('success')
    wasFixed = fixed
  }
  function add(r: Rule) {
    rules = [r, ...rules]
    palette = palette.filter((p) => p.id !== r.id)
    selected = r.id
    showPalette = false
    sfx('place')
    checkFixed()
  }
  function commit() {
    const score = passing / tests.length
    res = { score, evidence: [{ concept: stage.concept, ok: score >= 0.85 }, ...(clashes.length ? [{ concept: 'rule-order', ok: false }] : [])], notes: [] }
    checked = true
    sfx(score >= 0.85 ? 'success' : 'notify')
  }
  // ---------- drag reorder ----------
  let dragId = $state<string | null>(null)
  let overId = $state<string | null>(null)
  function drop(target: string) {
    if (!dragId || dragId === target) return
    const from = rules.findIndex((r) => r.id === dragId), to = rules.findIndex((r) => r.id === target)
    const next = [...rules]; const [m] = next.splice(from, 1); next.splice(to, 0, m)
    rules = next; sfx('place'); dragId = overId = null
    checkFixed()
  }
  function move(id: string, d: -1 | 1) {
    const i = rules.findIndex((r) => r.id === id), j = i + d
    if (j < 0 || j >= rules.length) return
    const next = [...rules]; [next[i], next[j]] = [next[j], next[i]]; rules = next; sfx('place'); checkFixed()
  }
  function toggle(id: string) {
    rules = rules.map((r) => (r.id === id ? { ...r, enabled: r.enabled === false } : r)); sfx('toggle'); checkFixed()
  }
</script>

<div class="flex h-full flex-col">
    <div class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-px bg-ink-950/60">
      <!-- ============ live topology ============ -->
      <section class="relative flex min-h-0 flex-col bg-ink-900/50">
        <div class="flex items-center gap-2 border-b border-white/5 px-4 py-2.5">
          <span class="hud-label">Live traffic</span>
          <div class="ml-auto flex items-center gap-3 text-[11px] text-mist-300">
            {#each [['#4FD1D9', 'HTTPS'], ['#5FD39B', 'DNS'], ['#FFC874', 'SMTP'], ['#FF3B4E', 'RDP'], ['#F28A6F', 'Scan']] as [c, l]}
              <span class="flex items-center gap-1"><span class="h-2 w-2 rounded-full" style="background:{c};box-shadow:0 0 6px {c}"></span>{l}</span>
            {/each}
          </div>
        </div>
        <div bind:this={wrap} class="relative min-h-0 flex-1">
          <div class="pointer-events-none absolute inset-0 opacity-40" style="background-image:radial-gradient(rgba(79,209,217,.18) 1px, transparent 1px);background-size:22px 22px"></div>
          {#each [
            { x: 0.015, y: 0.3, w: 0.15, h: 0.4, l: 'Untrusted', c: '127,146,174' },
            { x: 0.71, y: 0.03, w: 0.25, h: 0.29, l: 'Screened subnet', c: '242,165,65' },
            { x: 0.71, y: 0.36, w: 0.25, h: 0.61, l: 'Internal · trusted', c: '95,211,155' },
          ] as zp}
            <div class="pointer-events-none absolute rounded-md" style="left:{zp.x * 100}%;top:{zp.y * 100}%;width:{zp.w * 100}%;height:{zp.h * 100}%;background:linear-gradient(180deg,rgba({zp.c},.07),rgba({zp.c},.02));box-shadow:inset 0 0 0 1px rgba({zp.c},.22)">
              <span class="absolute left-2 top-1.5 font-cond text-[10px] font-semibold uppercase tracking-hud" style="color:rgba({zp.c},.8)">{zp.l}</span>
            </div>
          {/each}
          <div class="pointer-events-none absolute bottom-3 top-3 w-px" style="left:42%;background:repeating-linear-gradient(transparent 0 6px, rgba(79,209,217,.35) 6px 12px)"></div>
          <span class="pointer-events-none absolute top-2 -translate-x-1/2 font-cond text-[10px] font-semibold uppercase tracking-hud text-cyan-400/70" style="left:42%">Perimeter</span>
          <canvas bind:this={canvas} class="absolute inset-0 h-full w-full"></canvas>
          {#each Object.entries(NODES) as [z, n] (z)}
            {@const hot = z === 'MGMT' && mgmtHot}
            <div class="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-center" style="left:{n.x * 100}%;top:{n.y * 100}%">
              <div class="relative mx-auto grid place-items-center {z === 'FW' ? 'h-20 w-20' : 'h-14 w-14'}">
                {#if hot}<span class="absolute inset-[-10px] animate-pulse-ring rounded-full bg-alarm-500/40"></span>{/if}
                <span class="chamfer absolute inset-0 transition-colors duration-300 {hot ? 'bg-alarm-500/30' : 'bg-ink-900/95'}" style="box-shadow:inset 0 0 0 1.5px {hot ? '#FF3B4E' : n.tone}, 0 0 24px -6px {n.tone}"></span>
                <span class="relative" style="color:{hot ? '#FF6B79' : n.tone}"><Icon name={n.icon} size={z === 'FW' ? 34 : 24} accent="currentColor" /></span>
              </div>
              <div class="mt-1.5 font-display text-[11px] text-mist-50">{n.label}</div>
              <div class="font-mono text-[10px] text-mist-400">{n.sub}</div>
              {#if z === 'MGMT'}
                <div class="mt-1">{#if fixed}<Chip tone="jade" class="!h-5 !text-[10px]">Sealed</Chip>{:else if exposed}<Chip tone="alarm" pulse class="!h-5 !text-[10px]">Hits · {exposed}</Chip>{/if}</div>
              {/if}
            </div>
          {/each}
        </div>
      </section>

      <!-- ============ rule table ============ -->
      <section class="flex min-h-0 flex-col bg-ink-900/70">
        <div class="flex items-center gap-2 border-b border-white/5 px-4 py-2.5">
          <span class="hud-label">Rules · WAN interface</span>
          <span class="font-mono text-[10px] text-mist-400">first match wins</span>
          <div class="ml-auto flex items-center gap-2">
            {#if clashes.length}<Chip tone="amber"><Icon name="warn" size={11} />{clashes.length} conflict</Chip>{:else}<Chip tone="jade"><Icon name="check" size={11} />Clean</Chip>{/if}
            {#if palette.length}<button class="flex h-7 items-center gap-1.5 rounded-sm bg-ink-700/70 px-2.5 text-[11px] text-mist-200 ring-1 ring-white/10 hover:text-amber-300" onclick={() => (showPalette = !showPalette)}><Icon name="plus" size={12} />Rule</button>{/if}
          </div>
        </div>
        {#if showPalette}
          <div class="grid gap-1 border-b border-white/5 bg-ink-950/70 p-2" in:fly={{ y: -6, duration: settings.calm ? 0 : 200 }}>
            {#each palette as p (p.id)}
              <button class="tile !py-1.5 font-mono !text-[12px]" onclick={() => add(p)}>
                <span class="font-cond font-bold uppercase {p.action === 'allow' ? 'text-jade-300' : 'text-coral-400'}">{p.action}</span>
                {p.proto} {p.src} → {p.dst}:{portLabel(p.dport)} <span class="ml-auto truncate font-sans text-mist-400">{p.comment}</span>
              </button>
            {/each}
          </div>
        {/if}
        <div class="grid grid-cols-[22px_26px_66px_44px_minmax(0,1fr)_minmax(0,1fr)_86px_62px_34px] items-center gap-2 border-b border-white/5 bg-ink-800/60 px-3 py-1.5 font-cond text-[10.5px] font-semibold uppercase tracking-hud text-mist-400">
          <span></span><span>#</span><span>Action</span><span>Proto</span><span>Source</span><span>Destination</span><span>Port</span><span class="text-right">Hits</span><span></span>
        </div>
        <div class="no-scrollbar min-h-0 flex-1 overflow-y-auto" role="listbox" aria-label="Firewall rules, drag to reorder">
          {#each rules as r, i (r.id)}
            {@const c = clashFor(r.id)}
            {@const off = r.enabled === false}
            <div animate:flip={{ duration: settings.calm ? 0 : 380 }}
              class="rule group relative border-b border-white/[.04] transition-colors {selected === r.id ? 'bg-cyan-400/[.06]' : 'hover:bg-white/[.03]'} {overId === r.id ? 'shadow-[inset_0_2px_0_#F2A541]' : ''} {dragId === r.id ? 'opacity-40' : ''}"
              draggable="true" role="option" aria-selected={selected === r.id}
              ondragstart={(e) => { dragId = r.id; e.dataTransfer?.setData('text/plain', r.id); sfx('click') }}
              ondragover={(e) => { e.preventDefault(); overId = r.id }} ondragleave={() => (overId = overId === r.id ? null : overId)}
              ondrop={(e) => { e.preventDefault(); drop(r.id) }} ondragend={() => (dragId = overId = null)}
              onclick={() => { selected = r.id; sfx('click') }} onkeydown={() => {}} tabindex="-1">
              {#if c && c.earlier === r.id}<span class="absolute inset-y-0 left-0 w-[3px] bg-alarm-500 shadow-[0_0_10px_#FF3B4E]"></span>{/if}
              <div class="grid grid-cols-[22px_26px_66px_44px_minmax(0,1fr)_minmax(0,1fr)_86px_62px_34px] items-center gap-2 px-3 pt-2 {off ? 'opacity-40' : ''}">
                <span class="cursor-grab text-mist-400 opacity-50 transition group-hover:opacity-100"><Icon name="grip" size={14} /></span>
                <span class="font-mono text-[12px] text-mist-400">{i + 1}</span>
                <span class="chamfer-sm px-1.5 py-0.5 text-center font-cond text-[11px] font-bold uppercase tracking-hud {r.action === 'allow' ? 'bg-jade-400/15 text-jade-300' : 'bg-coral-500/15 text-coral-400'}">{r.action}</span>
                <span class="font-mono text-[11.5px] uppercase text-mist-300">{r.proto}</span>
                <span class="truncate font-mono text-[12px] {r.src === 'any' && r.action === 'allow' ? 'text-amber-300' : 'text-mist-100'}">{r.src}</span>
                <span class="truncate font-mono text-[12px] text-mist-100">{r.dst}</span>
                <span class="truncate font-mono text-[12px] {r.dport === 3389 ? 'text-alarm-400' : 'text-cyan-300'}">{portLabel(r.dport)}</span>
                <span class="text-right font-mono text-[12px] num transition-colors duration-300 {recently(r.id) ? 'text-amber-300 text-glow-amber' : 'text-mist-300'}">{(hits[r.id] ?? 0).toLocaleString()}</span>
                <button class="relative h-4 w-7 rounded-full transition {off ? 'bg-ink-600' : 'bg-jade-500/70'}" aria-label="Enable rule {i + 1}" onclick={(e) => { e.stopPropagation(); toggle(r.id) }}>
                  <span class="absolute top-0.5 h-3 w-3 rounded-full bg-mist-50 shadow transition-all {off ? 'left-0.5' : 'left-[14px]'}"></span>
                </button>
              </div>
              <div class="flex items-center gap-2 pb-2 pl-[60px] pr-3 pt-0.5">
                <span class="truncate text-[11.5px] {c && c.earlier === r.id ? 'text-coral-400' : 'text-mist-400'}">{r.comment}</span>
                {#if c && c.earlier === r.id}<Chip tone="alarm" class="!h-[18px] shrink-0 !text-[9.5px]">Overrides #{idx(c.later)}</Chip>{/if}
                {#if c && c.later === r.id}<Chip tone="amber" class="!h-[18px] shrink-0 !text-[9.5px]">Bypassed by #{idx(c.earlier)}</Chip>{/if}
                <span class="ml-auto flex gap-0.5 opacity-0 transition group-hover:opacity-100">
                  <button class="grid h-5 w-5 place-items-center rounded-sm text-mist-300 hover:bg-white/10" aria-label="Move up" onclick={(e) => { e.stopPropagation(); move(r.id, -1) }}><Icon name="chevronDown" size={12} class="rotate-180" /></button>
                  <button class="grid h-5 w-5 place-items-center rounded-sm text-mist-300 hover:bg-white/10" aria-label="Move down" onclick={(e) => { e.stopPropagation(); move(r.id, 1) }}><Icon name="chevronDown" size={12} /></button>
                </span>
              </div>
            </div>
          {/each}
          <!-- implicit deny -->
          <div class="grid grid-cols-[22px_26px_66px_44px_minmax(0,1fr)_minmax(0,1fr)_86px_62px_34px] items-center gap-2 border-b border-dashed border-white/10 bg-ink-950/40 px-3 py-2.5">
            <span class="text-mist-400"><Icon name="lock" size={13} /></span>
            <span class="font-mono text-[12px] text-mist-400">∞</span>
            <span class="chamfer-sm bg-coral-500/10 px-1.5 py-0.5 text-center font-cond text-[11px] font-bold uppercase tracking-hud text-coral-400/80">deny</span>
            <span class="font-mono text-[11.5px] text-mist-400">ANY</span>
            <span class="font-mono text-[12px] text-mist-400">any</span>
            <span class="font-mono text-[12px] text-mist-400">any</span>
            <span class="font-mono text-[12px] italic text-mist-400">implicit</span>
            <span class="text-right font-mono text-[12px] num {recently('implicit') ? 'text-amber-300 text-glow-amber' : 'text-mist-400'}">{hits.implicit.toLocaleString()}</span>
            <span></span>
          </div>
        </div>
        <!-- required flows: live test board -->
        <div class="border-t border-white/5 px-3 pb-2 pt-2.5">
          <div class="hud-label mb-1 flex items-center gap-2">Required flows <span class="h-px flex-1 bg-white/5"></span><span class="font-mono normal-case tracking-normal">{passing}/{tests.length}</span></div>
          <div class="no-scrollbar max-h-[150px] overflow-y-auto">
            {#each tests as t}
              <div class="grid grid-cols-[16px_1fr_auto] items-center gap-2 py-[3px] text-[12px]">
                <Icon name={t.got === t.want ? 'check' : 'close'} size={13} class={t.got === t.want ? 'text-jade-400' : 'text-alarm-400'} />
                <span class="truncate {t.got === t.want ? 'text-mist-200' : 'text-mist-50'}">{t.label}</span>
                <span class="font-mono text-[10.5px] uppercase {t.want === 'allow' ? 'text-jade-300' : 'text-coral-400'}">must {t.want === 'allow' ? 'pass' : 'drop'}</span>
              </div>
            {/each}
          </div>
        </div>
        <!-- iptables preview of the selected rule -->
        {#if sel}
          <div class="border-t border-white/5 bg-ink-950/70 p-3">
            <div class="hud-label mb-1.5 flex items-center gap-2"><Icon name="flow" size={12} />Rule {idx(sel.id)} as iptables</div>
            <code class="block overflow-hidden text-ellipsis whitespace-nowrap rounded-sm bg-black/40 px-3 py-2 font-mono text-[12px] ring-1 ring-white/5">
              <span class="text-mist-400">$</span> <span class="text-cyan-300">iptables</span> <span class="text-mist-100">{toIptables(sel, { WAN: 'eth0', DMZ: 'eth1', LAN: 'eth2', MGMT: 'eth3', GUEST: 'eth4' })}</span>
            </code>
            <div class="mt-2 flex items-center gap-2 text-[11.5px] text-mist-300">
              <Icon name="bulb" size={13} class="text-amber-400" />
              {#if fixed}Every required flow behaves. First match wins, so order matters.{:else}Click a red test, then ask: which rule matches it first?{/if}
            </div>
          </div>
        {/if}
      </section>
    </div>
  <StageFoot {checked} score={res?.score ?? 0} oncheck={commit} oncontinue={() => res && onfinish(res)} label="Commit rules">
    {#snippet status()}<span class="hud-label"><span class="text-jade-400">▲</span> {stats.allowed} allowed · <span class="text-coral-400">▼</span> {stats.denied} denied · {passing}/{tests.length} tests pass</span>{/snippet}
  </StageFoot>
</div>

<style>
  @keyframes decIn { from { opacity: 0; transform: translateY(-6px); background: rgba(242, 165, 65, 0.12); } to { opacity: 1; transform: none; } }
</style>
