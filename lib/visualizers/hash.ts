export const MAX_INPUT = 2000
export const MAX_STEP = 100_000

export type LegacyLink = { id: string; input: string | null; step: number }

export function parseLegacyHash(hash: string, known: (id: string) => boolean): LegacyLink | null {
  const h = hash.startsWith('#') ? hash.slice(1) : hash
  if (!h || h.length > MAX_INPUT * 3 + 200) return null
  const q = h.indexOf('?')
  const id = q < 0 ? h : h.slice(0, q)
  if (!/^[a-z0-9-]{2,40}$/.test(id) || !known(id)) return null
  const params = new URLSearchParams(q < 0 ? '' : h.slice(q + 1))
  let input: string | null = null
  try { input = params.get('in') } catch { input = null }
  if (input !== null && input.length > MAX_INPUT) return null
  const rawStep = params.get('step')
  const n = rawStep === null ? 0 : Number(rawStep)
  const step = Number.isInteger(n) && n >= 0 ? Math.min(n, MAX_STEP) : 0
  return { id, input, step }
}

export const clampStep = (step: number, frames: number) => Math.max(0, Math.min(step, Math.max(0, frames - 1)))

export const legacyHash = (l: LegacyLink) => `#${l.id}${l.input !== null || l.step ? `?${new URLSearchParams({ ...(l.input !== null ? { in: l.input } : {}), step: String(l.step) })}` : ''}`
