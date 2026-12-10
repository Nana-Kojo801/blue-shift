/**
 * Mission data model. Every mission is content: a short briefing, one or more stages
 * (each a reusable interaction engine), and a debrief. Every scored element is tagged with
 * a concept id, which maps to SY0-701 objectives (see data/concepts.ts).
 */
import type { CastId, EnvName, Expression } from '$lib/data/assets'
import type { IconName } from '$lib/components/icons/Icon.svelte'
import type { Rule, Packet } from '$lib/engines/firewall'
import type { Item as CampusItem, Kind as CampusKind } from '$lib/engines/campus'

export type View = 'D' | 'A' | 'M'
export type Pace = 'calm' | 'frantic' | 'build'
export type Tone = 'cyan' | 'amber' | 'coral' | 'jade' | 'alarm' | 'mist'
export type AppId = 'lantern' | 'gatekeeper' | 'sonar' | 'keyring' | 'post' | 'sentry' | 'forge' | 'loom' | 'ledger' | 'relay' | 'kasa' | 'scene'

export interface Line { who: CastId; expr?: Expression; text: string }

interface StageBase {
  /** One short line shown above the stage. Never a paragraph. */
  prompt: string
  /** Which in-game app frames the stage. */
  app?: AppId
  title?: string
  /** One-line nudge offered after a failed attempt. */
  hint?: string
  /** Seconds; frantic stages show a visible clock. Relaxed timers stretch it 50%. */
  timer?: number
}

// ---------- sort: drag items into bins (static grid, or a timed conveyor) ----------
export interface SortStage extends StageBase {
  kind: 'sort'
  bins: { id: string; label: string; icon?: IconName; tone?: Tone; sub?: string }[]
  items: { id: string; text: string; icon?: IconName; bin: string; concept: string; why?: string }[]
  conveyor?: boolean
}

// ---------- order: arrange steps in sequence ----------
export interface OrderStage extends StageBase {
  kind: 'order'
  /** Listed in the correct order; shuffled on screen. */
  steps: { id: string; text: string; icon?: IconName; sub?: string }[]
  concept: string
  why?: string
}

// ---------- spot: find the clues in a painted scene or a document ----------
export interface SpotTarget { id: string; label: string; concept: string; why: string; x?: number; y?: number; bad: boolean }
export interface SpotStage extends StageBase {
  kind: 'spot'
  mode: 'scene' | 'doc'
  bg?: EnvName
  /** doc mode: lines; segments wrapped as [[text|targetId]] are clickable. */
  doc?: { title?: string; meta?: string; lines: string[] }
  targets: SpotTarget[]
}

// ---------- choice: decisions with consequences (scene with portraits) ----------
export interface ChoiceOption {
  label: string
  icon: IconName
  hint?: string
  /** 1 = best, 0.5 = acceptable, 0 = wrong */
  score: number
  concept: string
  reply: Line[]
  /** Short consequence chip shown after choosing. */
  effect?: string
}
export interface ChoiceStage extends StageBase {
  kind: 'choice'
  bg?: EnvName
  cast?: CastId[]
  decisions: { lead: Line[]; options: ChoiceOption[]; retry?: boolean }[]
}

// ---------- toggles: harden a system, then watch probes hit it ----------
export interface ToggleStage extends StageBase {
  kind: 'toggles'
  target: { name: string; icon: IconName }
  toggles: { id: string; label: string; icon: IconName; on: boolean; should: boolean; concept: string; probe: string; why: string }[]
}

// ---------- slots: build something from tiles (DNS records, CVSS, reports, playbooks) ----------
export interface SlotStage extends StageBase {
  kind: 'slots'
  /** Optional template; {slotId} placeholders are rendered inline (e.g. a DNS TXT record). */
  template?: string
  slots: { id: string; label: string; accept: string[]; concept: string; why?: string }[]
  tiles: { id: string; text: string; icon?: IconName }[]
  mono?: boolean
}

