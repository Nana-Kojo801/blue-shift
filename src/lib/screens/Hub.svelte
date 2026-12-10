<script lang="ts">
  import { onMount } from 'svelte'
  import Stage from '$lib/components/scene/Stage.svelte'
  import Dust from '$lib/components/chrome/Dust.svelte'
  import Dock from '$lib/components/hud/Dock.svelte'
  import Icon, { type IconName } from '$lib/components/icons/Icon.svelte'
  import { fly, scale } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import { envUrl, sprite } from '$lib/data/assets'
  import { router } from '$lib/state/router.svelte'
  import { game } from '$lib/state/game.svelte'
  import { save } from '$lib/state/save.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { SHIFTS } from '$lib/data/shifts'
  import { loadShift } from '$lib/data/missions'
  import { currentShift, unlocked, done, nextMission, shiftUnlocked } from '$lib/state/progress'
  import type { Mission } from '$lib/mission/types'
  import { sfx, music } from '$lib/audio/audio'
  import { seeded } from '$lib/utils'

  /**
   * The office hub: SikaRail's security floor at blue hour. Everything here is a door to a
   * tool or a scene. Ambient life: walkers, flickering lamps, blinking rack LEDs, city lights,
   * dust, a plane crossing the sky. Coordinates are % of the painting (see Stage).
   */
  type Place = Mission['place']
  type Spot = { id: Place; x: number; y: number; label: string; icon: IconName; tone: string }
  /** Painted places on the hub; other places appear in the "Around SikaRail" strip. */
  const SPOTS: Spot[] = [
    { id: 'server', x: 8.5, y: 42, label: 'Server room', icon: 'server', tone: '#FF3B4E' },
    { id: 'campus', x: 28, y: 33, label: 'Campus', icon: 'map', tone: '#5FD39B' },
    { id: 'meeting', x: 46, y: 44, label: 'Meeting room', icon: 'user', tone: '#C9D6E8' },
    { id: 'desk', x: 68.6, y: 52.5, label: 'Your desk', icon: 'lantern', tone: '#F2A541' },
    { id: 'noc', x: 90, y: 41, label: 'Network room', icon: 'gatekeeper', tone: '#4FD1D9' },
  ]
  const AWAY: { id: Place; label: string; icon: IconName }[] = [
    { id: 'lobby', label: 'Lobby', icon: 'door' }, { id: 'canteen', label: 'Canteen', icon: 'coffee' }, { id: 'office', label: "Efua's office", icon: 'shield' },
    { id: 'cafe', label: 'Café, Osu', icon: 'wifi' }, { id: 'branch', label: 'Branch', icon: 'route' }, { id: 'lab', label: 'Forensics lab', icon: 'search' },
  ]
  const shiftN = currentShift()
  const meta = SHIFTS[shiftN - 1]
  let missions = $state<Mission[]>([])
  let openPlace = $state<Place | null>(null)
  const at = (p: Place) => missions.filter((m) => m.place === p)
  const live = (p: Place) => at(p).some((m) => unlocked(m.id) && !done(m.id))
  const dueCount = $derived(save.due().length)
  function go(m: Mission) { if (!unlocked(m.id)) { sfx('deny'); return } sfx('click'); router.go('mission', m.id) }
  function openSpot(p: Place) {
    const list = at(p).filter((m) => unlocked(m.id))
    if (list.length === 1 && !done(list[0].id)) { go(list[0]); return }
    openPlace = openPlace === p ? null : p
    sfx('click')
  }
  const LAMPS = [
    { x: 37.7, y: 25.5, s: 1.2 }, { x: 44.7, y: 31, s: 0.8 }, { x: 49.5, y: 34.5, s: 0.6 },
    { x: 68.6, y: 25.5, s: 1.2 }, { x: 65.5, y: 31.5, s: 0.8 }, { x: 63.4, y: 34.5, s: 0.6 }, { x: 76.1, y: 33, s: 0.7 },
    { x: 43, y: 54.5, s: 0.9 }, { x: 77.8, y: 55.5, s: 0.9 },
  ]
  // Rack LEDs inside the glass server room (left wall).
  const r = seeded(7)
  const LEDS = Array.from({ length: 46 }, () => ({
    x: 0.6 + r() * 11, y: 28 + r() * 40, c: r() < 0.7 ? '#4FD1D9' : r() < 0.6 ? '#5FD39B' : '#F2A541', d: (r() * 3).toFixed(2), t: (0.6 + r() * 2.2).toFixed(2),
  }))
  // City lights twinkling through the windows.
  const CITY = Array.from({ length: 34 }, () => ({ x: 19 + r() * 18, y: 43 + r() * 17, d: (r() * 6).toFixed(2), t: (2 + r() * 4).toFixed(2) }))

  type Walker = { id: number; img: string; dir: 1 | -1; dur: number; scale: number }
  let walkers = $state<Walker[]>([])
  let wid = 0
  function spawnWalker() {
    if (settings.calm || walkers.length >= 2) return
    const a = wid % 2 === 0
    walkers = [...walkers, { id: ++wid, img: sprite(a ? 'walker-a' : 'walker-b'), dir: a ? 1 : -1, dur: 15 + Math.random() * 5, scale: 0.95 + Math.random() * 0.1 }]
  }
  let hoverSpot = $state<string | null>(null)

  onMount(() => {
    music('hub')
    game.shift = { n: meta.n, name: meta.name, objective: meta.objective }
    game.threat = meta.threat
    loadShift(shiftN).then((m) => {
      missions = m
      const nx = nextMission()
      const nm = m.find((x) => x.id === nx)
      if (nm) t2 = setTimeout(() => game.say({ from: nm.brief[0]?.who ?? 'efua', text: nm.brief[0]?.text ?? nm.title, action: { label: `Start ${nm.id}`, icon: 'play', run: () => router.go('mission', nm.id) } }, 12000), 1500)
    })
    let t2: ReturnType<typeof setTimeout> | undefined
    const t1 = setTimeout(spawnWalker, 1200)
    const iv = setInterval(spawnWalker, 11000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearInterval(iv) }
  })
