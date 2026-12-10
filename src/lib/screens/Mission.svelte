<script lang="ts">
  import { onMount, type Component } from 'svelte'
  import { fly, fade, scale } from 'svelte/transition'
  import { cubicOut, backOut } from 'svelte/easing'
  import Stage from '$lib/components/scene/Stage.svelte'
  import Portrait from '$lib/components/scene/Portrait.svelte'
  import DialogueBox from '$lib/components/scene/DialogueBox.svelte'
  import AppWindow from '$lib/components/ui/AppWindow.svelte'
  import Chip from '$lib/components/ui/Chip.svelte'
  import Icon from '$lib/components/icons/Icon.svelte'
  import Debrief from '$lib/mission/Debrief.svelte'
  import { loadMission } from '$lib/data/missions'
  import { portrait, envUrl, CAST, type CastId } from '$lib/data/assets'
  import { OBJECTIVES } from '$lib/data/objectives'
  import { APPS, PASS, combine, gradeOf, XP } from '$lib/mission/grade'
  import type { Mission, Stage as MStage, StageResult, Line, Grade, Evidence } from '$lib/mission/types'
  import { router } from '$lib/state/router.svelte'
  import { save } from '$lib/state/save.svelte'
  import { game } from '$lib/state/game.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx, music, type MusicName } from '$lib/audio/audio'

  /**
   * The mission runner. Brief (cast over the painting) → stages (each a reusable engine inside
   * an app window, or full-bleed for scenes) → fail-forward retries with a one-line hint →
   * win lines → debrief. Bosses add a pressure meter that drains while you work.
   */
  const STAGES: Record<MStage['kind'], () => Promise<{ default: Component<any> }>> = {
    sort: () => import('$lib/mission/stages/Sort.svelte'),
    order: () => import('$lib/mission/stages/Order.svelte'),
    spot: () => import('$lib/mission/stages/Spot.svelte'),
    choice: () => import('$lib/mission/stages/Choice.svelte'),
    toggles: () => import('$lib/mission/stages/Toggles.svelte'),
    slots: () => import('$lib/mission/stages/Slots.svelte'),
    graph: () => import('$lib/mission/stages/Graph.svelte'),
    calc: () => import('$lib/mission/stages/Calc.svelte'),
    mail: () => import('$lib/mission/stages/Mail.svelte'),
    quiz: () => import('$lib/mission/stages/Quiz.svelte'),
    siem: () => import('$lib/mission/stages/Siem.svelte'),
    firewall: () => import('$lib/mission/stages/Firewall.svelte'),
    campus: () => import('$lib/mission/stages/Campus.svelte'),
    custom: () => import('$lib/mission/stages/Ransomware.svelte'),
  }

  let mission = $state<Mission | null>(null)
  let missing = $state(false)
  type Phase = 'brief' | 'stage' | 'retry' | 'lose' | 'win' | 'debrief'
  let phase = $state<Phase>('brief')
  let li = $state(0)
  let si = $state(0)
  let attempt = $state(0)
  let Comp = $state<Component<any> | null>(null)
  let attempts: StageResult[][] = []
  let lastFail = $state<StageResult | null>(null)
  let outcome = $state<{ grade: Grade; score: number; evidence: Evidence[]; xp: number; first: boolean } | null>(null)

  // ---------- boss meter ----------
  let meter = $state(0)
  let meterIv: ReturnType<typeof setInterval> | undefined
  // ---------- soft stage timer ----------
  let timeLeft = $state(0)
  let timerIv: ReturnType<typeof setInterval> | undefined

  /** Bosses fight, frantic missions race, build missions plan, the rest investigate. */
  const trackFor = (m: Mission): MusicName => (m.boss ? 'boss' : m.pace === 'frantic' ? 'incident' : m.pace === 'build' ? 'map' : 'investigate')

  onMount(() => {
    loadMission(router.current.param).then((m) => {
      if (!m) { missing = true; return }
      mission = m
      if (m.meter) meter = m.meter.start
      music(trackFor(m))
      game.shift = { n: m.shift, name: '', objective: m.title }
    })
    return () => { clearInterval(meterIv); clearInterval(timerIv) }
  })

  const stage = $derived(mission?.stages[si])
  const line = $derived<Line | undefined>(phase === 'brief' ? mission?.brief[li] : phase === 'win' ? mission?.win?.[li] : phase === 'lose' ? mission?.lose?.[li] : undefined)
  const briefCast = $derived<CastId[]>(mission ? ([...new Set((phase === 'win' ? mission.win ?? [] : phase === 'lose' ? mission.lose ?? [] : mission.brief).map((l) => l.who))].slice(0, 2) as CastId[]) : [])
  const fullBleed = $derived(stage?.kind === 'choice' || stage?.kind === 'custom')
  const app = $derived(APPS[stage?.app ?? (stage?.kind === 'siem' ? 'lantern' : stage?.kind === 'firewall' ? 'gatekeeper' : stage?.kind === 'campus' ? 'sentry' : stage?.kind === 'mail' ? 'post' : 'scene')])

  function nextLine() {
    const list = phase === 'brief' ? mission!.brief : phase === 'win' ? mission!.win ?? [] : mission!.lose ?? []
    if (li < list.length - 1) { li++; return }
    li = 0
    if (phase === 'brief') startStage(0)
    else if (phase === 'win') toDebrief()
    else if (phase === 'lose') { phase = 'retry' }
  }
  async function startStage(i: number) {
    si = i
    const s = mission!.stages[i]
    Comp = null
    Comp = (await STAGES[s.kind]()).default
    attempt++
    phase = 'stage'
    if (s.timer && !(s.kind === 'sort' && s.conveyor)) {
      timeLeft = Math.round(s.timer * (settings.data.relaxedTimers ? 1.5 : 1))
      clearInterval(timerIv)
      timerIv = setInterval(() => { if (timeLeft > 0) { timeLeft--; if (timeLeft <= 10 && timeLeft > 0) sfx('ping', 1.4) } }, 1000)
    } else timeLeft = 0
    if (mission!.meter && !meterIv) {
      meterIv = setInterval(() => {
        if (phase !== 'stage') return
        meter = Math.max(0, meter - mission!.meter!.perSec * (settings.data.relaxedTimers ? 0.66 : 1))
        if (meter <= 0) bossLost()
      }, 1000)
    }
  }
  function bossLost() {
    clearInterval(meterIv); meterIv = undefined
    sfx('fail')
    lastFail = { score: 0, evidence: [], notes: [] }
    attempts[si] = [...(attempts[si] ?? []), lastFail]
    if (mission!.lose?.length) { li = 0; phase = 'lose' } else phase = 'retry'
  }
  function finishStage(r: StageResult) {
    clearInterval(timerIv)
    const s = mission!.stages[si]
    // Overtime is a soft penalty, never a hard fail.
    if (s.timer && timeLeft === 0 && !(s.kind === 'sort' && s.conveyor)) r = { ...r, score: r.score * 0.85, notes: [...r.notes, 'overtime'] }
    attempts[si] = [...(attempts[si] ?? []), r]
    if (r.score < PASS) { lastFail = r; phase = 'retry'; sfx('fail'); return }
    advance()
  }
  function advance() {
    if (si < mission!.stages.length - 1) startStage(si + 1)
    else if (mission!.win?.length) { li = 0; phase = 'win'; clearInterval(meterIv); sfx('success') }
    else toDebrief()
  }
  function retry() {
    save.data.stats.hints++
    if (mission!.meter && meter <= 0) meter = mission!.meter.start * 0.6
    startStage(si)
  }
  function moveOn() { advance() }
  function toDebrief() {
    clearInterval(meterIv); clearInterval(timerIv)
    const c = combine(attempts.filter(Boolean))
    let score = c.score
    if (mission!.meter) score = Math.min(1, score * 0.85 + 0.15 * (meter / mission!.meter.start))
    const grade = gradeOf(score)
    const first = !save.data.missions[mission!.id]?.done
    const xp = Math.round(XP[grade] * (mission!.boss ? 1.5 : 1) * (first ? 1 : 0.25))
    save.record(mission!.id, grade, score)
    save.evidence(c.evidence)
    save.unlock(mission!.debrief.map((d) => d.concept))
    save.addXp(xp)
    if (mission!.boss) save.data.stats.incidents++
    save.persist()
    outcome = { grade, score, evidence: c.evidence, xp, first }
    phase = 'debrief'
    music(grade === 'F' ? 'failure' : 'victory')
  }
  function replay() {
    attempts = []; outcome = null; li = 0; si = 0; attempt = 0
    if (mission!.meter) meter = mission!.meter.start
    phase = 'brief'
    music(trackFor(mission!))
  }
  const fmtMeter = (v: number) => {
    const u = mission?.meter?.unit
    return u === 'cedi' ? '₵' + Math.round(v).toLocaleString() : u === 'pct' ? `${Math.round(v)}%` : Math.round(v).toLocaleString()
  }
  const startChoice = [{ id: 'go', label: 'Let\'s go', icon: 'play' as const, hint: '' }]