// ---------- graph: hosts and links; contain a spread, or move as an attacker ----------
export interface GraphNode { id: string; label: string; icon: IconName; x: number; y: number; tag?: string; critical?: boolean }
export interface GraphStage extends StageBase {
  kind: 'graph'
  mode: 'contain' | 'route'
  nodes: GraphNode[]
  edges: [string, string][]
  /** contain: where infection starts; route: attacker start. */
  start: string
  /** route: the goal node; contain: nodes that must stay clean. */
  goal?: string
  /** route: techniques offered to enter each node; noise 0..1 fills the detection meter. */
  moves?: Record<string, { label: string; noise: number; concept: string }[]>
  concept: string
  /** contain: ms between spread ticks. */
  speed?: number
}

// ---------- calc: sliders with live maths, then a question ----------
export interface CalcStage extends StageBase {
  kind: 'calc'
  formula: 'ale' | 'rpo' | 'entropy' | 'cvss'
  sliders: { id: string; label: string; min: number; max: number; step: number; value: number; unit?: string; fmt?: 'cedi' | 'pct' | 'num' }[]
  question: { text: string; options: string[]; answer: number; concept: string; why: string }
}

// ---------- mail: inbox triage with header view ----------
export interface MailMsg {
  id: string
  from: string
  addr: string
  replyTo?: string
  subject: string
  body: string[]
  link?: { text: string; href: string }
  attach?: string
  auth: { spf: 'pass' | 'fail' | 'none'; dkim: 'pass' | 'fail' | 'none'; dmarc: 'pass' | 'fail' | 'none' }
  verdict: 'phish' | 'safe' | 'spam'
  concept: string
  clue: string
  late?: boolean
}
export interface MailStage extends StageBase { kind: 'mail'; messages: MailMsg[] }

// ---------- tool engines ----------
export interface SiemStage extends StageBase {
  kind: 'siem'
  scenario: 'spray' | 'stuffing' | 'cleared' | 'hunt' | 'insider' | 'purple' | 'flood'
  questions: { text: string; options: string[]; answer: number; concept: string; why: string }[]
  action?: { label: string; concept: string }
}
export interface FirewallStage extends StageBase {
  kind: 'firewall'
  rules: Rule[]
  /** Extra rules the player may add from a palette. */
  palette?: Rule[]
  flows: { p: Packet; want: 'allow' | 'deny'; label: string; evil?: boolean; w: number }[]
  concept: string
}
export interface CampusStage extends StageBase {
  kind: 'campus'
  budget: number
  preset?: CampusItem[]
  allow?: CampusKind[]
  win: 'detect' | 'detect-or-stop'
  concept: string
}

// ---------- quiz: quick scenario MCQ inside a mission ----------
export interface QuizStage extends StageBase {
  kind: 'quiz'
  questions: { text: string; options: string[]; answer: number; concept: string; why: string }[]
}

// ---------- bespoke set pieces ----------
export interface CustomStage extends StageBase { kind: 'custom'; component: 'ransomware'; concept: string }

export type Stage = SortStage | OrderStage | SpotStage | ChoiceStage | ToggleStage | SlotStage | GraphStage | CalcStage | MailStage | SiemStage | FirewallStage | CampusStage | QuizStage | CustomStage

export interface DebriefCard {
  /** Concept id: term + expansion come from the concept registry. */
  concept: string
  line: string
  lens: string
  confused?: string
  icon?: IconName
}

export interface Mission {
  id: string
  shift: number
  title: string
  type: string
  pace: Pace
  view: View[]
  objectives: string[]
  /** Hub hotspot where the mission is offered. */
  place: 'desk' | 'server' | 'meeting' | 'campus' | 'noc' | 'lobby' | 'canteen' | 'office' | 'branch' | 'cafe' | 'lab'
  bg: EnvName
  brief: Line[]
  stages: Stage[]
  win?: Line[]
  lose?: Line[]
  debrief: DebriefCard[]
  /** Boss pressure meter that drains while you work (money, files, foothold). */
  meter?: { label: string; unit: 'cedi' | 'files' | 'pct'; start: number; perSec: number; icon: IconName }
  boss?: boolean
}

export interface Evidence { concept: string; ok: boolean }
export interface StageResult { score: number; evidence: Evidence[]; notes: string[] }
export type Grade = 'S' | 'A' | 'B' | 'C' | 'F'
