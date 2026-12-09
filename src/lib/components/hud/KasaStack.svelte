<script lang="ts">
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import { game } from '$lib/state/game.svelte'
  import { CAST, portrait } from '$lib/data/assets'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /** Kasa team-chat pings. Shows a typing indicator first, then the message. */
  let typed = $state<Record<number, boolean>>({})
  $effect(() => {
    for (const m of game.kasa) {
      if (typed[m.id] !== undefined) continue
      typed[m.id] = false
      sfx('ping')
      setTimeout(() => { typed[m.id] = true }, settings.calm ? 0 : 900)
    }
  })
</script>

<div class="pointer-events-none absolute right-5 top-20 z-40 flex w-[340px] flex-col gap-2.5">
  {#each game.kasa as m (m.id)}
    {@const who = CAST[m.from]}
    <div class="pointer-events-auto chamfer glass glass-blur relative overflow-hidden"
      in:fly={{ x: 40, duration: settings.calm ? 0 : 450, easing: cubicOut }} out:fly={{ x: 40, duration: settings.calm ? 0 : 250 }}>
      <div class="absolute inset-y-0 left-0 w-[3px]" style="background:{who.color};box-shadow:0 0 12px {who.color}"></div>
      <div class="flex gap-3 p-3 pl-4">
        <div class="relative h-12 w-12 shrink-0 overflow-hidden rounded-md ring-1 ring-white/10" style="background:radial-gradient(circle at 50% 30%, {who.color}33, #0A1222)">
          <img src={portrait(m.from, m.expr)} alt="" class="absolute left-1/2 top-0 w-[150%] max-w-none -translate-x-1/2" />
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="text-[13px] font-semibold text-mist-50">{who.name}</span>
            <span class="hud-label !text-[10px]">{who.role}</span>
            <button class="ml-auto grid h-5 w-5 place-items-center rounded-sm text-mist-400 transition hover:bg-white/10 hover:text-mist-100" aria-label="Dismiss" onclick={() => game.dismiss(m.id)}><Icon name="close" size={12} /></button>
          </div>
          {#if typed[m.id]}
            <p class="mt-0.5 text-[13.5px] leading-snug text-mist-100" in:fly={{ y: 4, duration: 200 }}>{m.text}</p>
            {#if m.action}
              <button class="mt-2 inline-flex items-center gap-1.5 rounded-sm bg-amber-400/10 px-2 py-1 font-cond text-[11px] font-semibold uppercase tracking-hud text-amber-300 ring-1 ring-amber-400/30 transition hover:bg-amber-400/20"
                onclick={() => { sfx('click'); m.action?.run(); game.dismiss(m.id) }}>
                <Icon name={m.action.icon} size={12} /> {m.action.label}
              </button>
            {/if}
          {:else}
            <div class="mt-2 flex gap-1">{#each [0, 1, 2] as d}<span class="h-1.5 w-1.5 animate-typing rounded-full bg-mist-300" style="animation-delay:{d * 0.15}s"></span>{/each}</div>
          {/if}
        </div>
      </div>
    </div>
  {/each}
</div>
