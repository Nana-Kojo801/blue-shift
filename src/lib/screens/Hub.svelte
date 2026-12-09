<script lang="ts">
  import { onMount } from 'svelte'
  import Stage from '$lib/components/scene/Stage.svelte'
  import Dust from '$lib/components/chrome/Dust.svelte'
  import Dock from '$lib/components/hud/Dock.svelte'
  import Icon, { type IconName } from '$lib/components/icons/Icon.svelte'
  import { envUrl, sprite } from '$lib/data/assets'
  import { router, type Route } from '$lib/state/router.svelte'
  import { game } from '$lib/state/game.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx, music } from '$lib/audio/audio'
  import { seeded } from '$lib/utils'

  /**
   * The office hub: SikaRail's security floor at blue hour. Everything here is a door to a
   * tool or a scene. Ambient life: walkers, flickering lamps, blinking rack LEDs, city lights,
   * dust, a plane crossing the sky. Coordinates are % of the painting (see Stage).
   */
  type Spot = { id: string; x: number; y: number; label: string; sub: string; icon: IconName; route: Route; tone: string; alert?: boolean }
  const SPOTS: Spot[] = [
    { id: 'srv', x: 8.5, y: 42, label: 'Server room', sub: 'Alarm · rack 3', icon: 'server', route: 'incident', tone: '#FF3B4E', alert: true },
    { id: 'win', x: 28, y: 33, label: 'Campus', sub: 'Perimeter · Sentry', icon: 'map', route: 'campus', tone: '#5FD39B' },
    { id: 'desk', x: 68.6, y: 52.5, label: 'Your desk', sub: 'Lantern · 3 alerts', icon: 'lantern', route: 'siem', tone: '#F2A541', alert: true },
    { id: 'noc', x: 90, y: 41, label: 'Network room', sub: 'Gatekeeper', icon: 'gatekeeper', route: 'firewall', tone: '#4FD1D9' },
  ]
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
    const t1 = setTimeout(spawnWalker, 1200)
    const iv = setInterval(spawnWalker, 11000)
    const t2 = setTimeout(() => {
      game.say({ from: 'efua', expr: 'stern', text: 'VPN failures are spiking. Get on Lantern and tell me who it is.', action: { label: 'Open Lantern', icon: 'lantern', run: () => router.go('siem') } }, 14000)
    }, 1800)
    return () => { clearTimeout(t1); clearTimeout(t2); clearInterval(iv) }
  })
</script>

<Stage src={envUrl('hub')}>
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

    <!-- Hotspots -->
    {#each SPOTS as s (s.id)}
      <button class="spot group absolute -translate-x-1/2 -translate-y-1/2" style="left:{s.x}%;top:{s.y}%;--tone:{s.tone}"
        onmouseenter={() => { hoverSpot = s.id; sfx('hover') }} onmouseleave={() => (hoverSpot = null)}
        onclick={() => { sfx('click'); router.go(s.route) }} aria-label="{s.label}: {s.sub}">
        <span class="relative grid h-11 w-11 place-items-center">
          <span class="absolute inset-0 animate-pulse-ring rounded-full" style="background:{s.tone}77"></span>
          {#if s.alert}<span class="absolute inset-0 animate-pulse-ring rounded-full [animation-delay:.9s]" style="background:{s.tone}40"></span>{/if}
          <span class="relative grid h-9 w-9 place-items-center rounded-full bg-ink-950/80 transition duration-300 group-hover:scale-110" style="border:2px solid {s.tone};color:{s.tone};box-shadow:0 0 20px -2px {s.tone}, inset 0 0 10px -2px {s.tone}">
            <Icon name={s.icon} size={18} accent="currentColor" />
          </span>
        </span>
        <span class="plate chamfer-sm glass pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 text-center transition duration-300 {hoverSpot === s.id ? 'scale-105' : 'opacity-90'}">
          <span class="block font-display text-[11px] text-mist-50">{s.label}</span>
          <span class="hud-label block overflow-hidden !text-[10px] transition-all duration-300 {hoverSpot === s.id ? 'max-h-4 opacity-100' : 'max-h-0 opacity-0'}" style="color:{s.tone}">{s.sub}</span>
        </span>
      </button>
    {/each}
  {/snippet}
  {#snippet overlay()}
    <!-- vignette + bottom fade for the dock -->
    <div class="pointer-events-none absolute inset-0" style="background:radial-gradient(ellipse 75% 70% at 55% 45%, transparent 55%, rgba(6,10,20,.65) 100%), linear-gradient(transparent 70%, rgba(6,10,20,.7))"></div>
  {/snippet}
</Stage>

<!-- Shift card: what is happening tonight, at a glance -->
<aside class="chamfer glass glass-blur glass-noise absolute bottom-6 left-5 z-20 w-[300px] p-4">
  <div class="hud-label mb-2 flex items-center gap-2"><span class="h-1.5 w-1.5 rounded-full bg-alarm-500 shadow-[0_0_6px_#FF3B4E]"></span>Tonight on shift</div>
  <ul class="space-y-2">
    {#each [
      { icon: 'lantern', t: 'VPN login failures', s: 'Lantern · 3 notables', tone: 'text-amber-400', r: 'siem' },
      { icon: 'gatekeeper', t: 'Rule review overdue', s: 'Gatekeeper · 1 risky rule', tone: 'text-cyan-400', r: 'firewall' },
      { icon: 'fence', t: 'Damaged perimeter wall', s: 'Sentry · north fence', tone: 'text-jade-400', r: 'campus' },
    ] as item}
      <li>
        <button class="group flex w-full items-center gap-3 rounded-sm px-1.5 py-1 text-left transition hover:bg-white/[.04]" onclick={() => router.go(item.r as Route)} onmouseenter={() => sfx('hover')}>
          <span class={item.tone}><Icon name={item.icon as IconName} size={18} accent="currentColor" /></span>
          <span class="flex-1"><span class="block text-[13.5px] text-mist-50">{item.t}</span><span class="hud-label block !text-[10px]">{item.s}</span></span>
          <Icon name="chevronRight" size={14} class="text-mist-400 transition group-hover:translate-x-0.5 group-hover:text-amber-300" />
        </button>
      </li>
    {/each}
  </ul>
</aside>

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
