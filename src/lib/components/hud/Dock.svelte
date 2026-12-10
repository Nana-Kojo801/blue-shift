<script lang="ts">
  import Icon, { type IconName } from '$lib/components/icons/Icon.svelte'
  import { router, type RouteName } from '$lib/state/router.svelte'
  import { save } from '$lib/state/save.svelte'
  import { miniUnlocked } from '$lib/state/progress'
  import { sfx } from '$lib/audio/audio'

  /** SikaDesk dock: the analyst's own tools for learning and review, beside the shift board. */
  const APPS: { id: string; name: string; desc: string; icon: IconName; route?: RouteName; param?: string; tone: string; badge?: () => number; locked?: () => boolean }[] = [
    { id: 'codex', name: 'Codex', desc: 'Every concept you have met', icon: 'ledger', route: 'codex', tone: '#F2A541' },
    { id: 'clearance', name: 'Clearance', desc: 'Mastery by objective', icon: 'target', route: 'clearance', tone: '#5FD39B' },
    { id: 'calls', name: 'Quick Calls', desc: 'Spaced review', icon: 'phone', route: 'clearance', param: 'calls', tone: '#4FD1D9', badge: () => save.due().length },
    { id: 'check', name: 'Cert Check', desc: 'Practice exam', icon: 'badge', route: 'check', tone: '#E8684A', locked: () => !miniUnlocked() },
    { id: 'profile', name: 'Profile', desc: 'Save, stats, settings', icon: 'user', route: 'profile', tone: '#C9D6E8' },
  ]
  let hover = $state(-1)
  const scale = (i: number) => (hover < 0 ? 1 : [1.32, 1.14, 1.04][Math.abs(i - hover)] ?? 1)
</script>

<nav class="pointer-events-auto absolute bottom-5 left-1/2 z-30 -translate-x-1/2" onmouseleave={() => (hover = -1)}>
  <div class="chamfer glass glass-blur flex items-end gap-1.5 px-3 pb-2.5 pt-2.5">
    {#each APPS as app, i (app.id)}
      {@const locked = app.locked?.() ?? false}
      {#if i === 4}<div class="mx-1 h-10 w-px self-center bg-white/10"></div>{/if}
      <button
        class="group relative grid h-12 w-12 origin-bottom place-items-center rounded-md transition-transform duration-200 ease-out-expo"
        style="transform:scale({scale(i)}) translateY({hover === i ? -4 : 0}px)"
        onmouseenter={() => { hover = i; sfx('hover') }}
        onclick={() => { if (app.route && !locked) { sfx('click'); router.go(app.route, app.param ?? '') } else sfx('deny') }}
        aria-label="{app.name}: {app.desc}"
      >
        <span class="absolute inset-0 rounded-md bg-gradient-to-b from-ink-600/80 to-ink-800/90 ring-1 ring-white/[.06] shadow-lift"></span>
        <span class="absolute inset-x-2 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"></span>
        <span class="relative transition" style="color:{locked ? '#5A6E8E' : app.tone}">
          <Icon name={app.icon} size={24} accent="currentColor" />
        </span>
        {#if locked}
          <span class="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-ink-900 text-mist-400 ring-1 ring-white/10"><Icon name="lock" size={9} /></span>
        {/if}
        {#if app.badge && app.badge() > 0}
          <span class="absolute -right-1.5 -top-1.5 grid h-5 min-w-[20px] place-items-center rounded-full bg-alarm-500 px-1 font-mono text-[10px] font-bold text-white shadow-[0_0_10px_#FF3B4E]">
            <span class="absolute inset-0 animate-pulse-ring rounded-full bg-alarm-500/70"></span>
            <span class="relative">{app.badge()}</span>
          </span>
        {/if}
        <!-- tooltip -->
        <span class="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 translate-y-1 whitespace-nowrap opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <span class="chamfer-sm glass block px-2.5 py-1.5 text-left">
            <span class="block font-display text-[11px] text-mist-50">{app.name}</span>
            <span class="hud-label block !text-[10px]">{app.desc}</span>
          </span>
        </span>
        {#if router.current.name === app.route && router.current.param === (app.param ?? '')}<span class="absolute -bottom-2 h-1 w-1 rounded-full bg-amber-400 shadow-[0_0_6px_#F2A541]"></span>{/if}
      </button>
    {/each}
  </div>
</nav>
