<script lang="ts">
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  interface Props { text: string; cps?: number; ondone?: () => void; class?: string }
  let { text, cps = 52, ondone, class: klass = '' }: Props = $props()
  let n = $state(0)
  export function skip() { n = text.length }

  $effect(() => {
    const t = text
    n = settings.calm ? t.length : 0
    // Defer so a parent resetting its own `done` flag for the new line runs first.
    if (settings.calm) { queueMicrotask(() => ondone?.()); return }
    let i = 0
    const id = setInterval(() => {
      i++
      n = i
      if (i % 3 === 0 && t[i] !== ' ') sfx('type', 0.9 + Math.random() * 0.3)
      if (i >= t.length) { clearInterval(id); ondone?.() }
    }, 1000 / cps)
    return () => clearInterval(id)
  })
</script>

<span class={klass}>{text.slice(0, n)}<span class="opacity-0">{text.slice(n)}</span></span>