</script>

<Stage src={envUrl(meta.bg)}>
  {#snippet children(pos)}
    <!-- Lamp halos: soft additive glows that flicker independently -->
    {#each LAMPS as l, i}
      <div class="lamp pointer-events-none absolute rounded-full" style="left:{l.x}%;top:{l.y}%;width:{9 * l.s}%;height:{9 * l.s}%;animation-delay:{i * 0.7}s"></div>
    {/each}
    <!-- Analyst's monitor glow -->
    <div class="monitor pointer-events-none absolute" style="left:66%;top:50%;width:7%;height:7%"></div>

    <!-- Server room: rack LEDs + red alarm wash -->
    <div class="pointer-events-none absolute inset-y-[14%] left-0 w-[16%] overflow-hidden">
      <div class="alarm absolute inset-0"></div>
    </div>
    {#each LEDS as d}
      <span class="led pointer-events-none absolute h-[3px] w-[3px] rounded-full q-hide-low" style="left:{d.x}%;top:{d.y}%;background:{d.c};box-shadow:0 0 6px {d.c};animation-duration:{d.t}s;animation-delay:{d.d}s"></span>
    {/each}

    <!-- City lights and an aircraft crossing the Harmattan sky -->
    {#each CITY as c}
      <span class="city pointer-events-none absolute h-[2px] w-[2px] rounded-full bg-amber-200 q-hide-low" style="left:{c.x}%;top:{c.y}%;animation-duration:{c.t}s;animation-delay:{c.d}s"></span>
    {/each}
    <div class="plane pointer-events-none absolute calm-hide" style="top:24%"><span class="block h-[3px] w-[3px] rounded-full bg-alarm-400 shadow-[0_0_6px_#FF6B79]"></span></div>

    <!-- Walkers pass BEHIND the near desk (front copy of the painting occludes their legs) -->
    {#each walkers as w (w.id)}
      <div class="walker pointer-events-none absolute inset-x-0" style="--dur:{w.dur}s;--from:{w.dir > 0 ? '-14%' : '104%'};--to:{w.dir > 0 ? '104%' : '-14%'};height:{48 * w.scale}%;top:{53.5 - 48 * (w.scale - 1)}%"
        onanimationend={(e) => { if (e.animationName.includes('walk')) walkers = walkers.filter((x) => x.id !== w.id) }}>
        <div class="bob h-full w-max"><img src={w.img} alt="" class="h-full w-auto max-w-none" style="transform:scaleX({w.dir})" /></div>
      </div>
    {/each}
    <div class="pointer-events-none absolute inset-0" style="clip-path:polygon(9.5% 79.4%, 88% 79.4%, 88% 74%, 100% 72%, 100% 100%, 0 100%, 0 80%); transform:translate3d({-pos.x * 6}px,{-pos.y * 4}px,0)">
      <img src={envUrl('hub')} alt="" class="absolute inset-0 h-full w-full" />
    </div>

    <Dust count={90} class="absolute inset-0 h-full w-full" />

    <!-- Hotspots: only places with missions this shift -->
    {#each SPOTS.filter((sp) => at(sp.id).length) as s (s.id)}
      {@const isLive = live(s.id)}
      <button class="spot group absolute -translate-x-1/2 -translate-y-1/2 {isLive ? '' : 'opacity-70'}" style="left:{s.x}%;top:{s.y}%;--tone:{s.tone}"
        onmouseenter={() => { hoverSpot = s.id; sfx('hover') }} onmouseleave={() => (hoverSpot = null)}
        onclick={(e) => { e.stopPropagation(); openSpot(s.id) }} aria-label={s.label}>
        <span class="relative grid h-11 w-11 place-items-center">
          {#if isLive}<span class="absolute inset-0 animate-pulse-ring rounded-full" style="background:{s.tone}77"></span>{/if}
          <span class="relative grid h-9 w-9 place-items-center rounded-full bg-ink-950/80 transition duration-300 group-hover:scale-110" style="border:2px solid {isLive ? s.tone : '#3A4D6B'};color:{isLive ? s.tone : '#7F92AE'};box-shadow:0 0 20px -2px {isLive ? s.tone : 'transparent'}">
            <Icon name={s.icon} size={18} accent="currentColor" />
          </span>
          {#if isLive}<span class="absolute -right-1 -top-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-amber-400 px-1 font-mono text-[9px] font-bold text-ink-950">{at(s.id).filter((m) => unlocked(m.id) && !done(m.id)).length}</span>{/if}
        </span>
        <span class="plate chamfer-sm glass pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 text-center transition duration-300 {hoverSpot === s.id ? 'scale-105' : 'opacity-90'}">
          <span class="block font-display text-[11px] text-mist-50">{s.label}</span>
          <span class="hud-label block overflow-hidden !text-[10px] transition-all duration-300 {hoverSpot === s.id ? 'max-h-4 opacity-100' : 'max-h-0 opacity-0'}" style="color:{s.tone}">{at(s.id).map((m) => m.title).join(' · ')}</span>
        </span>
        {#if openPlace === s.id}
          <span class="absolute left-1/2 top-full z-30 mt-12 -translate-x-1/2" in:scale={{ start: 0.94, duration: settings.calm ? 0 : 180 }}>
            <span class="chamfer glass glass-blur block w-[260px] p-2 text-left">
              {#each at(s.id) as m (m.id)}
                <span role="button" tabindex="0" class="flex items-center gap-2 rounded-sm px-2 py-1.5 transition hover:bg-white/5 {unlocked(m.id) ? '' : 'opacity-40'}" onclick={(e) => { e.stopPropagation(); go(m) }} onkeydown={() => {}}>
                  <span class="font-mono text-[11px] text-amber-300">{m.id}</span><span class="flex-1 truncate text-[13px] text-mist-50">{m.title}</span>
                  {#if save.data.missions[m.id]?.best}<span class="font-display text-[12px] text-jade-300">{save.data.missions[m.id].best}</span>{:else if !unlocked(m.id)}<Icon name="lock" size={12} />{/if}
                </span>
              {/each}
            </span>
          </span>
        {/if}
      </button>
    {/each}
  {/snippet}
  {#snippet overlay()}
    <!-- vignette + bottom fade for the dock -->
    <div class="pointer-events-none absolute inset-0" style="background:radial-gradient(ellipse 75% 70% at 55% 45%, transparent 55%, rgba(6,10,20,.65) 100%), linear-gradient(transparent 70%, rgba(6,10,20,.7))"></div>
  {/snippet}
</Stage>

<!-- Shift board: this shift's missions at a glance -->
<aside class="chamfer glass glass-blur glass-noise absolute bottom-6 left-5 z-20 w-[320px] p-4" in:fly={{ x: -20, duration: settings.calm ? 0 : 500, easing: cubicOut }}>
  <div class="hud-label mb-1 flex items-center gap-2 !text-amber-300">Shift {meta.n} · {meta.name}</div>
  <p class="mb-3 text-[12.5px] leading-snug text-mist-300">{meta.tagline}</p>
  <ul class="no-scrollbar max-h-[34vh] space-y-0.5 overflow-y-auto">
    {#each missions as m (m.id)}
      {@const rec = save.data.missions[m.id]}
      {@const open = unlocked(m.id)}
      <li>
        <button class="group flex w-full items-center gap-2.5 rounded-sm px-1.5 py-1.5 text-left transition hover:bg-white/[.04] {open ? '' : 'opacity-45'}" onclick={() => go(m)} onmouseenter={() => sfx('hover')}>
          <span class="w-7 font-mono text-[11px] {m.boss ? 'text-alarm-400' : 'text-amber-300'}">{m.id}</span>
          <span class="min-w-0 flex-1 truncate text-[13.5px] {rec?.done ? 'text-mist-300' : 'text-mist-50'}">{m.title}</span>
          {#if rec?.best}<span class="font-display text-[12px] {rec.best === 'S' ? 'text-amber-300' : rec.best === 'F' ? 'text-coral-400' : 'text-jade-300'}">{rec.best}</span>
          {:else if !open}<Icon name="lock" size={12} class="text-mist-400" />
          {:else}<Icon name="chevronRight" size={14} class="text-mist-400 transition group-hover:translate-x-0.5 group-hover:text-amber-300" />{/if}
        </button>
      </li>
    {/each}
  </ul>
  <div class="mt-3 flex items-center gap-1">
    {#each SHIFTS as sh}<span class="h-1 flex-1 rounded-full {sh.n < meta.n ? 'bg-amber-400' : sh.n === meta.n ? 'bg-amber-300/60' : shiftUnlocked(sh.n) ? 'bg-ink-500' : 'bg-ink-700'}" title="Shift {sh.n}: {sh.name}"></span>{/each}
  </div>
</aside>

<!-- Around SikaRail: places not painted on this floor -->
{#if AWAY.some((p) => at(p.id).length)}
  <div class="absolute right-5 top-[80px] z-20 flex flex-col items-end gap-1.5" in:fly={{ x: 20, duration: settings.calm ? 0 : 500, easing: cubicOut }}>
    <span class="hud-label">Around SikaRail</span>
    {#each AWAY.filter((p) => at(p.id).length) as p (p.id)}
      {@const isLive = live(p.id)}
      <div class="relative">
        <button class="chamfer-sm glass flex items-center gap-2 px-3 py-1.5 text-[12.5px] transition hover:text-amber-300 {isLive ? 'text-mist-50' : 'text-mist-400'}" onclick={() => openSpot(p.id)} onmouseenter={() => sfx('hover')}>
          {#if isLive}<span class="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_#F2A541]"></span>{/if}
          <Icon name={p.icon} size={14} />{p.label}
        </button>
        {#if openPlace === p.id}
          <div class="chamfer glass glass-blur absolute right-full top-0 mr-2 w-[250px] p-2" in:scale={{ start: 0.94, duration: settings.calm ? 0 : 180 }}>
            {#each at(p.id) as m (m.id)}
              <button class="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left transition hover:bg-white/5 {unlocked(m.id) ? '' : 'opacity-40'}" onclick={() => go(m)}>
                <span class="font-mono text-[11px] text-amber-300">{m.id}</span><span class="flex-1 truncate text-[13px] text-mist-50">{m.title}</span>
                {#if save.data.missions[m.id]?.best}<span class="font-display text-[12px] text-jade-300">{save.data.missions[m.id].best}</span>{/if}
              </button>
            {/each}
          </div>
        {/if}
      </div>
    {/each}
  </div>
{/if}

{#if dueCount > 0}
  <button class="chamfer glass glass-blur absolute bottom-6 right-5 z-20 flex items-center gap-3 px-4 py-3 transition hover:-translate-y-0.5" onclick={() => router.go('clearance', 'calls')} in:fly={{ y: 16, duration: settings.calm ? 0 : 500 }}>
    <span class="relative grid h-9 w-9 place-items-center rounded-full bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/40"><Icon name="phone" size={18} /><span class="absolute inset-0 animate-pulse-ring rounded-full bg-amber-400/30"></span></span>
    <span class="text-left"><span class="block font-display text-[13px] text-mist-50">Quick Calls</span><span class="hud-label block !text-[10px]">{dueCount} to review</span></span>
  </button>
{/if}

<svelte:window onclick={() => (openPlace = null)} />

<Dock />

<style>
  .lamp {
    transform: translate(-50%, -50%);
    background: radial-gradient(circle, rgba(255, 200, 120, 0.42), rgba(255, 170, 80, 0.12) 40%, transparent 70%);
    mix-blend-mode: screen;
    animation: lamp 6s ease-in-out infinite;
  }
  .monitor {
    transform: translate(-10%, -10%);
    background: radial-gradient(circle, rgba(79, 209, 217, 0.5), transparent 70%);
    mix-blend-mode: screen;
    animation: mon 3.2s steps(1) infinite;
  }
  .alarm {
    background: radial-gradient(ellipse 80% 40% at 50% 30%, rgba(255, 59, 78, 0.35), transparent 70%);
    mix-blend-mode: screen;
    animation: alarm 1.6s ease-in-out infinite;
  }
  .led { animation-name: led; animation-iteration-count: infinite; animation-timing-function: steps(1); }
  .city { animation-name: twinkle; animation-iteration-count: infinite; animation-timing-function: ease-in-out; opacity: 0.6; }
  .plane { animation: plane 38s linear infinite; left: 19%; }
  .walker { animation: walk var(--dur) linear forwards; will-change: transform; }
  .walker img { filter: brightness(0.78) saturate(0.9); }
  .bob { animation: bob 0.62s ease-in-out infinite; transform-origin: 50% 100%; }
  .spot:focus-visible { outline: none; }
  @keyframes lamp { 0%, 100% { opacity: 0.9; } 47% { opacity: 1; } 50% { opacity: 0.72; } 53% { opacity: 1; } }
  @keyframes mon { 0%, 100% { opacity: 0.8; } 30% { opacity: 1; } 31% { opacity: 0.7; } 60% { opacity: 0.95; } }
  @keyframes alarm { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
  @keyframes led { 0%, 100% { opacity: 1; } 50% { opacity: 0.15; } }
  @keyframes twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.95; } }
  @keyframes plane { from { transform: translateX(0); } to { transform: translateX(18vw); opacity: 0.2; } }
  @keyframes walk { from { transform: translate3d(var(--from), 0, 0); } to { transform: translate3d(var(--to), 0, 0); } }
  @keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.2%); } }
</style>
