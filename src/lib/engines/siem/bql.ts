/**
 * BQL: Blue Shift Query Language.
 * A deliberately small cousin of Splunk SPL / Sentinel KQL so the habits transfer:
 *
 *   index=auth action=failure src_ip=203.0.113.*
 *     | stats count, dc(user) as users by src_ip
 *     | where count > 20
 *     | sort -count
 *     | head 5
 *
 * Search terms are ANDed. Supported operators: = != > < >= <=, * wildcards, quoted values,
 * and bare words (matched against the raw event). Commands: stats, where, sort, head, table, dedup.
 */
import type { FieldValue, LogEvent, QueryResult, TableResult } from './types'

export class BqlError extends Error {}

type Op = '=' | '!=' | '>' | '<' | '>=' | '<='
interface Term { field: string | null; op: Op; value: string }

function splitPipes(q: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQ = false
  for (const ch of q) {
    if (ch === '"') inQ = !inQ
    if (ch === '|' && !inQ) { out.push(cur.trim()); cur = '' } else cur += ch
  }
  out.push(cur.trim())
  return out
}

function tokenize(s: string): string[] {
  const re = /"[^"]*"|\S+/g
  return s.match(re) ?? []
}

const unquote = (s: string) => (s.startsWith('"') && s.endsWith('"') ? s.slice(1, -1) : s)

function parseTerm(tok: string): Term {
  const m = /^([A-Za-z_][\w.]*)(!=|>=|<=|=|>|<)(.*)$/.exec(tok)
  if (m) return { field: m[1], op: m[2] as Op, value: unquote(m[3]) }
  return { field: null, op: '=', value: unquote(tok) }
}

function wildcardRe(v: string): RegExp {
  const esc = v.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')
  return new RegExp(`^${esc}$`, 'i')
}

function getField(e: LogEvent, f: string): FieldValue | undefined {
  if (f === 'index') return e.index
  if (f === 'sourcetype') return e.sourcetype
  if (f === 'host') return e.host
  if (f === '_raw') return e.raw
  if (f === '_time') return e._time
  return e.fields[f]
}

function cmp(a: FieldValue | undefined, op: Op, b: string): boolean {
  if (a === undefined) return op === '!='
  const an = typeof a === 'number' ? a : Number(a)
  const bn = Number(b)
  const numeric = b.trim() !== '' && !Number.isNaN(bn) && !Number.isNaN(an)
  switch (op) {
    case '=': return numeric ? an === bn : wildcardRe(b).test(String(a))
    case '!=': return numeric ? an !== bn : !wildcardRe(b).test(String(a))
    case '>': return numeric && an > bn
    case '<': return numeric && an < bn
    case '>=': return numeric && an >= bn
    case '<=': return numeric && an <= bn
  }
}

export function matchTerm(e: LogEvent, t: Term): boolean {
  if (t.field === null) {
    if (t.value === '*') return true
    const needle = t.value.replace(/\*/g, '').toLowerCase()
    return e.raw.toLowerCase().includes(needle)
  }
  return cmp(getField(e, t.field), t.op, t.value)
}

interface Agg { fn: 'count' | 'dc' | 'sum' | 'max' | 'min'; field?: string; as: string }

function parseStats(args: string): { aggs: Agg[]; by: string[] } {
  const [aggPart, byPart] = args.split(/\s+by\s+/i)
  const aggs: Agg[] = []
  // Aggregations may be comma- or space-separated (SPL accepts both).
  const re = /\s*(count|dc|sum|max|min)(?:\(([\w.]+)\))?(?:\s+as\s+(\w+))?\s*,?/iy
  const text = aggPart.trim()
  let pos = 0
  while (pos < text.length) {
    re.lastIndex = pos
    const m = re.exec(text)
    if (!m || m[0].length === 0) throw new BqlError(`stats: can't read "${text.slice(pos).trim()}"`)
    pos = re.lastIndex
    const fn = m[1].toLowerCase() as Agg['fn']
    if (fn !== 'count' && !m[2]) throw new BqlError(`${fn}() needs a field`)
    aggs.push({ fn, field: m[2], as: m[3] ?? (fn === 'count' ? 'count' : `${fn}(${m[2]})`) })
  }
  if (!aggs.length) throw new BqlError('stats needs at least one function, e.g. count')
  const by = byPart ? byPart.split(/[,\s]+/).filter(Boolean) : []
  return { aggs, by }
}

