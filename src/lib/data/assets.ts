/** Central asset index. Vite fingerprints these; screens import from here only. */
import { settings } from '$lib/state/settings.svelte'
import { support } from '$lib/state/support.svelte'

const env = import.meta.glob<string>('../assets/env/*.webp', { eager: true, import: 'default', query: '?url' })
const portraits = import.meta.glob<string>('../assets/portraits/*.webp', { eager: true, import: 'default', query: '?url' })
const sprites = import.meta.glob<string>('../assets/sprites/*.webp', { eager: true, import: 'default', query: '?url' })
// JPEG (paintings, 1280 px) and palette PNG (cut-outs) copies for browsers without WebP.
const fallback = import.meta.glob<string>('../assets/fallback/*.{jpg,png}', { eager: true, import: 'default', query: '?url' })

const key = (p: string) => p.split('/').pop()!.replace(/\.(webp|jpg|png)$/, '')
const index = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([p, u]) => [key(p), u]))
const ENV = index(env)
const PORTRAITS = index(portraits)
const SPRITES = index(sprites)
const FALLBACK = index(fallback)
/** Swap to the JPEG/PNG copy when WebP is not supported. */
const fb = <T extends string | undefined>(k: string, url: T): T => (support.webp ? url : (FALLBACK[k.replace(/-lo$/, '')] ?? url) as T)

export type EnvName = 'hub' | 'desk' | 'noc' | 'server-room' | 'campus' | 'meeting' | 'canteen' | 'lobby' | 'office' | 'cafe' | 'branch' | 'lab' | 'board' | 'title'
/** Paintings that stand in for one another while a newer one is missing. */
const ENV_FALLBACK: Partial<Record<EnvName, EnvName>> = { meeting: 'hub', canteen: 'hub', lobby: 'hub', office: 'hub', cafe: 'hub', branch: 'campus', lab: 'server-room', board: 'desk', title: 'hub' }
const envKey = (name: EnvName): string => (ENV[name] ? name : ENV_FALLBACK[name] ?? 'hub')
/** Environment painting. Low quality gets the 1280px version. */
export const envUrl = (name: EnvName) => { const k = envKey(name); return fb(k, (settings.quality === 'low' ? ENV[`${k}-lo`] : ENV[k]) ?? ENV[k]) }
export const envProps = () => fb('desk-props', ENV['desk-props'])

export type CastId = 'efua' | 'kwame' | 'selorm' | 'adaeze' | 'yaw' | 'ines' | 'grace' | 'nii' | 'fiifi' | 'auditor' | 'courier' | 'harmattan'
export type Expression = 'neutral' | 'stern' | 'worried' | 'panic' | 'relief' | 'happy' | 'smug' | 'amused'
/** Portrait for a character + expression, falling back to neutral. */
export const portrait = (who: CastId, expr: Expression = 'neutral'): string | undefined => {
  const k = PORTRAITS[`${who}-${expr}`] ? `${who}-${expr}` : `${who}-neutral`
  return fb(k, PORTRAITS[k])
}
export const sprite = (name: 'walker-a' | 'walker-b') => fb(name, SPRITES[name])

export const CAST: Record<CastId, { name: string; role: string; color: string }> = {
  efua: { name: 'Efua Mensah', role: 'Head of Security', color: '#F2A541' },
  kwame: { name: 'Kwame Boateng', role: 'IT Infrastructure', color: '#4FD1D9' },
  selorm: { name: 'Selorm Agbeko', role: 'Security Intern', color: '#5FD39B' },
  adaeze: { name: 'Adaeze Okafor', role: 'Lead Developer', color: '#8BE6EA' },
  yaw: { name: 'Yaw Darko', role: 'Facilities', color: '#D9A441' },
  ines: { name: 'Inès Diallo', role: 'Baobab Red · Pentest', color: '#E8684A' },
  grace: { name: 'Grace Asante', role: 'CFO', color: '#FFC874' },
  nii: { name: 'Nii Armah Lamptey', role: 'CEO', color: '#C9D6E8' },
  fiifi: { name: 'Fiifi Quaye', role: 'Contractor · Northgate MSP', color: '#B7C3D6' },
  auditor: { name: 'Abena Kyei', role: 'External Auditor', color: '#A9D18E' },
  courier: { name: 'Courier', role: 'Front desk visitor', color: '#9AA8BF' },
  harmattan: { name: 'HARMATTAN', role: 'Unknown sender', color: '#FF3B4E' },
}
