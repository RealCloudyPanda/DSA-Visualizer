import { describe, expect, it } from 'vitest'
import { catalog } from '@/lib/catalog'
import { PATTERNS, patternForTopic } from '@/lib/patterns'
import { VISUALIZER_FOR } from '@/lib/catalog/visualizers'
import { readdirSync } from 'node:fs'

describe('catalog', () => {
  it('seeds 208 questions and 37 roadmaps with unique IDs', () => {
    const qs = catalog.questions()
    expect(qs).toHaveLength(208)
    expect(new Set(qs.map(q => q.id)).size).toBe(208)
    expect(catalog.roadmaps()).toHaveLength(37)
  })

  it('keeps checks out of list payloads', () => {
    for (const q of catalog.questions()) expect('check' in q).toBe(false)
  })

  it('has no duplicate question within a plan and every reference resolves', () => {
    for (const r of catalog.roadmaps()) {
      const ids = r.stages.flatMap(s => s.items)
      expect(new Set(ids).size).toBe(ids.length)
      for (const id of ids) expect(catalog.has(id)).toBe(true)
    }
  })

  it('separates snapshot matches from plan membership', () => {
    const q = catalog.questionMeta('longest-consecutive-sequence')!
    expect(q.samples).toContain('google')
    expect(q.roadmaps).toContain('google')
    const limit = catalog.questionMeta('limit')!
    expect(limit.roadmaps).toContain('google')
    expect(limit.samples).not.toContain('google')
  })

  it('derives languages from language roadmaps', () => {
    expect(catalog.questionMeta('py1')!.languages).toEqual(['Python'])
    expect(catalog.questionMeta('two-sum')!.languages).toEqual([])
  })

  it('maps only to visualizers that exist', () => {
    const files = new Set(readdirSync('legacy/src/algos').map(f => f.replace(/\.ts$/, '')))
    for (const [q, v] of Object.entries(VISUALIZER_FOR)) {
      expect(catalog.has(q)).toBe(true)
      expect(files.has(v)).toBe(true)
    }
  })

  it('has a pattern template for every DSA topic', () => {
    const topics = new Set(catalog.questions().filter(q => q.format === 'LeetCode').map(q => q.topic))
    for (const t of topics) expect(patternForTopic(t), t).toBeDefined()
    expect(new Set(PATTERNS.map(p => p.id)).size).toBe(PATTERNS.length)
  })
})
