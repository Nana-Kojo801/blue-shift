<script lang="ts">
  import { fade, scale } from 'svelte/transition'
  import { backOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import { settings, type Quality } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /** Settings: quality, motion, audio, timers. Everything applies instantly and persists. */
  let { onclose }: { onclose: () => void } = $props()
  const QUALITIES: { v: Quality | 'auto'; l: string; s: string }[] = [
    { v: 'auto', l: 'Auto', s: `Detected: ${settings.data.detected ?? 'balanced'}` },
    { v: 'high', l: 'High', s: 'Blur, glow, full ambience' },
    { v: 'balanced', l: 'Balanced', s: 'Most effects, lighter' },
    { v: 'low', l: 'Low', s: 'For older machines' },
  ]
  const calmVal = $derived(settings.data.calm === null ? 'auto' : settings.data.calm ? 'on' : 'off')
</script>

<div class="fixed inset-0 z-[60] grid place-items-center bg-ink-950/70" transition:fade={{ duration: settings.calm ? 0 : 160 }} onclick={onclose} role="presentation">
  <div class="chamfer glass glass-blur glass-noise w-[min(560px,92vw)] p-6" in:scale={{ start: 0.94, duration: settings.calm ? 0 : 300, easing: backOut }} onclick={(e) => e.stopPropagation()} role="dialog" aria-label="Settings" tabindex="-1" onkeydown={() => {}}>
    <div class="mb-5 flex items-center gap-3">
      <Icon name="settings" size={20} class="text-amber-400" />
      <h2 class="font-display text-[18px] text-mist-50">Settings</h2>
      <button class="ml-auto grid h-8 w-8 place-items-center rounded-sm text-mist-300 hover:bg-white/5 hover:text-mist-50" onclick={onclose} aria-label="Close"><Icon name="close" size={16} /></button>
    </div>

    <div class="hud-label mb-2">Visual quality</div>
    <div class="grid grid-cols-4 gap-1.5">
      {#each QUALITIES as q}
        <button class="tile !flex-col !items-start !gap-0.5 !px-2.5 !py-2 {settings.data.quality === q.v ? 'is-picked' : ''}" onclick={() => { settings.set({ quality: q.v }); sfx('toggle') }}>
          <span class="text-[13px] font-semibold">{q.l}</span><span class="text-[10.5px] leading-tight text-mist-400">{q.s}</span>
        </button>
      {/each}
    </div>

    <div class="hud-label mb-2 mt-5">Calm motion</div>
    <div class="grid grid-cols-3 gap-1.5">
      {#each [['auto', 'Follow system'], ['on', 'On'], ['off', 'Off']] as [v, l]}
        <button class="tile !justify-center !py-2 !text-[13px] {calmVal === v ? 'is-picked' : ''}" onclick={() => { settings.set({ calm: v === 'auto' ? null : v === 'on' }); sfx('toggle') }}>{l}</button>
      {/each}
    </div>

    <div class="mt-5 grid grid-cols-2 gap-5">
      {#each [['music', 'Music'], ['sfx', 'Sound effects']] as [k, l]}
        <label class="block">
          <span class="hud-label mb-2 flex justify-between">{l}<span class="font-mono text-mist-200">{Math.round((k === 'music' ? settings.data.music : settings.data.sfx) * 100)}</span></span>
          <input type="range" min="0" max="1" step="0.05" value={k === 'music' ? settings.data.music : settings.data.sfx} class="w-full accent-amber-400"
            oninput={(e) => settings.set({ [k]: Number((e.target as HTMLInputElement).value) })} />
        </label>
      {/each}
    </div>

    <div class="mt-5 grid gap-2">
      {#each [['muted', 'Mute all sound', settings.data.muted], ['relaxedTimers', 'Relaxed timers (+50% time, slower boss meters)', settings.data.relaxedTimers]] as [k, l, v]}
        <button class="tile !py-2.5" onclick={() => { settings.set({ [k as string]: !v }); sfx('toggle') }}>
          <span class="flex-1 text-[13.5px]">{l}</span>
          <span class="relative h-5 w-9 rounded-full transition {v ? 'bg-jade-500/80' : 'bg-ink-600'}"><span class="absolute top-0.5 h-4 w-4 rounded-full bg-mist-50 transition-transform {v ? 'translate-x-[18px]' : 'translate-x-0.5'}"></span></span>
        </button>
      {/each}
    </div>
    <p class="mt-4 text-[11.5px] text-mist-400">Esc closes. Save export, import and reset live in your Profile.</p>
  </div>
</div>
