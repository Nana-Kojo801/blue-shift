<script lang="ts">
  import { onMount } from 'svelte'
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import Chip from '$lib/components/ui/Chip.svelte'
  import StageFoot from '../StageFoot.svelte'
  import type { SiemStage, StageResult, Evidence } from '../types'
  import { runQuery, topValues, makeScenario, BqlError, type LogEvent, type QueryResult } from '$lib/engines/siem'
  import { game } from '$lib/state/game.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'
  import { pad2 } from '$lib/utils'
  import { shuffleOptions } from '../grade'

  /**
   * Lantern investigation. A real query engine (BQL) over a scenario's logs. Query chips get
   * you started; the case questions on the right are what the lead wants answered.
   */
  let { stage, onfinish }: { stage: SiemStage; onfinish: (r: StageResult) => void } = $props()
  const WINDOW_MIN = 16
  const BUCKET_S = 20
  const sc = makeScenario(stage.scenario, 700 + stage.questions.length)
  let events = $state.raw<LogEvent[]>([])
  let query = $state(sc.start)
  let ran = $state(sc.start)
  let result = $state.raw<QueryResult | null>(null)
  let error = $state('')
  let now = $state(Date.now())
  let fresh = $state.raw(new Set<number>())
  const questions = stage.questions.map((x) => shuffleOptions(x))
  let answers = $state<(number | null)[]>(questions.map(() => null))
  let acted = $state(false)
  let checked = $state(false)
  let res = $state<StageResult | null>(null)

  function exec(q = ran) {
    try { result = runQuery(q, events); error = '' } catch (e) { error = e instanceof BqlError ? e.message : String(e) }
  }
  function submit(q = query) { query = q; ran = q; sfx('click'); exec() }

  onMount(() => {
    events = sc.history(now, WINDOW_MIN).sort((a, b) => b._time - a._time)
    exec()
    if (!sc.next) return
    let tick = 0
    const iv = setInterval(() => {
      now = Date.now()
      const nu = sc.next!(now).sort((a, b) => b._time - a._time)
      if (nu.length) {
        const cutoff = now - WINDOW_MIN * 60_000
        events = [...nu, ...events].filter((e) => e._time > cutoff)
        fresh = new Set(nu.map((e) => e.id))
      }
      if (++tick % 3 === 0) exec()
    }, 900)
    return () => clearInterval(iv)
  })

  const buckets = $derived.by(() => {
    const n = (WINDOW_MIN * 60) / BUCKET_S
    const out = Array.from({ length: n }, () => ({ ok: 0, bad: 0 }))
    const start = now - WINDOW_MIN * 60_000
    for (const e of events) {
      const i = Math.floor((e._time - start) / (BUCKET_S * 1000))
      if (i >= 0 && i < n) sc.bad(e) ? out[i].bad++ : out[i].ok++
    }
    return out
  })
  const peak = $derived(Math.max(6, ...buckets.map((b) => b.ok + b.bad)))
  const hot = (v: unknown) => sc.hot.includes(String(v))

  const mid = new Date(); mid.setHours(0, 0, 0, 0)
  const offset = mid.getTime() + game.clock * 60_000 - Date.now()
  const fmt = (t: number) => { const d = new Date(t + offset); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}` }
  const cell = (c: string, v: unknown) => (c === '_time' && typeof v === 'number' ? fmt(v) : typeof v === 'number' && v > 99_999 ? (v / 1e6).toFixed(1) + ' MB' : String(v ?? ''))

  type Tok = { t: string; c: string }
  function highlight(q: string): Tok[] {
    const out: Tok[] = []
    const re = /(\|)|("[^"]*")|(\b(?:stats|where|sort|head|table|dedup|as|by)\b)|(\b(?:count|dc|sum|max|min)\b(?=\())|([A-Za-z_][\w.]*)(?=\s*(?:!=|>=|<=|=|>|<))|(!=|>=|<=|=|>|<)|(\s+)|([^\s|"=<>!]+)/g
    let m: RegExpExecArray | null
    while ((m = re.exec(q))) {
      const [s, pipe, str, cmd, fn, field, op, ws] = m
      out.push({ t: s, c: pipe ? 'text-amber-400 font-bold' : str ? 'text-amber-200' : cmd ? 'text-coral-400' : fn ? 'text-jade-400' : field ? 'text-cyan-300' : op ? 'text-mist-400' : ws ? '' : 'text-mist-100' })
    }
    return out
  }
  const toks = $derived(highlight(query))
  function rawToks(raw: string): Tok[] {
    const out: Tok[] = []
    const re = /([A-Za-z_]+)=("[^"]*"|\S+)|(\S+)|(\s+)/g
    let m: RegExpExecArray | null
    while ((m = re.exec(raw))) {
      if (m[1]) out.push({ t: m[1], c: 'text-cyan-400/80' }, { t: '=', c: 'text-mist-400/60' }, { t: m[2], c: hot(m[2].replace(/"/g, '')) ? 'text-coral-400' : 'text-mist-100' })
      else out.push({ t: m[0], c: m[3] ? 'text-mist-300/70' : '' })
    }
    return out
  }

  const answeredAll = $derived(answers.every((a) => a !== null))
  function answer(qi: number, oi: number) {
    if (answers[qi] !== null) return
    answers[qi] = oi
    sfx(oi === questions[qi].answer ? 'success' : 'deny')
  }
  function act() {
    if (acted) return
    acted = true
    sc.block?.(sc.hot[0])
    sfx('deny'); sfx('success')
  }
  function check() {
    const ev: Evidence[] = questions.map((q, i) => ({ concept: q.concept, ok: answers[i] === q.answer }))
    if (stage.action) ev.push({ concept: stage.action.concept, ok: acted })
    res = { score: ev.filter((e) => e.ok).length / ev.length, evidence: ev, notes: [] }
    checked = true
    sfx(res.score >= 0.85 ? 'success' : 'notify')
  }
</script>

<div class="flex h-full flex-col">
  <div class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] grid-cols-[200px_1fr_330px] gap-px bg-ink-950/60">
    <aside class="no-scrollbar overflow-y-auto bg-ink-900/70 p-3">
      <div class="hud-label mb-2 flex items-center gap-1.5"><Icon name="filter" size={12} />Fields</div>
      {#each sc.fields as f}
        {@const tops = topValues(events, f, 4)}
        <div class="mb-3">
          <div class="mb-1 font-mono text-[12px] text-cyan-300">{f}</div>
          {#each tops as tv}
            <button class="relative mb-0.5 flex w-full items-center justify-between overflow-hidden rounded-[3px] px-1.5 py-[3px] text-left transition hover:bg-white/5"
              onclick={() => submit(`index=${events[0]?.index ?? '*'} ${f}="${tv.value}"`)}>
              <span class="absolute inset-y-0 left-0 w-full origin-left rounded-[3px] {hot(tv.value) ? 'bg-coral-500/25' : 'bg-cyan-400/10'}" style="transform:scaleX({tv.pct})"></span>
              <span class="relative truncate font-mono text-[11px] {hot(tv.value) ? 'text-coral-400' : 'text-mist-200'}">{tv.value}</span>
              <span class="relative font-mono text-[10px] text-mist-400 num">{tv.count}</span>
            </button>
          {/each}
        </div>
      {/each}
      <div class="mt-4 rounded-sm bg-amber-400/5 p-2.5 ring-1 ring-amber-400/15">
        <div class="hud-label mb-1 flex items-center gap-1 !text-amber-300"><Icon name="bulb" size={12} />Pattern</div>
        <p class="text-[12px] leading-snug text-mist-200">{sc.pattern}</p>
      </div>
    </aside>

    <section class="flex min-w-0 flex-col bg-ink-900/55">
      <form class="flex items-center gap-2 border-b border-white/5 p-3" onsubmit={(e) => { e.preventDefault(); submit() }}>
        <div class="relative flex h-10 flex-1 items-center rounded-sm bg-ink-950/80 ring-1 ring-white/10 focus-within:ring-amber-400/50">
          <span class="pl-3 pr-2 text-amber-400"><Icon name="search" size={15} /></span>
          <div class="relative h-full flex-1 overflow-hidden">
            <div class="pointer-events-none absolute inset-0 flex items-center whitespace-pre font-mono text-[13px]" aria-hidden="true">{#each toks as tk}<span class={tk.c}>{tk.t}</span>{/each}</div>
            <input bind:value={query} spellcheck="false" class="absolute inset-0 w-full bg-transparent font-mono text-[13px] text-transparent caret-amber-400 outline-none selection:bg-amber-400/30" aria-label="BQL query" />
          </div>
        </div>
        <button class="btn-plate h-10" type="submit"><Icon name="play" size={13} />Run</button>
      </form>
      <div class="flex flex-wrap gap-1.5 px-3 pt-2">
        {#each sc.chips as c}<button class="rounded-sm bg-ink-800 px-2.5 py-1 text-[12px] text-mist-200 ring-1 ring-white/10 transition hover:text-amber-300 hover:ring-amber-400/40 {ran === c.q ? 'text-amber-300 ring-amber-400/40' : ''}" onclick={() => submit(c.q)}>{c.label}</button>{/each}
      </div>
      {#if error}<div class="mx-3 mt-2 rounded-sm bg-alarm-500/10 px-3 py-1.5 font-mono text-[12px] text-alarm-400 ring-1 ring-alarm-500/30">{error}</div>{/if}

      <div class="px-3 pt-3">
        <div class="relative flex h-[64px] items-end gap-[2px] rounded-sm bg-ink-950/50 px-1.5 pt-2 ring-1 ring-white/5">
          {#each buckets as b}
            <div class="relative flex h-full flex-1 flex-col justify-end">
              <div class="w-full origin-bottom rounded-t-[1px] bg-gradient-to-t from-coral-600 to-coral-400 transition-transform duration-500" style="height:100%;transform:scaleY({(b.bad + b.ok) / peak})"></div>
              <div class="absolute bottom-0 w-full origin-bottom bg-teal-500 transition-transform duration-500" style="height:100%;transform:scaleY({b.ok / peak})"></div>
            </div>
          {/each}
        </div>
      </div>

      <div class="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-3 pt-3">
        {#if result?.kind === 'table'}
          <table class="w-full border-separate border-spacing-0 overflow-hidden rounded-sm text-left ring-1 ring-white/5">
            <thead><tr class="bg-ink-800/80">{#each result.columns as c}<th class="px-3 py-1.5 font-cond text-[11px] font-semibold uppercase tracking-hud text-mist-400">{c}</th>{/each}</tr></thead>
            <tbody>
              {#each result.rows.slice(0, 40) as row, i}
                {@const h = result.columns.some((c) => hot(row[c]))}
                <tr class="{h ? 'bg-coral-500/10' : i % 2 ? 'bg-ink-900/40' : ''}">
                  {#each result.columns as c}<td class="px-3 py-1.5 font-mono text-[12px] num {hot(row[c]) ? 'text-coral-400' : 'text-mist-100'}">{cell(c, row[c])}</td>{/each}
                </tr>
              {/each}
            </tbody>
          </table>
          <div class="mt-1 font-mono text-[10.5px] text-mist-400">{result.rows.length} rows</div>
        {:else if result}
          <div class="hud-label mb-1.5">{result.events.length} events</div>
          <div class="rounded-sm bg-ink-950/60 ring-1 ring-white/5">
            {#each result.events.slice(0, 60) as e (e.id)}
              <div class="flex gap-3 border-b border-white/[.03] px-3 py-[5px] font-mono text-[11.5px] leading-tight {fresh.has(e.id) ? 'fresh' : ''}">
                <span class="shrink-0 text-mist-400 num">{fmt(e._time)}</span>
                <span class="w-[86px] shrink-0 truncate text-amber-300/80">{e.sourcetype}</span>
                <span class="truncate">{#each rawToks(e.raw.replace(/^\S+Z \S+ /, '')) as tk}<span class={tk.c}>{tk.t}</span>{/each}</span>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </section>

    <aside class="no-scrollbar flex flex-col gap-3 overflow-y-auto bg-ink-900/70 p-3">
      <div class="hud-label flex items-center gap-1.5"><Icon name="target" size={12} />Case questions</div>
      {#each questions as q, qi}
        <div class="chamfer-sm bg-ink-800/80 p-3 ring-1 ring-white/5" in:fly={{ x: 16, duration: settings.calm ? 0 : 320, delay: qi * 80, easing: cubicOut }}>
          <p class="mb-2 text-[13px] leading-snug text-mist-50">{q.text}</p>
          <div class="grid gap-1">
            {#each q.options as o, oi}
              {@const a = answers[qi]}
              <button class="rounded-sm px-2 py-1.5 text-left font-mono text-[12px] ring-1 transition {a === null ? 'bg-ink-950/50 text-mist-100 ring-white/10 hover:ring-amber-400/50' : oi === q.answer ? 'bg-jade-500/15 text-jade-200 ring-jade-400/50' : oi === a ? 'bg-coral-500/10 text-coral-300 ring-coral-500/50' : 'text-mist-400 ring-transparent'}"
                onclick={() => answer(qi, oi)}>{o}</button>
            {/each}
          </div>
          {#if answers[qi] !== null}<p class="mt-2 text-[12px] leading-snug text-mist-300" in:fly={{ y: 4, duration: settings.calm ? 0 : 200 }}>{q.why}</p>{/if}
        </div>
      {/each}
      {#if stage.action}
        <button class="btn-plate mt-1 w-full" disabled={!answeredAll || acted || checked} onclick={act}><Icon name="block" size={14} />{acted ? 'Done' : stage.action.label}</button>
        {#if acted}<Chip tone="jade" class="self-start">Action taken</Chip>{/if}
      {/if}
    </aside>
  </div>
  <StageFoot ready={answeredAll && (!stage.action || acted)} {checked} score={res?.score ?? 0} oncheck={check} oncontinue={() => res && onfinish(res)} label="Close case">
    {#snippet status()}<span class="hud-label">{events.length} events · {answers.filter((a) => a !== null).length}/{questions.length} answered · type your own BQL or use a chip</span>{/snippet}
  </StageFoot>
</div>

<style>
  .fresh { animation: fresh 1.4s cubic-bezier(.16, 1, .3, 1); }
  @keyframes fresh { from { background: rgba(242, 165, 65, 0.22); transform: translateX(-6px); } to { background: transparent; transform: none; } }
</style>
