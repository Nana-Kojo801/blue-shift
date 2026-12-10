<script lang="ts">
  import { onMount, type Component } from 'svelte'
  import { router, type RouteName } from '$lib/state/router.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { save } from '$lib/state/save.svelte'
  import { game } from '$lib/state/game.svelte'
  import { unlockAudio } from '$lib/audio/audio'
  import Grain from '$lib/components/chrome/Grain.svelte'
  import CursorLamp from '$lib/components/chrome/CursorLamp.svelte'
  import Wipe from '$lib/components/chrome/Wipe.svelte'
  import TopBar from '$lib/components/hud/TopBar.svelte'
  import KasaStack from '$lib/components/hud/KasaStack.svelte'
  import SettingsPanel from '$lib/components/hud/SettingsPanel.svelte'

  // Screens are code-split: only the current one is downloaded and parsed.
  const SCREENS: Record<RouteName, () => Promise<{ default: Component }>> = {
    title: () => import('$lib/screens/Title.svelte'),
    hub: () => import('$lib/screens/Hub.svelte'),
    mission: () => import('$lib/screens/Mission.svelte'),
    codex: () => import('$lib/screens/Codex.svelte'),
    clearance: () => import('$lib/screens/Clearance.svelte'),
    check: () => import('$lib/screens/CertCheck.svelte'),
    profile: () => import('$lib/screens/Profile.svelte'),
  }
  const TITLES: Partial<Record<RouteName, string>> = { codex: 'Codex', clearance: 'Clearance', check: 'Cert Check', profile: 'Profile' }

  let Screen = $state<Component | null>(null)
  let showSettings = $state(false)
  // Without a career, everything leads to the title screen.
  $effect(() => { if (!save.exists && router.current.name !== 'title') router.go('title') })
  $effect(() => {
    const r = router.current
    SCREENS[r.name]().then((m) => { if (router.current === r) Screen = m.default })
    // Kasa pings belong to the office; don't let one linger over a mission or exam.
    if (r.name !== 'hub') game.kasa = []
  })
  onMount(() => {
    const warm = () => { SCREENS.hub(); SCREENS.mission() }
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback
    ric ? ric(warm) : setTimeout(warm, 1500)
    settings.detect()
    game.start()
    const unlock = () => { unlockAudio(); removeEventListener('pointerdown', unlock) }
    addEventListener('pointerdown', unlock)
    // Play time, for the profile.
    const iv = setInterval(() => { if (save.exists && !document.hidden) save.data.stats.playMs += 30_000 }, 30_000)
    return () => clearInterval(iv)
  })

  // Quality + calm classes drive CSS-level scaling of effects.
  $effect(() => {
    const el = document.documentElement
    el.classList.remove('q-high', 'q-balanced', 'q-low')
    el.classList.add(`q-${settings.quality}`)
    el.classList.toggle('calm', settings.calm)
  })
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape' && showSettings) showSettings = false }} />

<main class="fixed inset-0 overflow-hidden bg-ink-950 text-mist-100">
  {#if Screen}
    {#key router.current}
      <div class="absolute inset-0"><Screen /></div>
    {/key}
  {/if}
  {#if router.current.name !== 'title'}
    <TopBar title={TITLES[router.current.name] ?? ''} onsettings={() => (showSettings = true)} />
  {/if}
  <KasaStack />
  {#if showSettings}<SettingsPanel onclose={() => (showSettings = false)} />{/if}
  <CursorLamp />
  <Grain />
  <Wipe />
</main>
