<script lang="ts">
  import { onMount } from 'svelte'
  import { fly, slide } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import Icon from '$lib/components/icons/Icon.svelte'
  import Chip from '$lib/components/ui/Chip.svelte'
  import StageFoot from '../StageFoot.svelte'
  import { tally } from '../grade'
  import type { MailStage, MailMsg, StageResult } from '../types'
  import { settings } from '$lib/state/settings.svelte'
  import { sfx } from '$lib/audio/audio'

  /**
   * Post: the mail gateway's quarantine queue. Open each message, inspect the headers (SPF,
   * DKIM, DMARC, Reply-To), hover the link, then Release, Spam or Report phish.
   * "late" messages drop into the queue while you work.
   */
  let { stage, onfinish }: { stage: MailStage; onfinish: (r: StageResult) => void } = $props()
  type V = MailMsg['verdict']
  let arrived = $state<MailMsg[]>(stage.messages.filter((m) => !m.late))
  let open = $state<string>(arrived[0]?.id ?? '')
  let verdict = $state<Record<string, V>>({})
  let headers = $state(false)
  let hoverLink = $state(false)
  let checked = $state(false)
  let result = $state<StageResult | null>(null)
  const msg = $derived(arrived.find((m) => m.id === open))

  onMount(() => {
    const late = stage.messages.filter((m) => m.late)
    const ts = late.map((m, i) => setTimeout(() => { arrived = [...arrived, m]; sfx('notify') }, 9000 + i * 7000))
    return () => ts.forEach(clearTimeout)
  })

  function judge(v: V) {
    if (!msg || checked) return
    verdict[msg.id] = v
    sfx(v === 'safe' ? 'allow' : 'deny')
    const nextUn = arrived.find((m) => !verdict[m.id])
    if (nextUn) { open = nextUn.id; headers = false }
  }
  function check() {
    result = tally(stage.messages.map((m) => ({ concept: m.concept, ok: verdict[m.id] === m.verdict })))
    checked = true
    sfx(result.score >= 0.85 ? 'success' : 'notify')
  }
  const authTone = (s: string) => (s === 'pass' ? 'jade' : s === 'fail' ? 'alarm' : 'mist') as 'jade' | 'alarm' | 'mist'
  const vLabel: Record<V, string> = { phish: 'Phish', spam: 'Spam', safe: 'Released' }
  const allIn = $derived(arrived.length === stage.messages.length && arrived.every((m) => verdict[m.id]))
</script>

