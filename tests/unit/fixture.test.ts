import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

type State = { pending?: number; value?: unknown }
type Event = { type: 'start'; id: number } | { type: 'finish'; id: number; value: unknown }

const load = async () => {
  const src = readFileSync('kit/fixtures/review.mjs', 'utf8')
  const mod = await import(`data:text/javascript;base64,${Buffer.from(src).toString('base64')}`)
  return mod.reduce as (s: State, e: Event) => State
}

const fixed = (s: State, e: Event): State => {
  if (e.type === 'start') return { ...s, pending: e.id }
  if (e.type === 'finish') return s.pending !== undefined && e.id === s.pending ? { value: e.value } : s
  return s
}

describe('review fixture stays inert and intentionally flawed', () => {
  it('ships as text that the app never imports', () => {
    expect(readFileSync('kit/fixtures/review.mjs', 'utf8')).toMatch(/Deliberately flawed/)
  })
  it('the flawed reducer accepts a mismatched finish', async () => {
    const reduce = await load()
    const s = reduce({}, { type: 'start', id: 0 })
    expect(reduce(s, { type: 'finish', id: 7, value: 'stale' })).toEqual({ value: 'stale' })
  })
  it('a correct reducer handles pending ID 0, mismatched and matching finishes', () => {
    const s = fixed({}, { type: 'start', id: 0 })
    expect(s.pending).toBe(0)
    expect(fixed(s, { type: 'finish', id: 7, value: 'stale' })).toBe(s)
    expect(fixed(s, { type: 'finish', id: 0, value: 'ok' })).toEqual({ value: 'ok' })
  })
})
