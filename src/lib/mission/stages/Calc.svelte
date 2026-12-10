<script lang="ts">
  import { fly } from 'svelte/transition'
  import Icon from '$lib/components/icons/Icon.svelte'
  import StageFoot from '../StageFoot.svelte'
  import { shuffleOptions } from '../grade'
  import type { CalcStage, StageResult } from '../types'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /**
   * Calc: live sliders feed a formula you can see (ALE = SLE × ARO, entropy = length × log2(pool),
   * RPO/RTO against a backup schedule, a CVSS-like score). Play with it, then answer the question.
   */
  let { stage, onfinish }: { stage: CalcStage; onfinish: (r: StageResult) => void } = $props()
  const question = shuffleOptions(stage.question)
  let v = $state<Record<string, number>>(Object.fromEntries(stage.sliders.map((s) => [s.id, s.value])))
  let pick = $state<number | null>(null)
  let checked = $state(false)
  let result = $state<StageResult | null>(null)

  const cedi = (n: number) => '₵' + Math.round(n).toLocaleString('en-GH')
  const fmt = (n: number, f?: string, unit = '') => (f === 'cedi' ? cedi(n) : f === 'pct' ? `${Math.round(n * 100)}%` : `${+n.toFixed(2)}${unit ? ' ' + unit : ''}`)

  /** Each formula returns the lines shown on the "chalkboard" plus the big result. */
  const board = $derived.by(() => {
    if (stage.formula === 'ale') {
      const av = v.av ?? 0, ef = v.ef ?? 0, aro = v.aro ?? 0
      const sle = av * ef
      return { lines: [`SLE = AV × EF = ${cedi(av)} × ${Math.round(ef * 100)}% = ${cedi(sle)}`, `ALE = SLE × ARO = ${cedi(sle)} × ${aro}`], big: cedi(sle * aro), label: 'Annualised loss expectancy', meter: Math.min(1, (sle * aro) / ((stage.sliders.find((s) => s.id === 'av')?.max ?? 1) * 2)) }
    }
    if (stage.formula === 'entropy') {
      const len = v.len ?? 8, pool = v.pool ?? 26
      const bits = len * Math.log2(pool)
      const years = Math.pow(2, bits) / 1e11 / 31_536_000
      const crack = years < 1 / 365 ? `${Math.max(1, Math.round(years * 31_536_000))} seconds` : years < 1 ? `${Math.round(years * 365)} days` : years < 1e6 ? `${Math.round(years).toLocaleString()} years` : 'longer than the universe'
      return { lines: [`bits = length × log₂(pool) = ${len} × log₂(${pool})`, `offline guess rate 10¹¹/s → ${crack}`], big: `${Math.round(bits)} bits`, label: 'Password entropy', meter: Math.min(1, bits / 128) }
    }
    if (stage.formula === 'rpo') {
      const every = v.every ?? 24, restore = v.restore ?? 4, rpo = v.rpo ?? 4, rto = v.rto ?? 8
      const okP = every <= rpo, okT = restore <= rto
      return { lines: [`worst data loss = backup interval = ${every} h  vs RPO ${rpo} h ${okP ? '✓' : '✗'}`, `restore time = ${restore} h  vs RTO ${rto} h ${okT ? '✓' : '✗'}`], big: okP && okT ? 'Meets targets' : 'Misses targets', label: 'Recovery objectives', meter: okP && okT ? 1 : okP || okT ? 0.5 : 0.15 }
    }
    // cvss-like: base from exploitability × impact (simplified, labelled as such)
    const av = v.av ?? 1, pr = v.pr ?? 1, ui = v.ui ?? 1, imp = v.imp ?? 1
    const score = Math.min(10, Math.round((av * pr * ui * 3.9 + imp * 6.1) * 10) / 10)
    const band = score >= 9 ? 'Critical' : score >= 7 ? 'High' : score >= 4 ? 'Medium' : score > 0 ? 'Low' : 'None'
    return { lines: [`exploitability = vector × privileges × interaction`, `impact = confidentiality + integrity + availability`], big: `${score} ${band}`, label: 'Severity (simplified CVSS)', meter: score / 10 }
  })

  function check() {
    const ok = pick === question.answer
    result = { score: ok ? 1 : 0, evidence: [{ concept: question.concept, ok }], notes: [] }
    checked = true
    sfx(ok ? 'success' : 'deny')
  }
