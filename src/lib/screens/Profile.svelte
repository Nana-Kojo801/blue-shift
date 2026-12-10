<script lang="ts">
  import { fly } from 'svelte/transition'
  import Icon from '$lib/components/icons/Icon.svelte'
  import { save, SAVE_VERSION } from '$lib/state/save.svelte'
  import { completedCount } from '$lib/state/progress'
  import { router } from '$lib/state/router.svelte'
  import { SHIFTS, ALL_IDS } from '$lib/data/shifts'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /** Profile: career stats, grades by shift, and the save file (export, import, reset). */
  let confirmReset = $state(false)
  let msg = $state('')
  let file = $state<HTMLInputElement>()
  const hours = $derived((save.data.stats.playMs / 3_600_000).toFixed(1))
  const grades = $derived(Object.values(save.data.missions).map((m) => m.best).filter(Boolean))

  function exportSave() {
    const blob = new Blob([save.export()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `blue-shift-save-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    msg = 'Save exported.'
    sfx('success')
  }
  async function importSave(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0]
    if (!f) return
    try { save.import(await f.text()); msg = 'Save imported.'; sfx('success') } catch (x) { msg = x instanceof Error ? x.message : 'Could not import'; sfx('deny') }
  }
  function reset() { save.reset(); sfx('close'); router.go('title') }
</script>

<div class="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,#101B30,#060A14)]"></div>
<div class="no-scrollbar absolute inset-x-0 bottom-0 top-[70px] z-10 overflow-y-auto px-8 pb-10">
  <div class="mx-auto w-[min(980px,94vw)]" in:fly={{ y: 16, duration: settings.calm ? 0 : 400 }}>
    <div class="hud-label !text-amber-300">Profile</div>
    <h1 class="font-display text-[28px] text-mist-50">{save.data.name}</h1>
    <div class="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
      {#each [{ k: 'Missions', v: `${completedCount()}/${ALL_IDS.length}` }, { k: 'XP', v: save.data.xp.toLocaleString() }, { k: 'Codex', v: save.data.codex.length }, { k: 'Quick Calls', v: save.data.stats.quickCalls }, { k: 'Hours', v: hours }] as s}
        <div class="chamfer glass p-4"><div class="font-display text-[24px] text-mist-50 num">{s.v}</div><div class="hud-label">{s.k}</div></div>
      {/each}
    </div>

    <h2 class="mt-8 font-display text-[16px] text-mist-50">Grades</h2>
    <div class="mt-3 space-y-2">
      {#each SHIFTS as sh}
        <div class="flex items-center gap-3">
          <span class="w-44 truncate text-[13px] text-mist-200">{sh.n}. {sh.name}</span>
          <div class="flex gap-1">
            {#each sh.ids as id}
              {@const b = save.data.missions[id]?.best}
              <span class="grid h-7 w-7 place-items-center rounded-sm font-display text-[12px] ring-1 {b ? (b === 'S' ? 'bg-amber-400/20 text-amber-200 ring-amber-400/50' : b === 'F' ? 'bg-coral-500/10 text-coral-400 ring-coral-500/30' : 'bg-jade-500/10 text-jade-300 ring-jade-400/30') : 'bg-ink-900 text-mist-400 ring-white/5'}" title={id}>{b ?? '·'}</span>
            {/each}
          </div>
        </div>
      {/each}
    </div>
    <p class="mt-2 text-[12px] text-mist-400">{grades.filter((g) => g === 'S').length} S ranks · {save.data.checks.length} Cert Checks taken</p>

    <h2 class="mt-8 font-display text-[16px] text-mist-50">Save file</h2>
    <p class="mt-1 text-[13px] text-mist-300">Saved automatically in this browser (format v{SAVE_VERSION}). Export to keep a copy or move to another computer.</p>
    <div class="mt-3 flex flex-wrap gap-2">
      <button class="btn-plate" onclick={exportSave}><Icon name="arrowRight" size={14} class="-rotate-90" />Export save</button>
      <button class="btn-ghost" onclick={() => file?.click()}><Icon name="arrowRight" size={14} class="rotate-90" />Import save</button>
      <input bind:this={file} type="file" accept=".json,application/json" class="hidden" onchange={importSave} />
      {#if confirmReset}
        <button class="btn-ghost !text-coral-400" onclick={reset}><Icon name="warn" size={14} />Yes, erase everything</button>
        <button class="btn-ghost" onclick={() => (confirmReset = false)}>Cancel</button>
      {:else}
        <button class="btn-ghost" onclick={() => (confirmReset = true)}><Icon name="reset" size={14} />Reset career</button>
      {/if}
    </div>
    {#if msg}<p class="mt-2 text-[13px] text-amber-200">{msg}</p>{/if}
    <label class="mt-6 flex items-center gap-2 text-[12.5px] text-mist-300">
      <input type="checkbox" checked={!!save.data.flags.unlockAll} onchange={(e) => { save.data.flags.unlockAll = (e.target as HTMLInputElement).checked; save.persist() }} class="accent-amber-400" />
      Open every shift (for revision; grades still count)
    </label>
  </div>
</div>
