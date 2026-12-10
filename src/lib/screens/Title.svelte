<script lang="ts">
  import { onMount } from 'svelte'
  import { fly, fade } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Stage from '$lib/components/scene/Stage.svelte'
  import Dust from '$lib/components/chrome/Dust.svelte'
  import Logo from '$lib/components/hud/Logo.svelte'
  import Icon from '$lib/components/icons/Icon.svelte'
  import { envUrl } from '$lib/data/assets'
  import { router } from '$lib/state/router.svelte'
  import { save } from '$lib/state/save.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { completedCount } from '$lib/state/progress'
  import { ALL_IDS } from '$lib/data/shifts'
  import { sfx, music } from '$lib/audio/audio'

  /** Title: the tower at dusk, one lit window. New career, continue, or import a save. */
  let naming = $state(false)
  let name = $state('')
  let err = $state('')
  let file = $state<HTMLInputElement>()

  onMount(() => music('theme'))
  function start() {
    save.newGame(name)
    sfx('success')
    router.go('mission', '1.1')
  }
  async function importSave(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0]
    if (!f) return
    try { save.import(await f.text()); sfx('success'); router.go('hub') } catch (x) { err = x instanceof Error ? x.message : 'That file is not a Blue Shift save'; sfx('deny') }
  }
</script>

<Stage src={envUrl('title')} depth={20}>
  {#snippet children()}
    <Dust count={80} color="255,214,170" class="absolute inset-0 h-full w-full" />
    <div class="window pointer-events-none absolute" style="left:57%;top:36%;width:2.2%;height:3%"></div>
  {/snippet}
  {#snippet overlay()}
    <div class="pointer-events-none absolute inset-0" style="background:linear-gradient(90deg, rgba(6,10,20,.85) 0%, rgba(6,10,20,.5) 38%, transparent 65%), linear-gradient(transparent 60%, rgba(6,10,20,.8))"></div>
  {/snippet}
</Stage>

<div class="absolute inset-y-0 left-[7vw] z-10 flex w-[min(520px,86vw)] flex-col justify-center">
  <div in:fly={{ y: 20, duration: settings.calm ? 0 : 900, easing: cubicOut }}>
    <div class="flex items-center gap-4"><Logo size={56} word={false} /><span class="hud-label !text-amber-300">SikaRail · Security Operations</span></div>
    <h1 class="mt-5 font-display text-[clamp(48px,7vw,96px)] font-semibold leading-[0.95] tracking-tight text-mist-50">Blue<br /><span class="text-amber-300 text-glow-amber">Shift</span></h1>
    <p class="mt-4 max-w-[420px] text-[17px] leading-snug text-mist-200">Six months in the SOC of an Accra payments company. Every exam objective, worked with your own hands.</p>
  </div>

  <div class="mt-10 flex flex-col gap-2.5" in:fly={{ y: 20, duration: settings.calm ? 0 : 900, delay: 250, easing: cubicOut }}>
    {#if naming}
      <form class="flex gap-2" onsubmit={(e) => { e.preventDefault(); start() }} in:fade={{ duration: 150 }}>
        <input bind:value={name} maxlength="24" placeholder="Your name on the badge" class="chamfer-sm h-12 flex-1 bg-ink-900/80 px-4 text-[16px] text-mist-50 outline-none ring-1 ring-white/15 placeholder:text-mist-400 focus:ring-amber-400/60" />
        <button class="btn-plate h-12 px-6" type="submit">Badge in <Icon name="arrowRight" size={15} /></button>
      </form>
    {:else}
      {#if save.exists}
        <button class="btn-plate h-12 justify-start px-5 text-[13px]" onclick={() => { sfx('click'); router.go('hub') }}>
          <Icon name="play" size={15} />Continue as {save.data.name}<span class="ml-auto font-mono normal-case tracking-normal opacity-70">{completedCount()} / {ALL_IDS.length}</span>
        </button>
      {/if}
      <button class="{save.exists ? 'btn-ghost' : 'btn-plate'} h-12 justify-start px-5 text-[13px]" onclick={() => { naming = true; sfx('click') }}>
        <Icon name="badge" size={15} />{save.exists ? 'New career (replaces save)' : 'Start your first shift'}
      </button>
      <button class="btn-ghost h-11 justify-start px-5" onclick={() => file?.click()}><Icon name="arrowRight" size={14} class="rotate-90" />Import a save file</button>
      <input bind:this={file} type="file" accept=".json,application/json" class="hidden" onchange={importSave} />
      {#if err}<p class="text-[13px] text-coral-400">{err}</p>{/if}
    {/if}
  </div>
  <p class="mt-10 text-[11.5px] leading-relaxed text-mist-400">An unofficial study game for CompTIA Security+ SY0-701. Fictional company, people and incidents. Offensive content is conceptual and exam-level only.</p>
</div>

<style>
  .window { background: radial-gradient(circle, rgba(79, 209, 217, 0.9), transparent 70%); mix-blend-mode: screen; animation: win 3.4s ease-in-out infinite; }
  @keyframes win { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
</style>