</script>

{#if missing}
  <div class="grid h-full place-items-center">
    <div class="text-center"><p class="text-mist-200">That mission does not exist.</p><button class="btn-plate mt-4" onclick={() => router.go('hub')}>Back to the office</button></div>
  </div>
{:else if mission}
  <!-- background painting: brief/scenes full colour, tool stages dimmed -->
  <Stage src={envUrl(stage?.kind === 'spot' || stage?.kind === 'choice' ? (('bg' in stage && stage.bg) || mission.bg) : mission.bg)} imgClass={phase === 'stage' && !fullBleed ? 'brightness-[.42] saturate-[.85]' : ''} depth={phase === 'stage' && !fullBleed ? 6 : 14}>
    {#snippet overlay()}<div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(6,10,20,.78))]"></div>{/snippet}
  </Stage>

  <!-- mission header: title, objectives, stage pips, boss meter -->
  <div class="pointer-events-none absolute left-1/2 top-[70px] z-20 flex -translate-x-1/2 items-center gap-3">
    <div class="chamfer glass glass-blur flex items-center gap-3 px-3 py-1.5" in:fly={{ y: -12, duration: settings.calm ? 0 : 400 }}>
      <span class="font-mono text-[12px] text-amber-300">{mission.id}</span>
      <span class="font-display text-[13px] text-mist-50">{mission.title}</span>
      {#if mission.boss}<Chip tone="alarm">Boss</Chip>{/if}
      <span class="hidden gap-1 lg:flex">{#each mission.objectives as o}<span class="rounded-sm bg-ink-950/60 px-1.5 py-0.5 font-mono text-[10px] text-mist-300 ring-1 ring-white/10" title={OBJECTIVES[o]}>{o}</span>{/each}</span>
      {#if mission.stages.length > 1}
        <span class="flex gap-1">{#each mission.stages as _, i}<span class="h-1.5 w-4 rounded-full {i < si || phase === 'win' || phase === 'debrief' ? 'bg-amber-400' : i === si && phase !== 'brief' ? 'bg-amber-300 animate-pulse' : 'bg-ink-600'}"></span>{/each}</span>
      {/if}
    </div>
    {#if mission.meter && phase !== 'debrief' && phase !== 'brief'}
      {@const pct = meter / mission.meter.start}
      <div class="chamfer glass glass-blur flex items-center gap-2 px-3 py-1.5" in:fly={{ y: -12, duration: settings.calm ? 0 : 400 }}>
        <Icon name={mission.meter.icon} size={15} class={pct < 0.3 ? 'animate-pulse text-alarm-400' : 'text-amber-300'} />
        <span class="hud-label">{mission.meter.label}</span>
        <span class="w-24 font-mono text-[13px] num {pct < 0.3 ? 'text-alarm-400' : 'text-mist-50'}">{fmtMeter(meter)}</span>
        <div class="h-1.5 w-24 overflow-hidden rounded-full bg-ink-700"><div class="h-full origin-left rounded-full transition-transform duration-1000 {pct < 0.3 ? 'bg-alarm-500' : 'bg-amber-400'}" style="transform:scaleX({pct})"></div></div>
      </div>
    {/if}
  </div>

  {#if phase === 'brief' || phase === 'win' || phase === 'lose'}
    {#each briefCast as who, i (who + phase)}
      {@const src = portrait(who, line?.who === who ? line?.expr : 'neutral')}
      {#if src}
        <div class="pointer-events-none absolute bottom-0 z-10 h-[78vh] w-[34vw] max-w-[560px] {i === 0 ? 'left-[5%]' : 'right-[5%]'}" in:fly={{ y: 40, duration: settings.calm ? 0 : 600, delay: 100 * i, easing: cubicOut }}>
          <Portrait {src} name={CAST[who].name} active={line?.who === who} flip={i === 1} class="h-full w-full" />
        </div>
      {/if}
    {/each}
    {#if phase === 'brief' && li === 0}
      <div class="absolute left-8 top-[130px] z-20 w-[300px]" in:fly={{ x: -20, duration: settings.calm ? 0 : 500, delay: 200 }}>
        <div class="chamfer glass glass-blur glass-noise p-4">
          <div class="hud-label !text-amber-300">{mission.type} · {mission.pace === 'frantic' ? 'Timed' : mission.pace === 'build' ? 'Build and test' : 'Investigation'}</div>
          <div class="mt-1 font-display text-[18px] leading-tight text-mist-50">{mission.title}</div>
          <div class="mt-3 space-y-1">
            {#each mission.objectives as o}<div class="flex gap-2 text-[12px] text-mist-200"><span class="font-mono text-amber-300">{o}</span><span class="truncate">{OBJECTIVES[o]}</span></div>{/each}
          </div>
          <div class="mt-3 flex gap-1">
            {#each mission.view as v}<Chip tone={v === 'A' ? 'coral' : v === 'M' ? 'amber' : 'cyan'}>{v === 'A' ? 'Attacker' : v === 'M' ? 'Manager' : 'Defender'}</Chip>{/each}
          </div>
        </div>
      </div>
    {/if}
    {#if line}
      <div class="absolute inset-x-0 bottom-8 z-20">
        {#key phase + li}
          <DialogueBox speaker={line.who} text={line.text}
            choices={phase === 'brief' && li === mission.brief.length - 1 ? startChoice : []}
            onchoose={() => nextLine()} onnext={nextLine} />
        {/key}
      </div>
    {/if}
  {:else if phase === 'stage' && stage && Comp}
    {#key attempt}
      {#if fullBleed}
        <div class="absolute inset-0 z-10"><Comp {stage} onfinish={finishStage} /></div>
      {:else}
        <div class="absolute inset-x-5 bottom-5 top-[112px] z-10 flex flex-col gap-2">
          <div class="flex items-center gap-3 px-1" in:fly={{ y: -8, duration: settings.calm ? 0 : 300 }}>
            <Icon name="target" size={16} class="text-amber-400" />
            <span class="text-[16px] text-mist-50">{stage.prompt}</span>
            {#if timeLeft > 0}
              <span class="ml-auto flex items-center gap-1.5 font-mono text-[15px] num {timeLeft <= 10 ? 'animate-pulse text-alarm-400' : 'text-amber-300'}"><Icon name="clock" size={15} />{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</span>
            {:else if stage.timer && !(stage.kind === 'sort' && stage.conveyor)}
              <span class="ml-auto"><Chip tone="coral">Overtime</Chip></span>
            {/if}
          </div>
          <AppWindow title={stage.title ?? app.name} subtitle={app.sub} icon={app.icon} accent={app.accent} class="min-h-0 flex-1">
            <Comp {stage} onfinish={finishStage} />
          </AppWindow>
        </div>
      {/if}
    {/key}
  {:else if phase === 'retry'}
    <div class="absolute inset-0 z-30 grid place-items-center bg-ink-950/70" transition:fade={{ duration: settings.calm ? 0 : 200 }}>
      <div class="chamfer glass glass-blur glass-noise w-[min(520px,90vw)] p-6 text-center" in:scale={{ start: 0.92, duration: settings.calm ? 0 : 380, easing: backOut }}>
        <div class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-coral-500/15 text-coral-400 ring-1 ring-coral-500/40"><Icon name="reset" size={26} /></div>
        <h3 class="mt-3 font-display text-[20px] text-mist-50">Not quite</h3>
        {#if stage?.hint}<p class="mt-2 flex items-start justify-center gap-2 text-[15px] leading-snug text-amber-100"><Icon name="bulb" size={16} class="mt-0.5 shrink-0 text-amber-400" />{stage.hint}</p>{/if}
        <div class="mt-5 flex justify-center gap-2">
          <button class="btn-plate" onclick={retry}><Icon name="reset" size={14} />Try again</button>
          <button class="btn-ghost" onclick={moveOn}>Move on</button>
        </div>
        <p class="mt-3 text-[12px] text-mist-400">A retry still counts, at 80%.</p>
      </div>
    </div>
  {:else if phase === 'debrief' && outcome}
    <Debrief {mission} {outcome} onreplay={replay} />
  {/if}
{/if}
