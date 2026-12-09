/** Central asset index. Vite fingerprints these; screens import from here only. */
import { settings } from '$lib/state/settings.svelte'

const env = import.meta.glob<string>('../assets/env/*.webp', { eager: true, import: 'default', query: '?url' })
const portraits = import.meta.glob<string>('../assets/portraits/*.webp', { eager: true, import: 'default', query: '?url' })
const sprites = import.meta.glob<string>('../assets/sprites/*.webp', { eager: true, import: 'default', query: '?url' })

const key = (p: string) => p.split('/').pop()!.replace('.webp', '')
const index = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([p, u]) => [key(p), u]))
const ENV = index(env)
const PORTRAITS = index(portraits)
const SPRITES = index(sprites)

export type EnvName = 'hub' | 'desk' | 'noc' | 'server-room' | 'campus'
/** Environment painting. Low quality gets the 1280px version. */
export const envUrl = (name: EnvName) => (settings.quality === 'low' ? ENV[`${name}-lo`] : ENV[name]) ?? ENV[name]
export const envProps = () => ENV['desk-props']

export type CastId = 'efua' | 'kwame' | 'selorm' | 'adaeze' | 'yaw' | 'ines' | 'grace' | 'nii'
export type Expression = 'neutral' | 'stern' | 'worried' | 'panic' | 'relief'
/** Portrait for a character + expression, falling back to neutral. */
export const portrait = (who: CastId, expr: Expression = 'neutral') => PORTRAITS[`${who}-${expr}`] ?? PORTRAITS[`${who}-neutral`]
export const sprite = (name: 'walker-a' | 'walker-b') => SPRITES[name]

export const CAST: Record<CastId, { name: string; role: string; color: string }> = {
  efua: { name: 'Efua Mensah', role: 'Head of Security', color: '#F2A541' },
  kwame: { name: 'Kwame Boateng', role: 'IT Infrastructure', color: '#4FD1D9' },
  selorm: { name: 'Selorm Agbeko', role: 'Security Intern', color: '#5FD39B' },
  adaeze: { name: 'Adaeze Okafor', role: 'Lead Developer', color: '#8BE6EA' },
  yaw: { name: 'Yaw Darko', role: 'Facilities', color: '#D9A441' },
  ines: { name: 'Inès Diallo', role: 'Baobab Red · Pentest', color: '#E8684A' },
  grace: { name: 'Grace Asante', role: 'CFO', color: '#FFC874' },
  nii: { name: 'Nii Armah Lamptey', role: 'CEO', color: '#C9D6E8' },
}
