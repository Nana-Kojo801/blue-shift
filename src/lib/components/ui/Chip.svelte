<script lang="ts">
  import type { Snippet } from 'svelte'
  import { cn } from '$lib/utils'
  type Tone = 'cyan' | 'amber' | 'coral' | 'alarm' | 'jade' | 'mist'
  interface Props { tone?: Tone; class?: string; children: Snippet; pulse?: boolean }
  let { tone = 'mist', class: klass = '', children, pulse = false }: Props = $props()
  const tones: Record<Tone, string> = {
    cyan: 'text-cyan-300 bg-cyan-400/10 ring-cyan-400/30 before:bg-cyan-400',
    amber: 'text-amber-300 bg-amber-400/10 ring-amber-400/30 before:bg-amber-400',
    coral: 'text-coral-400 bg-coral-500/10 ring-coral-500/35 before:bg-coral-500',
    alarm: 'text-alarm-400 bg-alarm-500/12 ring-alarm-500/40 before:bg-alarm-500',
    jade: 'text-jade-300 bg-jade-400/10 ring-jade-400/30 before:bg-jade-400',
    mist: 'text-mist-200 bg-ink-700/50 ring-white/5 before:bg-mist-400',
  }
</script>

<span class={cn('relative inline-flex h-[22px] items-center gap-1.5 overflow-hidden rounded-[4px] pl-2.5 pr-2 font-cond text-[11px] font-semibold uppercase tracking-hud ring-1 before:absolute before:inset-y-0 before:left-0 before:w-[3px]', tones[tone], pulse && 'animate-pulse', klass)}>
  {@render children()}
</span>
