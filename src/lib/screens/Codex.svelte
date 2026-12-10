<script lang="ts">
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import { CONCEPTS } from '$lib/data/concepts'
  import { ACRONYMS } from '$lib/data/acronyms'
  import { DOMAINS, OBJECTIVES } from '$lib/data/objectives'
  import { save, masteryOf, levelOf, LEVELS } from '$lib/state/save.svelte'
  import { settings } from '$lib/state/settings.svelte'

  /**
   * Codex: every concept you have met, by objective, with mastery. Undiscovered concepts show
   * as locked silhouettes so you can see what is left. The acronym tab is the full exam list.
   */
  let tab = $state<'concepts' | 'acronyms'>('concepts')
  let q = $state('')
  let dom = $state('all')
  let open = $state<string | null>(null)
  const seen = $derived(new Set(save.data.codex))
  const list = $derived(Object.values(CONCEPTS).filter((c) => (dom === 'all' || c.obj.some((o) => o.startsWith(dom))) && (!q || `${c.term} ${c.full ?? ''} ${c.def}`.toLowerCase().includes(q.toLowerCase()))))
  const byObj = $derived(Object.keys(OBJECTIVES).filter((o) => dom === 'all' || o.startsWith(dom)).map((o) => ({ o, items: list.filter((c) => c.obj[0] === o) })).filter((g) => g.items.length))
  const acr = $derived([...Object.values(CONCEPTS).filter((c) => c.full).map((c) => [c.term.split(' ')[0], c.full!] as [string, string]), ...ACRONYMS]
    .filter(([a, f]) => !q || `${a} ${f}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a[0].localeCompare(b[0])))
  const lvlTone = ['text-mist-400', 'text-cyan-300', 'text-amber-300', 'text-jade-300', 'text-amber-200']
</script>

<div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,#101B30,#060A14)]"></div>
<div class="absolute inset-x-0 bottom-0 top-[70px] z-10 flex flex-col px-8 pb-6">
  <div class="flex items-end gap-6 pb-4">
    <div>
      <div class="hud-label !text-amber-300">Codex</div>
      <h1 class="font-display text-[26px] text-mist-50">{seen.size} <span class="text-mist-400">/ {Object.keys(CONCEPTS).length} concepts</span></h1>
    </div>
    <div class="flex gap-1">
      {#each [['concepts', 'Concepts'], ['acronyms', 'Acronyms']] as [k, l]}<button class="tile !py-1.5 !text-[13px] {tab === k ? 'is-picked' : ''}" onclick={() => (tab = k as typeof tab)}>{l}</button>{/each}
    </div>
    <div class="ml-auto flex items-center gap-2">
      {#if tab === 'concepts'}
        <select bind:value={dom} class="chamfer-sm h-9 bg-ink-800 px-3 text-[13px] text-mist-100 ring-1 ring-white/10">
          <option value="all">All domains</option>{#each DOMAINS as d}<option value={d.id}>{d.id}. {d.name}</option>{/each}
        </select>
      {/if}
      <label class="chamfer-sm flex h-9 items-center gap-2 bg-ink-800 px-3 ring-1 ring-white/10"><Icon name="search" size={14} class="text-amber-400" /><input bind:value={q} placeholder="Search" class="w-48 bg-transparent text-[13px] text-mist-50 outline-none placeholder:text-mist-400" /></label>
    </div>
  </div>

  <div class="no-scrollbar min-h-0 flex-1 overflow-y-auto">
    {#if tab === 'concepts'}
      {#each byObj as g (g.o)}
        <section class="mb-6">
          <h2 class="mb-2 flex items-center gap-2"><span class="font-mono text-[12px] text-amber-300">{g.o}</span><span class="font-display text-[14px] text-mist-100">{OBJECTIVES[g.o]}</span><span class="h-px flex-1 bg-white/5"></span><span class="font-mono text-[11px] text-mist-400">{g.items.filter((c) => seen.has(c.id)).length}/{g.items.length}</span></h2>
          <div class="grid gap-1.5" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">
            {#each g.items as c (c.id)}
              {@const known = seen.has(c.id)}
              {@const m = masteryOf(save.data.concepts[c.id])}
              {@const lv = levelOf(m)}
              <button class="tile !flex-col !items-start !gap-1 !p-3 {open === c.id ? 'is-picked' : ''} {known ? '' : 'opacity-50'}" onclick={() => (open = open === c.id ? null : c.id)}>
                <span class="flex w-full items-center gap-2">
                  {#if !known}<Icon name="lock" size={12} class="text-mist-400" />{/if}
                  <span class="truncate font-semibold {known ? 'text-mist-50' : 'text-mist-300'}">{c.term}</span>
                  <span class="ml-auto font-cond text-[10px] uppercase tracking-hud {lvlTone[lv]}">{LEVELS[lv]}</span>
                </span>
                {#if c.full}<span class="w-full truncate text-[11px] text-mist-400">{c.full}</span>{/if}
                <span class="h-1 w-full overflow-hidden rounded-full bg-ink-700"><span class="block h-full origin-left rounded-full bg-amber-400" style="transform:scaleX({m / 100})"></span></span>
                {#if open === c.id}
                  <span class="mt-1 text-[13px] leading-snug text-mist-100" in:fly={{ y: 4, duration: settings.calm ? 0 : 200, easing: cubicOut }}>{known ? c.def : 'Meet this in a mission to unlock it.'}</span>
                  <span class="flex gap-1">{#each c.obj as o}<span class="rounded-sm bg-ink-950/60 px-1.5 font-mono text-[10px] text-mist-300">{o}</span>{/each}</span>
                {/if}
              </button>
            {/each}
          </div>
        </section>
      {/each}
    {:else}
      <div class="grid gap-x-8 gap-y-0.5" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr))">
        {#each acr as [a, f]}
          <div class="flex gap-3 border-b border-white/[.04] py-1.5 text-[13px]"><span class="w-24 shrink-0 font-mono text-amber-300">{a}</span><span class="text-mist-100">{f}</span></div>
        {/each}
      </div>
    {/if}
  </div>
</div>
