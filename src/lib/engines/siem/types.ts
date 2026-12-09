export type FieldValue = string | number

export interface LogEvent {
  id: number
  _time: number // epoch ms
  index: string
  sourcetype: string
  host: string
  raw: string
  fields: Record<string, FieldValue>
}

export interface TableResult {
  kind: 'table'
  columns: string[]
  rows: Record<string, FieldValue>[]
}
export interface EventsResult {
  kind: 'events'
  events: LogEvent[]
}
export type QueryResult = TableResult | EventsResult