<div class="flex h-full flex-col">
  <div class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] grid-cols-[300px_1fr] gap-px bg-ink-950/50">
    <!-- queue -->
    <aside class="no-scrollbar overflow-y-auto bg-ink-900/70">
      <div class="hud-label flex items-center justify-between px-4 py-3">Quarantine <span class="font-mono text-mist-200">{arrived.filter((m) => !verdict[m.id]).length} pending</span></div>
      {#each arrived as m (m.id)}
        <button class="relative flex w-full flex-col gap-0.5 border-b border-white/[.04] px-4 py-3 text-left transition hover:bg-white/[.03] {open === m.id ? 'bg-amber-400/[.07]' : ''}"
          in:fly={{ x: -20, duration: settings.calm ? 0 : 380, easing: cubicOut }} onclick={() => { open = m.id; headers = false; sfx('click') }}>
          {#if open === m.id}<span class="absolute inset-y-0 left-0 w-[3px] bg-amber-400"></span>{/if}
          <span class="flex items-center gap-2"><span class="truncate text-[13px] font-semibold {verdict[m.id] ? 'text-mist-300' : 'text-mist-50'}">{m.from}</span>
            {#if verdict[m.id]}<span class="ml-auto"><Chip tone={checked ? (verdict[m.id] === m.verdict ? 'jade' : 'coral') : verdict[m.id] === 'safe' ? 'cyan' : 'amber'} class="!h-[18px] !text-[9px]">{vLabel[verdict[m.id]]}</Chip></span>{/if}
          </span>
          <span class="truncate text-[12.5px] text-mist-200">{m.subject}</span>
        </button>
      {/each}
    </aside>

    <!-- reader -->
    <section class="no-scrollbar flex min-w-0 flex-col overflow-y-auto bg-ink-900/40">
      {#if msg}
        {#key msg.id}
          <div class="flex flex-col p-6" in:fly={{ y: 10, duration: settings.calm ? 0 : 280, easing: cubicOut }}>
            <h3 class="font-display text-[18px] text-mist-50">{msg.subject}</h3>
            <div class="mt-3 flex items-center gap-3">
              <span class="grid h-9 w-9 place-items-center rounded-full bg-ink-700 font-display text-sm text-mist-100">{msg.from[0]}</span>
              <div class="min-w-0 leading-tight"><div class="text-[14px] text-mist-50">{msg.from}</div><div class="font-mono text-[12px] text-mist-300">&lt;{msg.addr}&gt;</div></div>
              <button class="btn-ghost ml-auto !h-8" onclick={() => { headers = !headers; sfx('click') }}><Icon name="search" size={13} />{headers ? 'Hide' : 'Inspect'} headers</button>
            </div>
            {#if headers}
              <div class="mt-3 grid gap-1.5 rounded-sm bg-ink-950/70 p-3 font-mono text-[12px] ring-1 ring-white/5" transition:slide={{ duration: settings.calm ? 0 : 220 }}>
                <div class="flex flex-wrap items-center gap-2"><span class="text-mist-400">Authentication-Results:</span>
                  <Chip tone={authTone(msg.auth.spf)}>SPF {msg.auth.spf}</Chip><Chip tone={authTone(msg.auth.dkim)}>DKIM {msg.auth.dkim}</Chip><Chip tone={authTone(msg.auth.dmarc)}>DMARC {msg.auth.dmarc}</Chip></div>
                <div><span class="text-mist-400">From:</span> <span class="text-mist-100">{msg.addr}</span></div>
                <div><span class="text-mist-400">Reply-To:</span> <span class={msg.replyTo && msg.replyTo !== msg.addr ? 'text-coral-400' : 'text-mist-100'}>{msg.replyTo ?? msg.addr}</span></div>
              </div>
            {/if}
            <div class="mt-5 space-y-3 text-[15px] leading-relaxed text-mist-100">
              {#each msg.body as p}<p>{p}</p>{/each}
              {#if msg.link}
                <p class="relative">
                  <button class="text-cyan-300 underline decoration-cyan-400/50 underline-offset-4" onmouseenter={() => (hoverLink = true)} onmouseleave={() => (hoverLink = false)} onclick={() => sfx('deny')}>{msg.link.text}</button>
                  {#if hoverLink}<span class="absolute left-0 top-full z-10 mt-1 rounded-sm bg-ink-950 px-2 py-1 font-mono text-[12px] text-amber-200 ring-1 ring-amber-400/30">{msg.link.href}</span>{/if}
                </p>
              {/if}
              {#if msg.attach}<div class="inline-flex items-center gap-2 rounded-sm bg-ink-800 px-3 py-2 font-mono text-[12.5px] text-mist-100 ring-1 ring-white/10"><Icon name="ledger" size={15} class="text-amber-300" />{msg.attach}</div>{/if}
            </div>
            {#if checked}
              <div class="mt-6 flex items-start gap-2 rounded-sm p-3 text-[13.5px] ring-1 {verdict[msg.id] === msg.verdict ? 'bg-jade-500/10 ring-jade-400/30 text-jade-100' : 'bg-coral-500/10 ring-coral-500/30 text-coral-200'}">
                <Icon name="bulb" size={15} class="mt-0.5" /><span><b>{vLabel[msg.verdict]}.</b> {msg.clue}</span>
              </div>
            {:else}
              <div class="mt-8 flex gap-2">
                <button class="btn-ghost" onclick={() => judge('safe')}><Icon name="check" size={14} />Release</button>
                <button class="btn-ghost" onclick={() => judge('spam')}><Icon name="minus" size={14} />Spam</button>
                <button class="btn-plate" onclick={() => judge('phish')}><Icon name="warn" size={14} />Report phish</button>
              </div>
            {/if}
          </div>
        {/key}
      {/if}
    </section>
  </div>
  <StageFoot ready={allIn} {checked} score={result?.score ?? 0} oncheck={check} oncontinue={() => result && onfinish(result)} label="Close queue">
    {#snippet status()}<span class="hud-label">{Object.keys(verdict).length} / {stage.messages.length} judged{arrived.length < stage.messages.length ? ' · more arriving' : ''}</span>{/snippet}
  </StageFoot>
</div>