</script>

<div class="flex h-full flex-col">
  <div class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] grid-cols-[1fr_1fr] gap-px bg-ink-950/50">
    <div class="no-scrollbar flex flex-col gap-5 overflow-y-auto bg-ink-900/55 p-6">
      {#each stage.sliders as s (s.id)}
        <label class="block">
          <span class="mb-2 flex items-baseline justify-between"><span class="text-[14px] text-mist-100">{s.label}</span><span class="font-mono text-[15px] text-amber-300 num">{fmt(v[s.id], s.fmt, s.unit)}</span></span>
          <input type="range" min={s.min} max={s.max} step={s.step} bind:value={v[s.id]} class="slider w-full" disabled={checked} oninput={() => sfx('type', 1.4)} />
        </label>
      {/each}
      <div class="chalk mt-auto rounded-sm p-4 font-mono text-[13px] leading-relaxed text-mist-200 ring-1 ring-white/5">
        {#each board.lines as l}<div>{l}</div>{/each}
      </div>
    </div>
    <div class="flex flex-col bg-ink-950/60 p-6">
      <div class="hud-label">{board.label}</div>
      <div class="mt-1 font-display text-[40px] leading-none text-mist-50 num">{board.big}</div>
      <div class="mt-3 h-2 overflow-hidden rounded-full bg-ink-700"><div class="h-full origin-left rounded-full bg-gradient-to-r from-jade-400 via-amber-400 to-alarm-500 transition-transform duration-300" style="transform:scaleX({board.meter})"></div></div>
      <div class="mt-8 text-[16px] leading-snug text-mist-50">{question.text}</div>
      <div class="mt-3 grid gap-2">
        {#each question.options as o, i}
          {@const st = checked ? (i === question.answer ? 'is-ok' : i === pick ? 'is-bad' : 'opacity-50') : pick === i ? 'is-picked' : ''}
          <button class="tile {st}" onclick={() => { if (!checked) { pick = i; sfx('click') } }}><span class="font-mono text-[11px] text-mist-400">{String.fromCharCode(65 + i)}</span>{o}</button>
        {/each}
      </div>
      {#if checked}<p class="mt-4 flex items-start gap-2 text-[13px] leading-snug text-mist-200" in:fly={{ y: 8, duration: settings.calm ? 0 : 260 }}><Icon name="bulb" size={14} class="mt-0.5 text-amber-400" />{question.why}</p>{/if}
    </div>
  </div>
  <StageFoot ready={pick !== null} {checked} score={result?.score ?? 0} oncheck={check} oncontinue={() => result && onfinish(result)} label="Answer">
    {#snippet status()}<span class="hud-label">Move the sliders · the maths updates live</span>{/snippet}
  </StageFoot>
</div>

<style>
  .chalk { background: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.015) 0 2px, transparent 2px 4px), #0a1222; }
  .slider { -webkit-appearance: none; appearance: none; height: 6px; border-radius: 9999px; background: #18263f; outline: none; }
  .slider::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; border-radius: 9999px; background: linear-gradient(#ffc874, #e08f2a); box-shadow: 0 0 12px rgba(242, 165, 65, 0.6); cursor: pointer; }
  .slider::-moz-range-thumb { width: 20px; height: 20px; border: 0; border-radius: 9999px; background: linear-gradient(#ffc874, #e08f2a); box-shadow: 0 0 12px rgba(242, 165, 65, 0.6); cursor: pointer; }
</style>
