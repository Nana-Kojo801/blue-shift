<script lang="ts">
  import { onMount } from 'svelte'
  import { fade, fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Stage from '$lib/components/scene/Stage.svelte'
  import Portrait from '$lib/components/scene/Portrait.svelte'
  import DialogueBox, { type Choice } from '$lib/components/scene/DialogueBox.svelte'
  import Icon from '$lib/components/icons/Icon.svelte'
  import Dust from '$lib/components/chrome/Dust.svelte'
  import { envUrl, portrait, type CastId, type Expression } from '$lib/data/assets'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx, music, duckMusic } from '$lib/audio/audio'
  import type { CustomStage, StageResult } from '../types'
  import { seeded } from '$lib/utils'

  /**
   * Incident scene: ransomware is encrypting the finance file server. Two coworkers, one
   * decision. Lines stay at 1–2 sentences; the room, the counter and faces carry the rest.
   */
  let { stage, onfinish }: { stage: CustomStage; onfinish: (r: StageResult) => void } = $props()
  void stage
  let waited = 0
  type Beat = { who: CastId; expr: Expression; text: string; choices?: Choice[]; next?: number; effect?: () => void }
  const CHOICES: Choice[] = [
    { id: 'isolate', label: 'Isolate the segment', icon: 'block', hint: 'Contain · keep evidence', tone: 'cyan' },
    { id: 'power', label: 'Pull the power', icon: 'bolt', hint: 'Stops it · loses RAM', tone: 'amber' },
    { id: 'call', label: 'Call the CEO first', icon: 'phone', hint: 'Escalate · costs time', tone: 'coral' },
  ]
  const BEATS: Beat[] = [
    { who: 'kwame', expr: 'panic', text: 'The finance shares are encrypting! It\'s spreading from FS-02.', next: 1 },
    { who: 'efua', expr: 'stern', text: 'Your call, analyst. What do we do first?', choices: CHOICES },
    // 2: isolate
    { who: 'kwame', expr: 'relief', text: 'Switch ports are down. The counter stopped.', next: 3, effect: () => contain(true) },
    { who: 'efua', expr: 'neutral', text: 'Good. Contain first, then capture memory before anyone reboots.', next: -1 },
    // 4: power
    { who: 'efua', expr: 'worried', text: 'It stopped, but the RAM is gone. The key might have been in there.', next: 5, effect: () => contain(false) },
    { who: 'kwame', expr: 'neutral', text: 'So we restore from backup and hope they\'re clean.', next: -1 },
    // 6: call
    { who: 'kwame', expr: 'panic', text: 'Another four thousand files while we waited!', next: 1, effect: () => { files += 4000; waited++ } },
  ]
  let beat = $state(0)
  const cur = $derived(BEATS[beat])
  let contained = $state(false)
  let evidence = $state(true)
  let files = $state(14382)
  let elapsed = $state(252) // seconds since detection
  let finished = $state(false)

  const PHASES = ['Preparation', 'Detection', 'Analysis', 'Containment', 'Eradication', 'Recovery', 'Lessons']
  const phase = $derived(contained ? 4 : 3)

  const HOSTS = $derived([
    { n: 'FS-02', role: 'Finance share', s: contained ? 'isolated' : 'encrypting' },
    { n: 'FS-01', role: 'HR share', s: contained ? 'safe' : 'at risk' },
    { n: 'WS-ACC-14', role: 'Patient zero', s: contained ? 'isolated' : 'infected' },
    { n: 'BKP-01', role: 'Backups', s: 'offline copy' },
  ])
  const tone = (s: string) => (s === 'encrypting' || s === 'infected' ? 'text-alarm-400' : s === 'at risk' ? 'text-amber-300' : s === 'isolated' ? 'text-cyan-300' : 'text-jade-300')

  function contain(keepEvidence: boolean) {
    contained = true; evidence = keepEvidence
    sfx(keepEvidence ? 'success' : 'buzz')
    music('investigate')
  }
  function choose(id: string) {
    beat = id === 'isolate' ? 2 : id === 'power' ? 4 : 6
    BEATS[beat].effect?.()
  }
  function next() {
    if (cur.next === -1) {
      finished = true
      sfx('open')
      const score = Math.max(0, (evidence ? 1 : 0.5) - waited * 0.25)
      setTimeout(() => onfinish({ score, evidence: [{ concept: 'containment', ok: true }, { concept: 'order-of-volatility', ok: evidence }, { concept: 'ir-process', ok: waited === 0 }], notes: [] }), settings.calm ? 200 : 1600)
      return
    }
    if (cur.next !== undefined) { beat = cur.next; BEATS[beat].effect?.() }
  }

  // Rack LEDs on the near racks: an "encryption chase" running down the units.
  const r = seeded(31)
  const LEDS = Array.from({ length: 60 }, (_, i) => {
    const left = i < 30
    return { x: left ? 2 + r() * 13 : 61.5 + r() * 7, y: left ? 14 + r() * 68 : 29 + r() * 42, d: (r() * 1.2).toFixed(2) }
  })

  onMount(() => {
    sfx('alarm'); duckMusic(false)
    const iv = setInterval(() => {
      elapsed++
      if (!contained) files += 25 + Math.floor(Math.random() * 30)
    }, 1000)
    const fast = setInterval(() => { if (!contained) files += Math.floor(Math.random() * 6) }, 120)
    return () => { clearInterval(iv); clearInterval(fast) }
  })
  const clock = $derived(`T+${String(Math.floor(elapsed / 3600)).padStart(2, '0')}:${String(Math.floor(elapsed / 60) % 60).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`)
  const speaking = $derived(cur.who)
  const kwameExpr = $derived<Expression>(BEATS.slice(0, beat + 1).reverse().find((b) => b.who === 'kwame')?.expr ?? 'panic')
  const efuaExpr = $derived<Expression>(BEATS.slice(0, beat + 1).reverse().find((b) => b.who === 'efua')?.expr ?? 'stern')
