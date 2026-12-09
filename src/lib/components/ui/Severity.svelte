<script module lang="ts">
  export type Sev = 'info' | 'low' | 'medium' | 'high' | 'critical'
</script>

<script lang="ts">
  import Icon from '$lib/components/icons/Icon.svelte'
  let { sev, size = 14 }: { sev: Sev; size?: number } = $props()
  const map = {
    info: { icon: 'info', cls: 'text-cyan-400' },
    low: { icon: 'info', cls: 'text-jade-400' },
    medium: { icon: 'warn', cls: 'text-amber-400' },
    high: { icon: 'high', cls: 'text-coral-500' },
    critical: { icon: 'crit', cls: 'text-alarm-500' },
  } as const
</script>

<span class={map[sev].cls} title={sev}><Icon name={map[sev].icon} {size} /></span>
