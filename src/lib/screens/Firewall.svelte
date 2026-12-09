<script lang="ts">
  import { onMount } from 'svelte'
  import { flip } from 'svelte/animate'
  import Stage from '$lib/components/scene/Stage.svelte'
  import AppWindow from '$lib/components/ui/AppWindow.svelte'
  import Chip from '$lib/components/ui/Chip.svelte'
  import Icon, { type IconName } from '$lib/components/icons/Icon.svelte'
  import { envUrl } from '$lib/data/assets'
  import { evaluate, conflicts, portLabel, toIptables, type Rule, type Packet } from '$lib/engines/firewall'
  import { game } from '$lib/state/game.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx, music } from '$lib/audio/audio'

  /**
   * Gatekeeper: live packet flow through the perimeter firewall. Every packet is decided by
   * the real rule engine (first match wins, implicit deny). A vendor "temporary" RDP rule sits
   * above the management deny, so internet scans reach the jump hosts until the player fixes it.
   */
  let rules = $state<Rule[]>([
    { id: 'r1', action: 'allow', proto: 'tcp', src: 'WAN', dst: 'DMZ', dport: 443, comment: 'Public payments site' },
    { id: 'r2', action: 'allow', proto: 'tcp', src: 'WAN', dst: 'DMZ', dport: 25, comment: 'Inbound mail relay' },
    { id: 'r3', action: 'allow', proto: 'tcp', src: 'any', dst: 'MGMT', dport: 3389, comment: 'TEMP vendor access, F. Quaye MSP', log: false },
    { id: 'r4', action: 'deny', proto: 'tcp', src: 'WAN', dst: 'MGMT', dport: 'any', comment: 'No admin from internet', log: true },
    { id: 'r5', action: 'allow', proto: 'tcp', src: 'LAN', dst: 'WAN', dport: 443, comment: 'Staff web' },
    { id: 'r6', action: 'allow', proto: 'udp', src: 'LAN', dst: 'WAN', dport: 53, comment: 'DNS to resolver' },
  ])
  let hits = $state<Record<string, number>>({ r1: 18210, r2: 2290, r3: 41, r4: 655, r5: 30442, r6: 51007, implicit: 3108 })
  let flash = $state<Record<string, number>>({})
  let selected = $state('r3')
  let exposed = $state(41)
  let stats = $state({ allowed: 0, denied: 0 })
  let fixed = $state(false)
  type Decision = { id: number; t: string; action: 'allow' | 'deny'; p: Packet; rule: string; evil: boolean }
  let log = $state<Decision[]>([])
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
  const IPS: Record<string, string> = { DMZ: '198.51.100.10', LAN: '10.10.31.44', MGMT: '10.99.0.5', WAN: '93.184.216.34' }
  const PORT_TONE: Record<number, string> = { 443: '#4FD1D9', 25: '#FFC874', 53: '#5FD39B', 3389: '#FF3B4E', 22: '#F28A6F', 445: '#F28A6F', 23: '#F28A6F' }

  type Flow = { p: Packet; evil: boolean; w: number }
  const FLOWS: Flow[] = [
    { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '192.0.2.10', dstZone: 'DMZ', dstIp: IPS.DMZ, dport: 443 }, evil: false, w: 30 },
    { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '192.0.2.88', dstZone: 'DMZ', dstIp: IPS.DMZ, dport: 25 }, evil: false, w: 6 },
    { p: { proto: 'tcp', srcZone: 'LAN', srcIp: IPS.LAN, dstZone: 'WAN', dstIp: IPS.WAN, dport: 443 }, evil: false, w: 26 },
    { p: { proto: 'udp', srcZone: 'LAN', srcIp: IPS.LAN, dstZone: 'WAN', dstIp: '192.0.2.53', dport: 53 }, evil: false, w: 18 },
    { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '203.0.113.77', dstZone: 'MGMT', dstIp: IPS.MGMT, dport: 3389 }, evil: true, w: 9 },
    { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '203.0.113.12', dstZone: 'MGMT', dstIp: IPS.MGMT, dport: 22 }, evil: true, w: 5 },
    { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '203.0.113.40', dstZone: 'LAN', dstIp: IPS.LAN, dport: 445 }, evil: true, w: 6 },
    { p: { proto: 'tcp', srcZone: 'WAN', srcIp: '203.0.113.40', dstZone: 'DMZ', dstIp: IPS.DMZ, dport: 23 }, evil: true, w: 4 },
  ]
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
    music('investigate')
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
            if (d.flow.evil && d.b === 'MGMT') { exposed++; breach = performance.now(); const [mx, my] = pos('MGMT'); sparks.push({ x: mx, y: my, t: 0, color: '#FF3B4E' }) }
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

    const t = setTimeout(() => game.say({ from: 'ines', text: 'Your RDP port answers from the internet. Rule order is letting me in.' }, 12000), 1600)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(t); document.removeEventListener('visibilitychange', vis) }
  })

  let pulse = $state(0)
  const mgmtHot = $derived(pulse - breach < 900 && !fixed)
  onMount(() => { const iv = setInterval(() => (pulse = performance.now()), 300); return () => clearInterval(iv) })
  const recently = (id: string) => (pulse || 0) - (flash[id] ?? -1e9) < 350

  function checkFixed() {
    const v = evaluate(rules, FLOWS[4].p)
    if (v.action === 'deny' && !fixed) {
      fixed = true
      sfx('success')
      game.threat = Math.max(1, game.threat - 1); game.trust += 5; game.xp += 200
      game.say({ from: 'efua', expr: 'neutral', text: 'RDP is closed to the internet. First match wins, so order matters.' })
    }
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

<Stage src={envUrl('noc')} imgClass="brightness-[.5]" depth={8}>
  {#snippet overlay()}<div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(6,10,20,.8))]"></div>{/snippet}
</Stage>

<div class="absolute inset-x-5 bottom-5 top-[76px] z-10 flex">
  <AppWindow title="Gatekeeper" subtitle="Perimeter firewall · fw-edge01" icon="gatekeeper" accent="cyan" class="flex-1">
    {#snippet status()}
      <span class="flex items-center gap-3 font-mono text-[11px] text-mist-300">
        <span><span class="text-jade-400">▲</span> <span class="num text-mist-100">{stats.allowed}</span> allowed</span>
        <span><span class="text-coral-400">▼</span> <span class="num text-mist-100">{stats.denied}</span> denied</span>
      </span>
    {/snippet}
    <div class="grid h-full grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-px bg-ink-950/60">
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
                <div class="mt-1">{#if fixed}<Chip tone="jade" class="!h-5 !text-[10px]">Sealed</Chip>{:else}<Chip tone="alarm" pulse class="!h-5 !text-[10px]">RDP exposed · {exposed}</Chip>{/if}</div>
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
            <button class="flex h-7 items-center gap-1.5 rounded-sm bg-ink-700/70 px-2.5 text-[11px] text-mist-200 ring-1 ring-white/10 hover:text-amber-300"><Icon name="plus" size={12} />Rule</button>
          </div>
        </div>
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
        <!-- live decision log -->
        <div class="border-t border-white/5 px-3 pb-2 pt-2.5">
          <div class="hud-label mb-1 flex items-center gap-2">Decisions <span class="h-px flex-1 bg-white/5"></span><span class="font-mono normal-case tracking-normal">live</span></div>
          <div class="h-[150px] overflow-hidden">
            {#each log as d (d.id)}
              <div class="dec grid grid-cols-[64px_52px_1fr_auto] items-center gap-2 py-[2px] font-mono text-[11px] {d.evil && d.action === 'allow' ? 'text-alarm-400' : ''}">
                <span class="text-mist-400 num">{d.t}</span>
                <span class="font-bold uppercase {d.action === 'allow' ? (d.evil ? 'text-alarm-400' : 'text-jade-400') : 'text-coral-400'}">{d.action === 'allow' ? 'pass' : 'drop'}</span>
                <span class="truncate {d.evil ? '' : 'text-mist-200'}">{d.p.proto} {d.p.srcIp} → {d.p.dstZone}:{d.p.dport}</span>
                <span class="text-mist-400">{d.rule}</span>
              </div>
            {/each}
          </div>
        </div>
        <!-- iptables preview of the selected rule -->
        {#if sel}
          <div class="border-t border-white/5 bg-ink-950/70 p-3">
            <div class="hud-label mb-1.5 flex items-center gap-2"><Icon name="flow" size={12} />Rule {idx(sel.id)} as iptables</div>
            <code class="block overflow-hidden text-ellipsis whitespace-nowrap rounded-sm bg-black/40 px-3 py-2 font-mono text-[12px] ring-1 ring-white/5">
              <span class="text-mist-400">$</span> <span class="text-cyan-300">iptables</span> <span class="text-mist-100">{toIptables(sel, { WAN: 'eth0', DMZ: 'eth1', LAN: 'eth2', MGMT: 'eth3' })}</span>
            </code>
            <div class="mt-2 flex items-center gap-2 text-[11.5px] text-mist-300">
              <Icon name="bulb" size={13} class="text-amber-400" />
              {#if fixed}Internet RDP now hits the deny. Logged and dropped.{:else}Internet RDP is reaching Management. Which rule matches first?{/if}
            </div>
          </div>
        {/if}
      </section>
    </div>
  </AppWindow>
</div>

<style>
  .dec { animation: decIn 0.5s cubic-bezier(.16, 1, .3, 1); }
  @keyframes decIn { from { opacity: 0; transform: translateY(-6px); background: rgba(242, 165, 65, 0.12); } to { opacity: 1; transform: none; } }
</style>
