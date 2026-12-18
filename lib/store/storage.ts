export const NS = 'ns:v1:'

export type StorageHealth = 'ok' | 'unavailable' | 'full'
let health: StorageHealth = 'ok'
export const storageHealth = () => health

function backend(): Storage | undefined {
  try {
    if (typeof window === 'undefined') return undefined
    const s = window.localStorage
    const k = `${NS}__probe`
    s.setItem(k, '1'); s.removeItem(k)
    return s
  } catch { health = 'unavailable'; return undefined }
}

export function read<T>(key: string, fallback: T, valid: (v: unknown) => v is T = (v): v is T => v !== undefined): T {
  const s = backend()
  if (!s) return fallback
  try {
    const raw = s.getItem(NS + key)
    if (raw === null) return fallback
    const v: unknown = JSON.parse(raw)
    if (valid(v)) return v
    s.setItem(`${NS}corrupt:${key}:${Date.now()}`, raw)
    s.removeItem(NS + key)
    return fallback
  } catch { return fallback }
}

export function write(key: string, value: unknown): boolean {
  const s = backend()
  if (!s) return false
  try { s.setItem(NS + key, JSON.stringify(value)); health = 'ok'; return true }
  catch { health = 'full'; return false }
}

export function remove(key: string) { try { backend()?.removeItem(NS + key) } catch { health = 'unavailable' } }

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