function stats(events: LogEvent[], args: string): TableResult {
  const { aggs, by } = parseStats(args)
  const groups = new Map<string, { key: Record<string, FieldValue>; evs: LogEvent[] }>()
  for (const e of events) {
    const keyVals = by.map((f) => getField(e, f))
    if (keyVals.some((v) => v === undefined)) continue
    const k = JSON.stringify(keyVals)
    let g = groups.get(k)
    if (!g) {
      g = { key: Object.fromEntries(by.map((f, i) => [f, keyVals[i] as FieldValue])), evs: [] }
      groups.set(k, g)
    }
    g.evs.push(e)
  }
  if (!by.length && !groups.size) groups.set('[]', { key: {}, evs: events })
  const rows = [...groups.values()].map(({ key, evs }) => {
    const row: Record<string, FieldValue> = { ...key }
    for (const a of aggs) {
      if (a.fn === 'count') row[a.as] = evs.length
      else {
        const vals = evs.map((e) => getField(e, a.field!)).filter((v) => v !== undefined) as FieldValue[]
        if (a.fn === 'dc') row[a.as] = new Set(vals.map(String)).size
        else {
          const nums = vals.map(Number).filter((n) => !Number.isNaN(n))
          row[a.as] = a.fn === 'sum' ? nums.reduce((s, n) => s + n, 0) : nums.length ? (a.fn === 'max' ? Math.max(...nums) : Math.min(...nums)) : 0
        }
      }
    }
    return row
  })
  return { kind: 'table', columns: [...by, ...aggs.map((a) => a.as)], rows }
}

export function runQuery(query: string, source: readonly LogEvent[]): QueryResult {
  const segments = splitPipes(query)
  const search = segments.shift() ?? ''
  const terms = tokenize(search).map(parseTerm)
  let result: QueryResult = {
    kind: 'events',
    events: source.filter((e) => terms.every((t) => matchTerm(e, t))).sort((a, b) => b._time - a._time),
  }

  for (const seg of segments) {
    if (!seg) throw new BqlError('Empty command after "|"')
    // Snapshot per stage so TypeScript can narrow the union without circular inference.
    const cur = result as QueryResult
    const [cmd, ...rest] = seg.split(/\s+/)
    const args = rest.join(' ')
    switch (cmd.toLowerCase()) {
      case 'stats':
        if (cur.kind !== 'events') throw new BqlError('stats must come before other table commands')
        result = stats(cur.events, args)
        break
      case 'where': {
        const t = parseTerm(args.replace(/\s*(!=|>=|<=|=|>|<)\s*/, '$1'))
        if (!t.field) throw new BqlError('where needs a comparison, e.g. where count > 20')
        if (cur.kind === 'table') result = { ...cur, rows: cur.rows.filter((r) => cmp(r[t.field!], t.op, t.value)) }
        else result = { ...cur, events: cur.events.filter((e) => matchTerm(e, t)) }
        break
      }
      case 'sort': {
        const desc = args.trim().startsWith('-')
        const f = args.trim().replace(/^[-+]/, '')
        const get = (x: Record<string, FieldValue> | LogEvent) =>
          (cur.kind === 'table' ? (x as Record<string, FieldValue>)[f] : getField(x as LogEvent, f)) ?? ''
        const sorter = (a: Record<string, FieldValue> | LogEvent, b: Record<string, FieldValue> | LogEvent) => {
          const va = get(a), vb = get(b)
          const r = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb))
          return desc ? -r : r
        }
        if (cur.kind === 'table') result = { ...cur, rows: [...cur.rows].sort(sorter) }
        else result = { ...cur, events: [...cur.events].sort(sorter) }
        break
      }
      case 'head': {
        const n = Number(args || 10)
        if (!Number.isFinite(n) || n < 0) throw new BqlError('head takes a number')
        if (cur.kind === 'table') result = { ...cur, rows: cur.rows.slice(0, n) }
        else result = { ...cur, events: cur.events.slice(0, n) }
        break
      }
      case 'table': {
        const cols = args.split(/[,\s]+/).filter(Boolean)
        if (!cols.length) throw new BqlError('table needs field names')
        const rows = cur.kind === 'table'
          ? cur.rows.map((r) => Object.fromEntries(cols.map((c) => [c, r[c] ?? ''])))
          : cur.events.map((e) => Object.fromEntries(cols.map((c) => [c, getField(e, c) ?? ''])))
        result = { kind: 'table', columns: cols, rows }
        break
      }
      case 'dedup': {
        const f = args.trim()
        const seen = new Set<string>()
        if (cur.kind === 'events') {
          result = { ...cur, events: cur.events.filter((e) => { const v = String(getField(e, f)); if (seen.has(v)) return false; seen.add(v); return true }) }
        } else {
          result = { ...cur, rows: cur.rows.filter((r) => { const v = String(r[f]); if (seen.has(v)) return false; seen.add(v); return true }) }
        }
        break
      }
      default:
        throw new BqlError(`Unknown command "${cmd}"`)
    }
  }
  return result
}

/** Top values of a field across events (powers the field sidebar). */
export function topValues(events: readonly LogEvent[], field: string, n = 5) {
  const counts = new Map<string, number>()
  for (const e of events) {
    const v = getField(e, field)
    if (v === undefined) continue
    counts.set(String(v), (counts.get(String(v)) ?? 0) + 1)
  }
  const total = [...counts.values()].reduce((s, c) => s + c, 0) || 1
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([value, count]) => ({ value, count, pct: count / total }))
}
