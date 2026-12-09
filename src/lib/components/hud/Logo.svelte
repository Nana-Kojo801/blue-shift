<script lang="ts">
  /** Blue Shift mark: a shield split by a shifting blue/amber chevron. */
  let { size = 28, word = true }: { size?: number; word?: boolean } = $props()
</script>

<span class="inline-flex items-center gap-2">
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <defs>
      <linearGradient id="lg-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8BE6EA" /><stop offset="1" stop-color="#2BB8C2" /></linearGradient>
      <linearGradient id="lg-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC874" /><stop offset="1" stop-color="#E08F2A" /></linearGradient>
    </defs>
    <path d="M16 2 4 6.5v8.2c0 7.4 5 12.8 12 15.3 7-2.5 12-7.9 12-15.3V6.5L16 2Z" fill="#0A1222" stroke="url(#lg-a)" stroke-width="1.6" />
    <path d="M10 11.5 16 16l-6 4.5" fill="none" stroke="url(#lg-a)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M16 11.5 22 16l-6 4.5" fill="none" stroke="url(#lg-b)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
  {#if word}<span class="font-display text-[12px] font-semibold tracking-[0.22em] text-mist-50">BLUE<span class="text-cyan-400">SHIFT</span></span>{/if}
</span>
