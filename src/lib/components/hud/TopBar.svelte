<script lang="ts">
  import Icon from '$lib/components/icons/Icon.svelte'
  import { game } from '$lib/state/game.svelte'
  import { router } from '$lib/state/router.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { save } from '$lib/state/save.svelte'
  import { sfx } from '$lib/audio/audio'
  import Logo from './Logo.svelte'

  let { title = '', onsettings }: { title?: string; onsettings?: () => void } = $props()
  const threatTone = (i: number) => (i < game.threat ? (game.threat >= 4 ? 'bg-alarm-500 shadow-[0_0_8px_#FF3B4E]' : 'bg-coral-500 shadow-[0_0_8px_#E8684A]') : 'bg-ink-600')
  const shiftPct = $derived(Math.min(1, Math.max(0, (game.clock - (21 * 60)) / (8 * 60))))
</script>

<header class="pointer-events-none absolute inset-x-0 top-0 z-40 flex h-16 items-start justify-between px-5 pt-3">
  <!-- left: back + identity + objective -->
  <div class="pointer-events-auto flex items-center gap-3">
    {#if router.current.name !== 'hub'}
      <button class="chamfer-sm glass group flex h-10 items-center gap-2 pl-2.5 pr-3.5 text-mist-200 transition hover:text-amber-300"
        onclick={() => { sfx('click'); router.go('hub') }} onmouseenter={() => sfx('hover')}>
        <Icon name="home" size={16} class="transition group-hover:-translate-x-0.5" />
        <span class="font-cond text-xs font-semibold uppercase tracking-hud">Office</span>
      </button>
    {/if}
    <div class="chamfer glass glass-blur flex h-10 items-center gap-3 pl-2 pr-4">
      <Logo size={26} />
      <div class="h-6 w-px bg-white/10"></div>
      <div class="leading-none">
        <div class="hud-label !text-amber-300/90">Shift {String(game.shift.n).padStart(2, '0')}{game.shift.name ? ` · ${game.shift.name}` : ''}</div>
        <div class="mt-1 flex items-center gap-1.5 text-[13px] text-mist-100">
          <Icon name="target" size={13} class="text-amber-400" />
          {title || game.shift.objective}
        </div>
      </div>
    </div>
  </div>

  <!-- centre: shift clock -->
  <div class="pointer-events-auto absolute left-1/2 top-3 -translate-x-1/2">
    <div class="chamfer glass glass-blur flex h-10 items-center gap-3 px-4">
      <span class="relative flex h-2 w-2"><span class="absolute inset-0 animate-pulse-ring rounded-full bg-coral-500"></span><span class="relative h-2 w-2 rounded-full bg-coral-500"></span></span>
      <span class="font-mono text-xl font-medium tracking-wider text-mist-50 num">{game.time}</span>
      <span class="hud-label">GMT · Accra</span>
    </div>
    <div class="mx-3 mt-1 h-[3px] overflow-hidden rounded-full bg-ink-800/80">
      <div class="kente-band h-full origin-left transition-transform duration-1000" style="transform:scaleX({shiftPct})"></div>
    </div>
  </div>

  <!-- right: threat, trust, xp, settings -->
  <div class="pointer-events-auto flex items-center gap-2">
    <div class="chamfer glass glass-blur flex h-10 items-center gap-4 px-4">
      <div class="flex items-center gap-2" title="Threat level">
        <Icon name="skull" size={15} class="text-coral-400" />
        <div class="flex gap-[3px]">{#each Array(5) as _, i}<span class="h-3.5 w-1.5 skew-x-[-14deg] rounded-[1px] {threatTone(i)}"></span>{/each}</div>
      </div>
      <div class="h-5 w-px bg-white/10"></div>
      <div class="flex items-center gap-1.5" title="Codex concepts">
        <Icon name="ledger" size={15} class="text-jade-400" />
        <span class="font-mono text-sm text-mist-100 num">{save.data.codex.length}</span>
      </div>
      <div class="h-5 w-px bg-white/10"></div>
      <div class="flex items-center gap-1.5" title="Experience">
        <Icon name="bolt" size={15} class="text-amber-400" />
        <span class="font-mono text-sm text-mist-100 num">{save.data.xp.toLocaleString()}</span>
      </div>
    </div>
    <button class="chamfer-sm glass grid h-10 w-10 place-items-center text-mist-300 transition hover:text-amber-300" aria-label="Toggle sound"
      onclick={() => { settings.set({ muted: !settings.data.muted }); sfx('toggle') }}>
      <Icon name={settings.data.muted ? 'mute' : 'volume'} size={17} />
    </button>
    <button class="chamfer-sm glass grid h-10 w-10 place-items-center text-mist-300 transition hover:rotate-45 hover:text-amber-300" aria-label="Settings" onclick={() => { sfx('click'); onsettings?.() }}>
      <Icon name="settings" size={17} />
    </button>
  </div>
</header>
