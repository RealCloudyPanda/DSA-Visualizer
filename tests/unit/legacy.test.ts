import { beforeEach, describe, expect, it } from 'vitest'
import { installWindow, MemoryStorage } from './memory-storage'
import { parseLegacyHash, clampStep, legacyHash } from '@/lib/visualizers/hash'
import { VISUALIZERS } from '@/lib/visualizers/manifest'
import { importLegacyFile, migrateSameOrigin } from '@/lib/store/legacy'
import { read, write } from '@/lib/store/storage'

const known = (id: string) => VISUALIZERS.some(v => v.id === id)
let ls: MemoryStorage

beforeEach(() => { ls = installWindow() })

describe('legacy hash', () => {
  it('parses an old link with encoded input and step', () => {
    const h = `#02-binary-search?in=${encodeURIComponent('1, 3, 5 | 3')}&step=2`
    expect(parseLegacyHash(h, known)).toEqual({ id: '02-binary-search', input: '1, 3, 5 | 3', step: 2 })
    expect(legacyHash({ id: '02-binary-search', input: '1, 3, 5 | 3', step: 2 })).toBe('#02-binary-search?in=1%2C+3%2C+5+%7C+3&step=2')
  })
  it('recovers from malformed, unknown and oversized hashes', () => {
    expect(parseLegacyHash('#nope', known)).toBeNull()
    expect(parseLegacyHash('#<script>', known)).toBeNull()
    expect(parseLegacyHash(`#02-binary-search?in=${'9'.repeat(3000)}`, known)).toBeNull()
    expect(parseLegacyHash('#02-binary-search?step=-4', known)!.step).toBe(0)
    expect(parseLegacyHash('#02-binary-search?step=1e99', known)!.step).toBe(100_000)
    expect(clampStep(500, 10)).toBe(9)
    expect(clampStep(3, 0)).toBe(0)
  })
})

describe('legacy migration', () => {
  it('imports once, preserves originals and never marks questions solved', () => {
    ls.setItem('learned', JSON.stringify(['02-binary-search', 'bogus']))
    ls.setItem('favs', JSON.stringify(['a4-topo-sort']))
    ls.setItem('inputs', JSON.stringify({ '02-binary-search': ['1, 2 | 2'], bogus: ['x'] }))
    const first = migrateSameOrigin(known)
    expect(first.status).toBe('migrated')
    expect(ls.getItem('learned')).toBe(JSON.stringify(['02-binary-search', 'bogus']))
    const data = read<{ learned: string[]; inputs: Record<string, string[]> }>('legacy', { learned: [], inputs: {} })
    expect(data.learned).toEqual(['02-binary-search'])
    expect(Object.keys(data.inputs)).toEqual(['02-binary-search'])
    expect(read('progress', null)).toBeNull()
    expect(migrateSameOrigin(known).status).toBe('already')
  })
  it('does not mark migration done when the legacy data is corrupt', () => {
    ls.setItem('favs', '{not json')
    expect(migrateSameOrigin(known).status).toBe('corrupt')
    expect(read('migrated', null)).toBeNull()
  })
  it('accepts a cross-origin export file and rejects others', () => {
    expect(importLegacyFile(JSON.stringify({ kind: 'dsa-visualizer-export', version: 1, learned: ['c1-climbing-stairs'], favs: [] }), known).ok).toBe(true)
    expect(importLegacyFile('{"learned":[]}', known).ok).toBe(false)
    expect(importLegacyFile('nope', known).ok).toBe(false)
  })
  it('quarantines corrupt namespaced values', () => {
    ls.setItem('ns:v1:plans', '"not a record"')
    expect(read('plans', {}, (v): v is Record<string, unknown> => typeof v === 'object' && v !== null)).toEqual({})
    expect(ls.getItem('ns:v1:plans')).toBeNull()
    expect(write('x', 1)).toBe(true)
  })
})
