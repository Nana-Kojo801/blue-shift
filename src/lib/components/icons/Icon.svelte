<script lang="ts" module>
  /**
   * Blue Shift icon set: 24px grid, 1.75px rounded strokes, one accent shape per icon
   * (rendered with the accent colour, like light catching one face).
   * Each entry: [strokePaths, accentPaths]
   */
  export const ICONS = {
    lantern: ['M9 3h6M12 3v2M8 7h8l1 3v7a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3v-7z M7 21h10', 'M10 12.5a2 2 0 1 0 4 0c0-1.5-2-3.5-2-3.5s-2 2-2 3.5z'],
    gatekeeper: ['M12 3 4 6v5c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6z M9 11v5M12 10v6M15 11v5', 'M9 8.5h6'],
    sonar: ['M12 12 19 5M12 21a9 9 0 1 1 9-9 M12 17a5 5 0 1 1 5-5', 'M14.5 8.5a1.6 1.6 0 1 0 0 .01'],
    keyring: ['M14.5 9.5a4.5 4.5 0 1 0-.01.01 M13.2 13.2 20 20M17 17l2-2M15 15l1.5-1.5', 'M10 7.5a1.5 1.5 0 1 0 0 .01'],
    post: ['M3.5 6.5h17v11h-17z M3.5 6.5 12 13l8.5-6.5', 'M15.5 15.5h3'],
    sentry: ['M12 4c4.5 0 8 4 9 8-1 4-4.5 8-9 8s-8-4-9-8c1-4 4.5-8 9-8z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
    forge: ['M4 9h12l4-3v6h-3l-2 3H8l-1-3H4z M9 15l-2 5h10l-2-5', 'M6 9V6.5h6V9'],
    loom: ['M6 6h.01M18 6h.01M6 18h.01M18 18h.01M12 12h.01 M7.5 7.5l3 3M16.5 7.5l-3 3M7.5 16.5l3-3M16.5 16.5l-3-3', 'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z'],
    ledger: ['M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v15H7a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5z M5.5 18.5A1.5 1.5 0 0 1 7 17h11.5 M9 8h6M9 11h4', 'M14 13l1.2 1.2L17.5 12'],
    relay: ['M5 6.5h4v4H5zM15 13.5h4v4h-4zM9 8.5h3a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2', 'M5 15.5h4v2H5z'],
    kasa: ['M4 5.5h16v10H10l-4 3.5v-3.5H4z', 'M8 10.5h.01M12 10.5h.01M16 10.5h.01'],
    settings: ['M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6', 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z'],
    close: ['M6 6l12 12M18 6 6 18', ''],
    minus: ['M6 12h12', ''],
    search: ['M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z M15.5 15.5 20 20', 'M8 9a2.5 2.5 0 0 1 2.5-2.5'],
    clock: ['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z M12 7.5V12l3 2', ''],
    warn: ['M12 4 2.8 19.5h18.4z M12 10v4', 'M12 16.8h.01'],
    crit: ['M8.3 3.5h7.4l5.3 5.3v7.4l-5.3 5.3H8.3L3 16.2V8.8z M12 8v5', 'M12 15.8h.01'],
    high: ['M12 3 21 12l-9 9-9-9z M12 8.5v4', 'M12 15h.01'],
    info: ['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z M12 11v5', 'M12 8h.01'],
    user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4.5 20.5c1-3.5 4-5.5 7.5-5.5s6.5 2 7.5 5.5', ''],
    globe: ['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z', ''],
    lock: ['M6 10.5h12v10H6z M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5', 'M12 14v3'],
    block: ['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z M6 6l12 12', ''],
    play: ['M8 5.5v13l10-6.5z', ''],
    pause: ['M8 5.5v13M16 5.5v13', ''],
    check: ['M5 12.5l4.5 4.5L19 7.5', ''],
    plus: ['M12 5v14M5 12h14', ''],
    chevronRight: ['M9.5 6l6 6-6 6', ''],
    chevronDown: ['M6 9.5l6 6 6-6', ''],
    arrowRight: ['M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5', ''],
    grip: ['M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', ''],
    filter: ['M4 5.5h16l-6 7.5v5l-4 2v-7z', ''],
    server: ['M4.5 4.5h15v6h-15zM4.5 13.5h15v6h-15z', 'M7.5 7.5h.01M7.5 16.5h.01'],
    camera: ['M3.5 8.5 14 5l2 4.5-10.5 3.5z M16 9.5l4.5 1.5M9 12l1 4.5H6.5', 'M11 7.5h.01'],
    bulb: ['M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z', ''],
    bollard: ['M9 6.5h6v14H9z M8 20.5h8 M9 3.5h6v3H9z', 'M9 10h6v2H9z'],
    fence: ['M5 20V7l1.5-2L8 7v13M11 20V7l1.5-2L14 7v13M17 20V7l1.5-2L20 7v13M3.5 10.5h18M3.5 16h18', ''],
    badge: ['M6 3.5h12v17H6z M10 3.5v3h4v-3', 'M12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M9 17h6'],
    sensor: ['M12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8', ''],
    guard: ['M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M5 20.5c.8-3.6 3.6-6 7-6s6.2 2.4 7 6 M8.5 5.5h7', 'M11 16.5h2v2h-2z'],
    door: ['M6 20.5V4.5h9v16M4 20.5h16M15 4.5l3 1.5v14.5', 'M12 12.5h.01'],
    vestibule: ['M3.5 6h17v12h-17z M9.5 6v12M14.5 6v12', 'M11 11h2v2h-2z'],
    shield: ['M12 3 4.5 6v5c0 4.8 3.2 8.4 7.5 9.8 4.3-1.4 7.5-5 7.5-9.8V6z', 'M9 12l2 2 4-4'],
    phone: ['M8 3.5h8v17H8z', 'M11 17.5h2'],
    coffee: ['M5 9.5h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z M16 11h1.5a2 2 0 0 1 0 4H16', 'M8 3.5c0 1.5 1 1.5 1 3M11.5 3.5c0 1.5 1 1.5 1 3'],
    map: ['M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5-5.5 2.5z M9 4v13.5M15 6.5V20', ''],
    wifi: ['M4 9.5a12 12 0 0 1 16 0M7 12.8a7.5 7.5 0 0 1 10 0M9.8 16a3 3 0 0 1 4.4 0', 'M12 19h.01'],
    volume: ['M4.5 9.5h3l4.5-4v13l-4.5-4h-3z M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11', ''],
    mute: ['M4.5 9.5h3l4.5-4v13l-4.5-4h-3z M16 9.5l5 5M21 9.5l-5 5', ''],
    bolt: ['M13 3 5 13.5h6l-1 7.5 8-10.5h-6z', ''],
    eye: ['M12 5.5c4.5 0 8 3.5 9 6.5-1 3-4.5 6.5-9 6.5S4 15 3 12c1-3 4.5-6.5 9-6.5z', 'M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
    target: ['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M12 12h.01'],
    flow: ['M3.5 12h4l2-5 4 10 2-5h5', ''],
    home: ['M4 11 12 4l8 7v9.5H4z M9.5 20.5v-5h5v5', ''],
    route: ['M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7', ''],
    skull: ['M12 3.5c-4.4 0-7.5 3-7.5 7 0 2.4 1.2 4.3 3 5.4V19h9v-3.1c1.8-1.1 3-3 3-5.4 0-4-3.1-7-7.5-7z M10 19v1.5M14 19v1.5', 'M9.5 11.5h.01M14.5 11.5h.01'],
    reset: ['M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9 M4.5 4.5V9H9', ''],
  } as const
  export type IconName = keyof typeof ICONS
</script>

<script lang="ts">
  import { cn } from '$lib/utils'

  interface Props {
    name: IconName
    size?: number
    class?: string
    accent?: string
    stroke?: number
  }
  let { name, size = 18, class: klass = '', accent = 'currentColor', stroke = 1.75 }: Props = $props()
  const icon = $derived(ICONS[name])
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={stroke}
  stroke-linecap="round"
  stroke-linejoin="round"
  class={cn('shrink-0', klass)}
  aria-hidden="true"
>
  <path d={icon[0]} />
  {#if icon[1]}
    <path d={icon[1]} stroke={accent} fill={accent} fill-opacity="0.35" />
  {/if}
</svg>
