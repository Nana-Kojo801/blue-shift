<script lang="ts">
  import { onMount } from 'svelte'
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import Chip from '$lib/components/ui/Chip.svelte'
  import Order from '$lib/mission/stages/Order.svelte'
  import { examForm, scaled, type Q } from '$lib/data/questions'
  import { DOMAINS } from '$lib/data/objectives'
  import type { OrderStage, StageResult } from '$lib/mission/types'
  import { save } from '$lib/state/save.svelte'
  import { miniUnlocked, fullUnlocked } from '$lib/state/progress'
  import { router } from '$lib/state/router.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx, music } from '$lib/audio/audio'

  /**
   * Cert Check: a practice exam in the exam's shape. Mini: 15 questions + 1 performance-based
   * item. Full: 90 questions + 2 PBQs, 90-minute clock, flag-for-review, 100–900 scaled score
   * with the 750 pass line. Scoring here is a practice estimate, not CompTIA's formula.
   */
  type Kind = 'mini' | 'full'
  const PBQS: OrderStage[] = [
    { kind: 'order', prompt: 'Put the incident response process in order.', concept: 'ir-process', steps: [
      { id: 'p', text: 'Preparation' }, { id: 'd', text: 'Detection' }, { id: 'a', text: 'Analysis' }, { id: 'c', text: 'Containment' }, { id: 'e', text: 'Eradication' }, { id: 'r', text: 'Recovery' }, { id: 'l', text: 'Lessons learned' }] },
    { kind: 'order', prompt: 'Collect evidence in order of volatility, most volatile first.', concept: 'order-of-volatility', steps: [
      { id: 'cpu', text: 'CPU registers and cache' }, { id: 'ram', text: 'RAM and running processes' }, { id: 'net', text: 'Network connections and ARP cache' }, { id: 'tmp', text: 'Temporary files and swap' }, { id: 'disk', text: 'Disk image' }, { id: 'bkp', text: 'Remote logs and backups' }] },
  ]
  let kind = $state<Kind | null>(null)
  let qs = $state<Q[]>([])
  let ans = $state<(number | null)[]>([])
  let flags = $state<boolean[]>([])
  let i = $state(0)
  let pbqIdx = $state(-1)
  let pbqScores: number[] = []
  let elapsed = $state(0)
  let result = $state<{ pct: number; score: number; byDomain: Record<string, number> } | null>(null)
  let iv: ReturnType<typeof setInterval> | undefined
  onMount(() => { music('investigate'); return () => clearInterval(iv) })

  function begin(k: Kind) {
    kind = k
    qs = examForm(k === 'mini' ? 15 : 90)
    ans = qs.map(() => null); flags = qs.map(() => false); i = 0; pbqScores = []; elapsed = 0
    pbqIdx = 0 // PBQs first, as on the real exam
    iv = setInterval(() => elapsed++, 1000)
    sfx('open')
  }
  function pbqDone(r: StageResult) {
    pbqScores.push(r.score)
    const n = kind === 'mini' ? 1 : 2
    pbqIdx = pbqIdx + 1 < n ? pbqIdx + 1 : -1
  }
  function submit() {
    clearInterval(iv)
    const byDomain: Record<string, number> = {}
    for (const d of DOMAINS) {
      const idx = qs.map((q, k) => (q.domain === d.id ? k : -1)).filter((k) => k >= 0)
      byDomain[d.id] = idx.length ? idx.filter((k) => ans[k] === qs[k].answer).length / idx.length : 0
    }
    const correct = qs.filter((q, k) => ans[k] === q.answer).length + pbqScores.reduce((a, b) => a + b, 0) * 3
    const total = qs.length + pbqScores.length * 3
    const pct = correct / total
    result = { pct, score: scaled(pct), byDomain }
    save.evidence(qs.map((q, k) => ({ concept: q.concept, ok: ans[k] === q.answer })))
    save.data.checks.push({ kind: kind!, scaled: result.score, at: Date.now(), byDomain })
    save.persist()
    sfx(result.score >= 750 ? 'success' : 'fail')
    music(result.score >= 750 ? 'victory' : 'failure')
  }
  const answered = $derived(ans.filter((a) => a !== null).length)
  const limit = $derived(kind === 'mini' ? 20 * 60 : 90 * 60)
  const clock = $derived(`${Math.floor(Math.max(0, limit - elapsed) / 60)}:${String(Math.max(0, limit - elapsed) % 60).padStart(2, '0')}`)
  const last = $derived(save.data.checks.at(-1))
  function key(e: KeyboardEvent) {
    if (!kind || result || pbqIdx >= 0) return
    const n = Number(e.key)
    if (n >= 1 && n <= 4) { ans[i] = n - 1; sfx('click') }
    else if (e.key === 'ArrowRight' && i < qs.length - 1) i++
    else if (e.key === 'ArrowLeft' && i > 0) i--
  }
