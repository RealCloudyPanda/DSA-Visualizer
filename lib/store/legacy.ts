import { read, write } from './storage'

export const LEGACY_KEYS = ['prefs', 'inputs', 'learned', 'favs'] as const
export type LegacyData = { learned: string[]; favs: string[]; inputs: Record<string, string[]>; prefs: Record<string, unknown> | null; importedAt: number; source: 'same-origin' | 'file' }

const strings = (v: unknown, ok: (s: string) => boolean) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ok(x)))] : [])

export function sanitizeLegacy(raw: Record<string, unknown>, known: (id: string) => boolean, source: LegacyData['source'], now = Date.now()): LegacyData {
  const inputs: Record<string, string[]> = {}
  if (raw.inputs && typeof raw.inputs === 'object' && !Array.isArray(raw.inputs)) {
    for (const [k, v] of Object.entries(raw.inputs as Record<string, unknown>)) if (known(k)) inputs[k] = strings(v, s => s.length <= 2000).slice(0, 8)
  }
  const prefs = raw.prefs && typeof raw.prefs === 'object' && !Array.isArray(raw.prefs) ? (raw.prefs as Record<string, unknown>) : null
  return { learned: strings(raw.learned, known), favs: strings(raw.favs, known), inputs, prefs, importedAt: now, source }
}

export function migrateSameOrigin(known: (id: string) => boolean, ls: Storage | undefined = typeof window === 'undefined' ? undefined : window.localStorage) {
  if (!ls) return { status: 'unavailable' as const }
  if (read<number | null>('migrated', null)) return { status: 'already' as const }
  const raw: Record<string, unknown> = {}
  let found = false
  for (const k of LEGACY_KEYS) {
    const s = ls.getItem(k)
    if (s === null) continue
    try { raw[k] = JSON.parse(s); found = true } catch { return { status: 'corrupt' as const, key: k } }
  }
  const data = sanitizeLegacy(raw, known, 'same-origin')
  if (!write('legacy', data)) return { status: 'failed' as const }
  write('migrated', Date.now())
  return { status: found ? ('migrated' as const) : ('none' as const), data }
}

export function importLegacyFile(text: string, known: (id: string) => boolean) {
  if (text.length > 1024 * 1024) return { ok: false as const, message: 'File is larger than 1 MiB' }
  let raw: unknown
  try { raw = JSON.parse(text) } catch { return { ok: false as const, message: 'Not valid JSON' } }
  if (!raw || typeof raw !== 'object' || (raw as { kind?: unknown }).kind !== 'dsa-visualizer-export') return { ok: false as const, message: 'Not a DSA Visualizer export' }
  const data = sanitizeLegacy(raw as Record<string, unknown>, known, 'file')
  write('legacy', data)
  return { ok: true as const, data }
}
