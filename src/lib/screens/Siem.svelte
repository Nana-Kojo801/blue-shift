<script lang="ts">
  import { onMount } from 'svelte'
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Stage from '$lib/components/scene/Stage.svelte'
  import AppWindow from '$lib/components/ui/AppWindow.svelte'
  import Chip from '$lib/components/ui/Chip.svelte'
  import Severity, { type Sev } from '$lib/components/ui/Severity.svelte'
  import Icon from '$lib/components/icons/Icon.svelte'
  import { envUrl, envProps } from '$lib/data/assets'
  import { runQuery, topValues, sprayScenario, SPRAY_IP, BqlError, type LogEvent, type QueryResult } from '$lib/engines/siem'
  import { game } from '$lib/state/game.svelte'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx, music } from '$lib/audio/audio'
  import { pad2 } from '$lib/utils'

  /**
   * Lantern (SIEM) mid-incident: a password spray against the VPN is happening live.
   * Real query engine (BQL), real field stats, live stream, notable alerts, entity pivot.
   */
  const WINDOW_MIN = 16
  const BUCKET_S = 20
  const scenario = sprayScenario(701)
  let events = $state.raw<LogEvent[]>([])
  const START_QUERY = 'index=auth action=failure | stats count dc(user) as users by src_ip | sort -count | head 6'
  let query = $state(START_QUERY)
  let ran = $state(START_QUERY)
  let result = $state.raw<QueryResult | null>(null)
  let error = $state('')
  let now = $state(Date.now())
  let freshIds = $state.raw(new Set<number>())
  let blocked = $state(false)
  let disabled = $state(false)
  let selectedIp = $state(SPRAY_IP)

  function exec(q = ran) {
    try { result = runQuery(q, events); error = '' } catch (e) { error = e instanceof BqlError ? e.message : String(e) }
  }
  function submit() { ran = query; sfx('click'); exec(); sfx('type') }

  onMount(() => {
    music('investigate')
    events = scenario.history(now, WINDOW_MIN).sort((a, b) => b._time - a._time)
    exec()
    let tick = 0
    const iv = setInterval(() => {
      now = Date.now()
      const nu = scenario.next(now).sort((a, b) => b._time - a._time)
      if (nu.length) {
        const cutoff = now - WINDOW_MIN * 60_000
        events = [...nu, ...events].filter((e) => e._time > cutoff)
        freshIds = new Set(nu.map((e) => e.id))
        if (nu.some((e) => e.fields.src_ip === SPRAY_IP)) sfx('type', 0.7)
      }
      if (++tick % 2 === 0) exec()
    }, 800)
    return () => clearInterval(iv)
  })

  // ---------- derived views ----------
  const fails = $derived(events.filter((e) => e.fields.action !== 'success'))
  const buckets = $derived.by(() => {
    const n = (WINDOW_MIN * 60) / BUCKET_S
    const out = Array.from({ length: n }, () => ({ ok: 0, bad: 0 }))
    const start = now - WINDOW_MIN * 60_000
    for (const e of events) {
      const i = Math.floor((e._time - start) / (BUCKET_S * 1000))
      if (i >= 0 && i < n) e.fields.action === 'success' ? out[i].ok++ : out[i].bad++
    }
    return out
  })
  const peak = $derived(Math.max(6, ...buckets.map((b) => b.ok + b.bad)))
  const rate = $derived((events.filter((e) => e._time > now - 60_000).length / 60).toFixed(1))
  const sprayEvents = $derived(events.filter((e) => e.fields.src_ip === selectedIp))
  const sprayUsers = $derived(new Set(sprayEvents.map((e) => e.fields.user)).size)
  const breached = $derived(sprayEvents.some((e) => e.fields.action === 'success'))
  const lockouts = $derived(events.filter((e) => e.fields.EventCode === 4740).length)
  const FIELDS = ['src_ip', 'user', 'geo', 'sourcetype'] as const

  type Notable = { id: string; sev: Sev; title: string; meta: string; status: 'New' | 'Investigating' | 'Contained' }
  const notables = $derived<Notable[]>([
    { id: 'n1', sev: 'critical', title: 'Password spray from single source', meta: `${SPRAY_IP} · ${sprayUsers} accounts`, status: blocked ? 'Contained' : 'Investigating' },
    ...(breached ? [{ id: 'n2', sev: 'high' as Sev, title: 'Login success after spray', meta: 's.agbeko · geo NL', status: (disabled ? 'Contained' : 'New') as Notable['status'] }] : []),
    { id: 'n3', sev: 'medium', title: 'Lockouts above baseline', meta: `${lockouts} × EventCode 4740`, status: blocked ? 'Contained' : 'New' },
  ])
  $effect(() => { game.alerts = notables.filter((n) => n.status !== 'Contained').length })

  // Event times follow the in-game shift clock, not the player's wall clock.
  const mid = new Date(); mid.setHours(0, 0, 0, 0)
  const offset = mid.getTime() + game.clock * 60_000 - Date.now()
  const fmt = (t: number) => { const d = new Date(t + offset); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}` }

  // Query syntax highlighting (overlay under a transparent input).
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

  // Raw log line with key=value highlighting.
  function rawToks(raw: string): Tok[] {
    const out: Tok[] = []
    const re = /([A-Za-z_]+)=("[^"]*"|\S+)|(\S+)|(\s+)/g
    let m: RegExpExecArray | null
    while ((m = re.exec(raw))) {
      if (m[1]) {
        const v = m[2]
        const hot = v === SPRAY_IP || v === 'failure' || v === 'lockout' || (v === 'NL')
        out.push({ t: m[1], c: 'text-cyan-400/80' }, { t: '=', c: 'text-mist-400/60' }, { t: v, c: hot ? 'text-coral-400' : v === 'success' ? 'text-jade-400' : 'text-mist-100' })
      } else out.push({ t: m[0], c: m[3] ? 'text-mist-300/70' : '' })
    }
    return out
  }

  function block() {
    if (blocked) return
    blocked = true
    scenario.block(SPRAY_IP)
    sfx('deny'); sfx('success')
    game.threat = Math.max(1, game.threat - 1); game.trust += 4; game.xp += 150
    game.say({ from: 'efua', text: 'Good, the spray is cut off. One login got through, so deal with s.agbeko next.' })
  }
  function disable() {
    if (disabled) return
    disabled = true; sfx('toggle'); sfx('success')
    game.trust += 3; game.xp += 120
    game.say({ from: 'selorm', text: 'That was my account? I reused my old password… I\'m sorry.' })
  }
</script>

<Stage src={envUrl('desk')} imgClass="brightness-[.55] saturate-[.9]" depth={8}>
  {#snippet overlay()}
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(6,10,20,.75))]"></div>
  {/snippet}
</Stage>

<div class="absolute inset-x-5 bottom-[64px] top-[76px] z-10 flex">
  <AppWindow title="Lantern" subtitle="SIEM · sikarail-prod" icon="lantern" accent="amber" class="flex-1">
    {#snippet status()}
      <span class="flex items-center gap-2 font-mono text-[11px] text-mist-300">
        <span class="relative flex h-2 w-2"><span class="absolute inset-0 animate-pulse-ring rounded-full bg-jade-400"></span><span class="relative h-2 w-2 rounded-full bg-jade-400"></span></span>
        LIVE <span class="text-mist-100 num">{rate}</span> ev/s · <span class="num text-mist-100">{events.length}</span> events
      </span>
    {/snippet}

    <div class="grid h-full grid-cols-[220px_1fr_300px] gap-px bg-ink-950/60">
      <!-- ============ Fields sidebar ============ -->
      <aside class="no-scrollbar overflow-y-auto bg-ink-900/70 p-3">
        <div class="hud-label mb-2 flex items-center gap-1.5"><Icon name="filter" size={12} />Interesting fields</div>
        {#each FIELDS as f}
          {@const tops = topValues(fails, f, 4)}
          <div class="mb-3">
            <div class="mb-1 flex items-baseline justify-between"><span class="font-mono text-[12px] text-cyan-300">{f}</span><span class="font-mono text-[10px] text-mist-400">{tops.length}+</span></div>
            {#each tops as tv}
              {@const pct = tv.count / Math.max(1, fails.length)}
              <button class="group relative mb-0.5 flex w-full items-center justify-between overflow-hidden rounded-[3px] px-1.5 py-[3px] text-left transition hover:bg-white/5"
                onclick={() => { query = `index=auth ${f}="${tv.value}"`; submit() }}>
                <span class="absolute inset-y-0 left-0 origin-left rounded-[3px] transition-transform duration-700 ease-out-expo {tv.value === SPRAY_IP || tv.value === 'NL' ? 'bg-coral-500/25' : 'bg-cyan-400/10'}" style="width:100%;transform:scaleX({pct})"></span>
                <span class="relative truncate font-mono text-[11px] {tv.value === SPRAY_IP || tv.value === 'NL' ? 'text-coral-400' : 'text-mist-200'}">{tv.value}</span>
                <span class="relative font-mono text-[10px] text-mist-400 num">{tv.count}</span>
              </button>
            {/each}
          </div>
        {/each}
        <div class="mt-4 rounded-sm bg-amber-400/5 p-2.5 ring-1 ring-amber-400/15">
          <div class="hud-label mb-1 flex items-center gap-1 !text-amber-300"><Icon name="bulb" size={12} />Pattern</div>
          <p class="text-[12px] leading-snug text-mist-200">One source. Many users. One try each.</p>
        </div>
      </aside>

      <!-- ============ Search + results ============ -->
      <section class="flex min-w-0 flex-col bg-ink-900/55">
        <form class="flex items-center gap-2 border-b border-white/5 p-3" onsubmit={(e) => { e.preventDefault(); submit() }}>
          <div class="relative flex h-10 flex-1 items-center rounded-sm bg-ink-950/80 ring-1 ring-white/10 focus-within:ring-amber-400/50">
            <span class="pl-3 pr-2 text-amber-400"><Icon name="search" size={15} /></span>
            <div class="relative h-full flex-1 overflow-hidden">
              <div class="pointer-events-none absolute inset-0 flex items-center whitespace-pre font-mono text-[13px]" aria-hidden="true">{#each toks as tk}<span class={tk.c}>{tk.t}</span>{/each}</div>
              <input bind:value={query} spellcheck="false" class="absolute inset-0 w-full bg-transparent font-mono text-[13px] text-transparent caret-amber-400 outline-none selection:bg-amber-400/30" aria-label="BQL query" />
            </div>
          </div>
          <button type="button" class="flex h-10 items-center gap-2 rounded-sm bg-ink-800 px-3 text-[12px] text-mist-200 ring-1 ring-white/10 transition hover:text-mist-50">
            <Icon name="clock" size={14} class="text-mist-400" /> Last {WINDOW_MIN} min <Icon name="chevronDown" size={12} />
          </button>
          <button class="btn-plate h-10" type="submit"><Icon name="play" size={13} />Run</button>
        </form>
        {#if error}<div class="mx-3 mt-2 rounded-sm bg-alarm-500/10 px-3 py-1.5 font-mono text-[12px] text-alarm-400 ring-1 ring-alarm-500/30">{error}</div>{/if}

        <!-- histogram -->
        <div class="px-3 pt-3">
          <div class="mb-1.5 flex items-center gap-3">
            <span class="hud-label">Auth events · {BUCKET_S}s buckets</span>
            <span class="flex items-center gap-1 text-[11px] text-mist-300"><span class="h-2 w-2 rounded-[2px] bg-coral-500"></span>failure</span>
            <span class="flex items-center gap-1 text-[11px] text-mist-300"><span class="h-2 w-2 rounded-[2px] bg-teal-500"></span>success</span>
            {#if !blocked}<span class="ml-auto"><Chip tone="alarm" pulse>Spike +{Math.round((buckets.slice(-12).reduce((a, b) => a + b.bad, 0) / Math.max(1, buckets.slice(0, 12).reduce((a, b) => a + b.bad, 0))) * 100)}%</Chip></span>
            {:else}<span class="ml-auto"><Chip tone="jade">Source blocked</Chip></span>{/if}
          </div>
          <div class="relative flex h-[84px] items-end gap-[2px] rounded-sm bg-ink-950/50 px-1.5 pt-2 ring-1 ring-white/5">
            {#each [0.25, 0.5, 0.75] as g}<div class="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/5" style="bottom:{g * 100}%"></div>{/each}
            {#each buckets as b, i}
              <div class="relative flex h-full flex-1 flex-col justify-end">
                <div class="w-full origin-bottom rounded-t-[1px] bg-gradient-to-t from-coral-600 to-coral-400 transition-transform duration-500 ease-out-expo" style="height:100%;transform:scaleY({(b.bad + b.ok) / peak});{i === buckets.length - 1 ? 'box-shadow:0 0 10px #E8684A' : ''}"></div>
                <div class="absolute bottom-0 w-full origin-bottom bg-teal-500 transition-transform duration-500" style="height:100%;transform:scaleY({b.ok / peak})"></div>
              </div>
            {/each}
          </div>
        </div>

        <!-- results: stats table -->
        {#if result?.kind === 'table'}
          <div class="px-3 pt-3">
            <div class="hud-label mb-1.5">Statistics · <span class="font-mono normal-case tracking-normal text-mist-300">{ran}</span></div>
            <table class="w-full border-separate border-spacing-0 overflow-hidden rounded-sm text-left ring-1 ring-white/5">
              <thead><tr class="bg-ink-800/80">{#each result.columns as c}<th class="px-3 py-1.5 font-cond text-[11px] font-semibold uppercase tracking-hud text-mist-400">{c}</th>{/each}<th class="w-1/3"></th></tr></thead>
              <tbody>
                {#each result.rows as row, i (row[result.columns[0]] ?? i)}
                  {@const hot = row.src_ip === SPRAY_IP}
                  <tr class="transition-colors {hot ? 'bg-coral-500/10' : i % 2 ? 'bg-ink-900/40' : ''} hover:bg-white/5 cursor-pointer" onclick={() => { if (row.src_ip) { selectedIp = String(row.src_ip); sfx('click') } }}>
                    {#each result.columns as c}<td class="px-3 py-1.5 font-mono text-[12px] num {hot && c === 'src_ip' ? 'text-coral-400 text-glow-coral' : 'text-mist-100'}">{row[c]}</td>{/each}
                    <td class="px-3"><div class="h-1.5 origin-left rounded-full transition-transform duration-700 {hot ? 'bg-coral-500 shadow-[0_0_8px_#E8684A]' : 'bg-cyan-400/50'}" style="transform:scaleX({Number(row.count ?? 0) / Math.max(1, Number(result.rows[0]?.count ?? 1))})"></div></td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}

        <!-- live event stream -->
        <div class="flex min-h-0 flex-1 flex-col px-3 pb-3 pt-3">
          <div class="hud-label mb-1.5 flex items-center gap-2">Live events <span class="h-px flex-1 bg-white/5"></span><span class="font-mono normal-case tracking-normal">index=auth</span></div>
          <div class="no-scrollbar min-h-0 flex-1 overflow-hidden rounded-sm bg-ink-950/60 ring-1 ring-white/5">
            {#each (result?.kind === 'events' ? result.events : events).slice(0, 40) as e (e.id)}
              <div class="row flex gap-3 border-b border-white/[.03] px-3 py-[5px] font-mono text-[11.5px] leading-tight {freshIds.has(e.id) ? 'fresh' : ''} {e.fields.src_ip === SPRAY_IP && e.fields.action === 'success' ? 'bg-alarm-500/15' : ''}">
                <span class="shrink-0 text-mist-400 num">{fmt(e._time)}</span>
                <span class="shrink-0 w-[88px] truncate {e.sourcetype === 'sslvpn' ? 'text-amber-300/80' : 'text-cyan-300/70'}">{e.sourcetype}</span>
                <span class="truncate">{#each rawToks(e.raw.replace(/^\S+ \d+ [\d:]+ |^\S+Z /, '')) as tk}<span class={tk.c}>{tk.t}</span>{/each}</span>
              </div>
            {/each}
          </div>
        </div>
      </section>

      <!-- ============ Notables + entity ============ -->
      <aside class="no-scrollbar flex flex-col gap-3 overflow-y-auto bg-ink-900/70 p-3">
        <div>
          <div class="hud-label mb-2 flex items-center justify-between">Notable events <span class="font-mono text-mist-300">{notables.length}</span></div>
          <div class="space-y-1.5">
            {#each notables as n (n.id)}
              <div class="chamfer-sm relative flex gap-2.5 bg-ink-800/80 p-2.5 ring-1 ring-white/5 transition {n.status === 'Contained' ? 'opacity-60' : ''}" in:fly={{ x: 20, duration: settings.calm ? 0 : 400, easing: cubicOut }}>
                {#if n.status !== 'Contained' && n.sev === 'critical'}<span class="absolute inset-y-0 left-0 w-[3px] animate-pulse bg-alarm-500"></span>{/if}
                <div class="pt-0.5"><Severity sev={n.sev} size={16} /></div>
                <div class="min-w-0 flex-1">
                  <div class="text-[12.5px] font-semibold leading-tight text-mist-50">{n.title}</div>
                  <div class="mt-0.5 font-mono text-[10.5px] text-mist-400">{n.meta}</div>
                </div>
                <Chip tone={n.status === 'Contained' ? 'jade' : n.status === 'New' ? 'coral' : 'amber'} class="self-start !h-5 !text-[10px]">{n.status}</Chip>
              </div>
            {/each}
          </div>
        </div>

        <!-- entity card -->
        <div class="chamfer relative overflow-hidden bg-gradient-to-b from-ink-800 to-ink-850 p-3 ring-1 ring-coral-500/25">
          <div class="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-coral-500/15 blur-2xl"></div>
          <div class="hud-label mb-2 flex items-center gap-1.5"><Icon name="globe" size={12} />Entity</div>
          <div class="flex items-center gap-3">
            <div class="relative h-16 w-16 shrink-0">
              <svg viewBox="0 0 64 64" class="h-full w-full -rotate-90">
                <circle cx="32" cy="32" r="27" fill="none" stroke="#18263F" stroke-width="6" />
                <circle cx="32" cy="32" r="27" fill="none" stroke={blocked ? '#5FD39B' : '#E8684A'} stroke-width="6" stroke-linecap="round" stroke-dasharray="169.6" stroke-dashoffset={169.6 * (1 - (blocked ? 0.35 : 0.92))} class="transition-[stroke-dashoffset] duration-1000 ease-out-expo" style="filter:drop-shadow(0 0 4px {blocked ? '#5FD39B' : '#E8684A'})" />
              </svg>
              <div class="absolute inset-0 grid place-items-center text-center leading-none"><div><div class="font-mono text-lg font-semibold text-mist-50 num">{blocked ? 35 : 92}</div><div class="hud-label !text-[8px]">risk</div></div></div>
            </div>
            <div class="min-w-0">
              <div class="font-mono text-[15px] font-semibold {blocked ? 'text-mist-300 line-through decoration-jade-400/70' : 'text-coral-400 text-glow-coral'}">{selectedIp}</div>
              <div class="mt-1 flex flex-wrap gap-1"><Chip tone="coral" class="!h-5 !text-[10px]">Geo NL</Chip><Chip class="!h-5 !text-[10px]">Hosting ASN</Chip></div>
            </div>
          </div>
          <dl class="mt-3 grid grid-cols-3 gap-1.5 text-center">
            {#each [{ k: 'Attempts', v: sprayEvents.length }, { k: 'Accounts', v: sprayUsers }, { k: 'Success', v: sprayEvents.filter((e) => e.fields.action === 'success').length }] as s}
              <div class="rounded-sm bg-ink-950/60 py-1.5 ring-1 ring-white/5"><dd class="font-mono text-base font-semibold num {s.k === 'Success' && s.v ? 'text-alarm-400' : 'text-mist-50'}">{s.v}</dd><dt class="hud-label !text-[9px]">{s.k}</dt></div>
            {/each}
          </dl>
          <div class="mt-3 grid gap-1.5">
            <button class="btn-plate w-full {blocked ? 'pointer-events-none opacity-50 grayscale' : ''}" onclick={block}><Icon name="block" size={14} />{blocked ? 'Blocked at Gatekeeper' : 'Block source at Gatekeeper'}</button>
            <button class="chamfer-sm flex h-9 w-full items-center justify-center gap-2 bg-ink-700/80 font-cond text-xs font-semibold uppercase tracking-hud text-mist-100 ring-1 ring-white/10 transition hover:bg-ink-600 hover:text-amber-300 {disabled ? 'pointer-events-none opacity-50' : ''} {!breached ? 'hidden' : ''}" onclick={disable}>
              <Icon name="lock" size={14} />{disabled ? 's.agbeko disabled' : 'Disable s.agbeko + reset'}
            </button>
          </div>
        </div>

        <div class="mt-auto rounded-sm bg-ink-950/50 p-2.5 ring-1 ring-white/5">
          <div class="hud-label mb-1 flex items-center gap-1.5"><Icon name="shield" size={12} />Objective 2.4 · 4.9</div>
          <p class="text-[11.5px] leading-snug text-mist-300">Password spraying: indicators in auth logs.</p>
        </div>
      </aside>
    </div>
  </AppWindow>
</div>

<!-- desk foreground: the physical world in front of the screen (desk edge sits ~60px above the bottom) -->
<img src={envProps()} alt="" class="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 q-hide-low"
  style="width:120vw;bottom:calc(40px - 16.2vw);filter:brightness(.78) drop-shadow(0 -12px 30px rgba(0,0,0,.65))" />

<style>
  .row { animation: none; }
  .fresh { animation: fresh 1.4s cubic-bezier(.16, 1, .3, 1); }
  @keyframes fresh { from { background: rgba(242, 165, 65, 0.22); transform: translateX(-6px); } to { background: transparent; transform: none; } }
</style>