</script>

<svelte:window onkeydown={key} />

<div class="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,#1A1430,#060A14)]"></div>
<div class="absolute inset-x-0 bottom-0 top-[70px] z-10 flex flex-col px-8 pb-6">
  {#if !kind}
    <div class="mx-auto mt-[6vh] w-[min(880px,94vw)]" in:fly={{ y: 20, duration: settings.calm ? 0 : 500, easing: cubicOut }}>
      <div class="hud-label !text-amber-300">Cert Check</div>
      <h1 class="font-display text-[30px] text-mist-50">Practice in the exam's shape</h1>
      <p class="mt-2 max-w-[620px] text-mist-200">Performance-based items first, then multiple choice. Flag anything to come back to. Scaled 100 to 900; 750 passes.</p>
      <div class="mt-6 grid gap-4 md:grid-cols-2">
        {#each [{ k: 'mini' as Kind, t: 'Mini Check', s: '15 questions · 1 PBQ · ~20 min', u: miniUnlocked(), lock: 'Unlocks after Shift 4' }, { k: 'full' as Kind, t: 'Full Check', s: '90 questions · 2 PBQs · 90 min', u: fullUnlocked(), lock: 'Unlocks after Shift 9' }] as c}
          <button class="chamfer glass glass-noise flex flex-col items-start gap-2 p-5 text-left transition hover:-translate-y-0.5 {c.u ? '' : 'opacity-50'}" onclick={() => (c.u ? begin(c.k) : sfx('deny'))}>
            <span class="flex w-full items-center gap-2"><Icon name="badge" size={20} class="text-amber-300" /><span class="font-display text-[18px] text-mist-50">{c.t}</span>{#if !c.u}<span class="ml-auto"><Chip><Icon name="lock" size={10} />{c.lock}</Chip></span>{/if}</span>
            <span class="text-[13px] text-mist-300">{c.s}</span>
          </button>
        {/each}
      </div>
      {#if last}<p class="mt-5 text-[13px] text-mist-300">Last attempt: <span class="font-mono {last.scaled >= 750 ? 'text-jade-300' : 'text-coral-400'}">{last.scaled}</span> ({last.kind}).</p>{/if}
    </div>
  {:else if result}
    <div class="mx-auto mt-[4vh] w-[min(820px,94vw)]" in:fly={{ y: 20, duration: settings.calm ? 0 : 500 }}>
      <div class="flex items-center gap-6">
        <div class="font-display text-[72px] leading-none num {result.score >= 750 ? 'text-jade-300' : 'text-coral-400'}">{result.score}</div>
        <div><div class="font-display text-[22px] text-mist-50">{result.score >= 750 ? 'Pass' : 'Not yet'}</div><div class="text-mist-300">{Math.round(result.pct * 100)}% · pass line 750 · practice estimate</div></div>
      </div>
      <div class="mt-6 space-y-2">
        {#each DOMAINS as d}
          <div class="flex items-center gap-3"><span class="w-64 truncate text-[13px] text-mist-100">{d.id}. {d.name}</span><span class="h-2 flex-1 overflow-hidden rounded-full bg-ink-700"><span class="block h-full origin-left rounded-full" style="background:{d.color};transform:scaleX({result.byDomain[d.id]})"></span></span><span class="w-12 text-right font-mono text-[12px] text-mist-200">{Math.round(result.byDomain[d.id] * 100)}%</span></div>
        {/each}
      </div>
      <div class="mt-6 flex gap-2"><button class="btn-ghost" onclick={() => { kind = null; result = null }}>Back</button><button class="btn-plate" onclick={() => router.go('clearance', 'calls')}><Icon name="phone" size={14} />Review misses</button></div>
    </div>
  {:else if pbqIdx >= 0}
    <div class="mb-3 flex items-center gap-3"><Chip tone="amber">Performance-based {pbqIdx + 1}</Chip><span class="text-[16px] text-mist-50">{PBQS[pbqIdx].prompt}</span><span class="ml-auto font-mono text-amber-300">{clock}</span></div>
    {#key pbqIdx}<div class="chamfer glass min-h-0 flex-1 overflow-hidden"><Order stage={PBQS[pbqIdx]} onfinish={pbqDone} /></div>{/key}
  {:else}
    {@const q = qs[i]}
    <div class="mb-4 flex items-center gap-3">
      <span class="font-mono text-[13px] text-mist-200">Question {i + 1} / {qs.length}</span>
      <span class="text-[12px] text-mist-400">{answered} answered</span>
      <span class="ml-auto flex items-center gap-1.5 font-mono text-[15px] {limit - elapsed < 300 ? 'text-alarm-400' : 'text-amber-300'}"><Icon name="clock" size={15} />{clock}</span>
      <button class="btn-plate" onclick={submit}>Submit exam</button>
    </div>
    <div class="flex min-h-0 flex-1 gap-5">
      <div class="chamfer glass glass-noise min-w-0 flex-1 overflow-y-auto p-7">
        {#key i}
          <div in:fly={{ x: 20, duration: settings.calm ? 0 : 260, easing: cubicOut }}>
            <p class="text-[19px] leading-snug text-mist-50">{q.text}</p>
            <div class="mt-5 grid gap-2">
              {#each q.options as o, n}
                <button class="tile !py-3 {ans[i] === n ? 'is-picked' : ''}" onclick={() => { ans[i] = n; sfx('click') }}>
                  <span class="grid h-6 w-6 shrink-0 place-items-center rounded-sm bg-ink-950/60 font-mono text-[11px] text-mist-300 ring-1 ring-white/10">{String.fromCharCode(65 + n)}</span><span class="flex-1">{o}</span>
                </button>
              {/each}
            </div>
          </div>
        {/key}
        <div class="mt-6 flex items-center gap-2">
          <button class="btn-ghost" disabled={i === 0} onclick={() => i--}>Previous</button>
          <button class="btn-ghost" onclick={() => { flags[i] = !flags[i]; sfx('toggle') }}><Icon name="warn" size={13} class={flags[i] ? 'text-amber-400' : ''} />{flags[i] ? 'Flagged' : 'Flag'}</button>
          <button class="btn-plate ml-auto" disabled={i === qs.length - 1} onclick={() => i++}>Next <Icon name="arrowRight" size={14} /></button>
        </div>
      </div>
      <aside class="no-scrollbar w-[220px] shrink-0 overflow-y-auto">
        <div class="grid grid-cols-6 gap-1">
          {#each qs as _, k}
            <button class="relative h-8 rounded-sm font-mono text-[11px] ring-1 transition {k === i ? 'bg-amber-400 text-ink-950 ring-amber-300' : ans[k] !== null ? 'bg-ink-700 text-mist-100 ring-white/10' : 'bg-ink-900 text-mist-400 ring-white/5'}" onclick={() => (i = k)}>
              {k + 1}{#if flags[k]}<span class="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-400"></span>{/if}
            </button>
          {/each}
        </div>
      </aside>
    </div>
  {/if}
</div>