</script>

<Stage src={envUrl('server-room')} depth={18}>
  {#snippet children(pos)}
    <!-- rotating beacon beam from the ceiling light -->
    <div class="beacon pointer-events-none absolute calm-hide q-hide-low {contained ? 'opacity-0' : ''}" style="left:50%;top:11%"></div>
    <div class="pointer-events-none absolute rounded-full transition-opacity duration-700" style="left:50%;top:11%;width:16%;height:22%;transform:translate(-50%,-50%);background:radial-gradient(circle, {contained ? 'rgba(242,165,65,.4)' : 'rgba(255,59,78,.75)'}, transparent 65%);mix-blend-mode:screen;animation:{contained ? 'none' : 'strobe 1.1s ease-in-out infinite'}"></div>

    <!-- encryption chase on rack LEDs -->
    {#each LEDS as l}
      <span class="chase pointer-events-none absolute h-[3px] w-[10px] rounded-full q-hide-low {contained ? 'calm-led' : ''}" style="left:{l.x}%;top:{l.y}%;animation-delay:{l.d}s"></span>
    {/each}

    <!-- wall monitor: live encryption counter, skewed onto the painted screen -->
    <div class="pointer-events-none absolute overflow-hidden" style="left:85.6%;top:20%;width:14.4%;height:32%;clip-path:polygon(0 22%,100% 0,100% 96%,0 100%)">
      <div class="absolute inset-0 transition-colors duration-700 {contained ? 'bg-ink-950/90' : 'bg-[#2a0508]/90'}"></div>
      <div class="absolute inset-0 flex flex-col justify-center pl-[10%]" style="transform:skewY(-11deg) translateY(4%)">
        <div class="font-cond text-[clamp(8px,0.8vw,13px)] font-semibold uppercase tracking-hud {contained ? 'text-cyan-300' : 'text-alarm-400'}">{contained ? 'Spread halted' : 'Files encrypted'}</div>
        <div class="font-mono text-[clamp(16px,2.1vw,36px)] font-bold leading-none num {contained ? 'text-mist-200' : 'text-alarm-400 text-glow-coral'}">{files.toLocaleString()}</div>
        <div class="mt-1 font-mono text-[clamp(7px,0.65vw,11px)] text-mist-300">\\fs-02\finance$</div>
        <div class="mt-2 h-[3px] w-[80%] overflow-hidden rounded-full bg-black/50"><div class="h-full bg-alarm-500 {contained ? '' : 'scan'}" style="width:40%"></div></div>
      </div>
    </div>

    <!-- haze drifting through the aisle -->
    <div class="haze pointer-events-none absolute inset-x-[20%] bottom-[10%] top-[30%] q-hide-low" style="transform:translate3d({pos.x * 10}px,0,0)"></div>
    <Dust count={60} color={contained ? '255,214,150' : '255,140,140'} class="absolute inset-0 h-full w-full" />
  {/snippet}
  {#snippet overlay()}
    <div class="pointer-events-none absolute inset-0 transition-[background] duration-1000" style="background:radial-gradient(ellipse 70% 60% at 50% 40%, transparent 40%, {contained ? 'rgba(6,10,20,.75)' : 'rgba(60,0,8,.7)'} 100%)"></div>
    {#if !contained}<div class="redpulse pointer-events-none absolute inset-0 calm-hide"></div>{/if}
    <!-- containment visibly cools the room: the alarm grade gives way to teal -->
    <div class="pointer-events-none absolute inset-0 bg-teal-500 mix-blend-color transition-opacity duration-[1500ms] {contained ? 'opacity-50' : 'opacity-0'}"></div>
  {/snippet}
</Stage>

<!-- characters -->
<div class="pointer-events-none absolute inset-0 z-10">
  <Portrait src={portrait('kwame', kwameExpr) ?? ''} name="Kwame Boateng" active={speaking === 'kwame'} class="absolute bottom-0 left-[3%] h-[74vh] w-[50vh]" />
  <Portrait src={portrait('efua', efuaExpr) ?? ''} name="Efua Mensah" active={speaking === 'efua'} class="absolute bottom-0 left-[57%] h-[76vh] w-[51vh]" />
</div>

<!-- incident HUD: IR lifecycle + clock -->
<div class="pointer-events-none absolute left-1/2 top-[78px] z-20 -translate-x-1/2">
  <div class="chamfer glass glass-blur flex items-center gap-1 px-2 py-1.5">
    <span class="mr-2 flex items-center gap-2 pl-1.5">
      <Icon name="crit" size={15} class={contained ? 'text-amber-400' : 'animate-pulse text-alarm-500'} />
      <span class="font-mono text-[13px] text-mist-50 num">{clock}</span>
    </span>
    {#each PHASES as p, i}
      <span class="chamfer-sm px-2 py-1 font-cond text-[10.5px] font-semibold uppercase tracking-hud transition-colors duration-500
        {i < phase ? 'text-jade-300/80' : i === phase ? (contained ? 'bg-amber-400 text-ink-950' : 'bg-alarm-500 text-white shadow-[0_0_14px_#FF3B4E]') : 'text-mist-400/60'}">
        {#if i < phase}<Icon name="check" size={10} class="mr-0.5 inline" />{/if}{p}
      </span>
    {/each}
  </div>
</div>

<!-- blast radius -->
<aside class="chamfer glass glass-blur glass-noise absolute left-5 top-[130px] z-20 w-[250px] p-3" in:fly={{ x: -20, duration: settings.calm ? 0 : 500, delay: 300, easing: cubicOut }}>
  <div class="hud-label mb-2 flex items-center gap-1.5"><Icon name="target" size={12} />Blast radius</div>
  {#each HOSTS as h (h.n)}
    <div class="flex items-center gap-2.5 border-b border-white/[.04] py-1.5 last:border-0">
      <span class="h-2 w-2 rounded-full {tone(h.s).replace('text-', 'bg-')} {h.s === 'encrypting' ? 'animate-pulse shadow-[0_0_8px_#FF3B4E]' : ''}"></span>
      <div class="min-w-0 flex-1"><div class="font-mono text-[12px] text-mist-50">{h.n}</div><div class="text-[10.5px] text-mist-400">{h.role}</div></div>
      <span class="font-cond text-[10.5px] font-semibold uppercase tracking-hud {tone(h.s)}">{h.s}</span>
    </div>
  {/each}
  {#if contained}
    <div class="mt-2 flex items-center gap-2 rounded-sm px-2 py-1.5 text-[11.5px] ring-1 {evidence ? 'bg-jade-400/10 text-jade-300 ring-jade-400/30' : 'bg-amber-400/10 text-amber-300 ring-amber-400/30'}" in:fade>
      <Icon name={evidence ? 'check' : 'warn'} size={13} />{evidence ? 'Memory evidence preserved' : 'Volatile evidence lost'}
    </div>
  {/if}
</aside>

<!-- dialogue -->
<div class="absolute inset-x-0 bottom-7 z-30">
  {#if !finished}
    {#key beat}
      <div in:fly={{ y: 16, duration: settings.calm ? 0 : 350, easing: cubicOut }}>
        <DialogueBox speaker={cur.who} text={cur.text} choices={cur.choices} onchoose={choose} onnext={next} />
      </div>
    {/key}
  {:else}
    <div class="mx-auto flex w-fit items-center gap-3" in:fly={{ y: 16, duration: 400 }}>
      <div class="chamfer glass glass-blur flex items-center gap-3 px-4 py-3">
        <Icon name={evidence ? 'shield' : 'warn'} size={20} class={evidence ? 'text-jade-400' : 'text-amber-400'} />
        <div><div class="font-display text-[14px] text-mist-50">{evidence ? 'Contained cleanly' : 'Contained, evidence lost'}</div><div class="hud-label !text-[10px]">Incident response</div></div>
      </div>
    </div>
  {/if}
</div>

<style>
  .beacon {
    width: 160vmax; height: 160vmax;
    transform: translate(-50%, -50%);
    background: conic-gradient(from 0deg, transparent 0deg, rgba(255, 59, 78, 0.3) 18deg, transparent 40deg, transparent 180deg, rgba(255, 59, 78, 0.3) 198deg, transparent 220deg);
    mix-blend-mode: screen;
    animation: spin 2.4s linear infinite;
    transition: opacity 0.8s;
    -webkit-mask-image: radial-gradient(circle, #000 0%, transparent 45%);
    mask-image: radial-gradient(circle, #000 0%, transparent 45%);
  }
  @keyframes spin { to { transform: translate(-50%, -50%) rotate(360deg); } }
  @keyframes strobe { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
  .chase { background: #ff3b4e; box-shadow: 0 0 6px #ff3b4e; animation: chase 1.2s steps(2) infinite; }
  .chase.calm-led { background: #4fd1d9; box-shadow: 0 0 6px #4fd1d9; animation: chase 3s steps(2) infinite; opacity: 0.6; }
  @keyframes chase { 0%, 100% { opacity: 1; } 50% { opacity: 0.1; } }
  .scan { animation: scan 1.2s ease-in-out infinite; }
  @keyframes scan { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
  .haze { background: radial-gradient(ellipse 50% 40% at 30% 60%, rgba(255, 120, 120, 0.1), transparent 70%), radial-gradient(ellipse 40% 30% at 70% 50%, rgba(140, 220, 230, 0.08), transparent 70%); animation: haze 14s ease-in-out infinite alternate; }
  @keyframes haze { from { opacity: 0.6; } to { opacity: 1; } }
  .redpulse { box-shadow: inset 0 0 160px 20px rgba(255, 30, 50, 0.45); animation: redpulse 1.1s ease-in-out infinite; }
  @keyframes redpulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
</style>
