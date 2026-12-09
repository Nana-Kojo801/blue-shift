<script lang="ts">
  import { onMount, type Component } from 'svelte'
  import { router, type Route } from '$lib/state/router.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { game } from '$lib/state/game.svelte'
  import { unlockAudio } from '$lib/audio/audio'
  import Grain from '$lib/components/chrome/Grain.svelte'
  import CursorLamp from '$lib/components/chrome/CursorLamp.svelte'
  import Wipe from '$lib/components/chrome/Wipe.svelte'
  import TopBar from '$lib/components/hud/TopBar.svelte'
  import KasaStack from '$lib/components/hud/KasaStack.svelte'

  // Screens are code-split: only the current one is downloaded and parsed.
  const SCREENS: Record<Route, () => Promise<{ default: Component }>> = {
    hub: () => import('$lib/screens/Hub.svelte'),
    siem: () => import('$lib/screens/Siem.svelte'),
    firewall: () => import('$lib/screens/Firewall.svelte'),
    campus: () => import('$lib/screens/CampusMap.svelte'),
    incident: () => import('$lib/screens/IncidentScene.svelte'),
  }
  const TITLES: Partial<Record<Route, string>> = {
    siem: 'Trace the failed VPN logins',
    firewall: 'Close the RDP hole before it is found',
    campus: 'Secure the data centre perimeter',
    incident: 'Contain the ransomware outbreak',
  }

  let Screen = $state<Component | null>(null)
  $effect(() => {
    const r = router.current
    SCREENS[r]().then((m) => { if (router.current === r) Screen = m.default })
  })
  // Warm the cache for the other screens once idle so wipes never wait on the network.
  onMount(() => {
    const warm = () => Object.values(SCREENS).forEach((f) => f())
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback
    ric ? ric(warm) : setTimeout(warm, 1500)
    settings.detect()
    game.start()
    const unlock = () => { unlockAudio(); removeEventListener('pointerdown', unlock) }
    addEventListener('pointerdown', unlock)
  })

  // Quality + calm classes drive CSS-level scaling of effects.
  $effect(() => {
    const el = document.documentElement
    el.classList.remove('q-high', 'q-balanced', 'q-low')
    el.classList.add(`q-${settings.quality}`)
    el.classList.toggle('calm', settings.calm)
  })
</script>

<main class="fixed inset-0 overflow-hidden bg-ink-950 text-mist-100">
  {#if Screen}
    {#key router.current}
      <div class="absolute inset-0"><Screen /></div>
    {/key}
  {/if}
  <TopBar title={TITLES[router.current] ?? ''} />
  <KasaStack />
  <CursorLamp />
  <Grain />
  <Wipe />
</main>
