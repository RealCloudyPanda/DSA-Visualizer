import { describe, expect, it } from 'vitest'
import { PATTERNS, patternForTopic } from '@/lib/patterns'
import { patternStats } from '@/lib/patterns/stats'
import { QUESTIONS } from '@/lib/catalog/data'

describe('patterns', () => {
  it('have unique ids and both languages', () => {
    expect(new Set(PATTERNS.map(p => p.id)).size).toBe(PATTERNS.length)
    for (const p of PATTERNS) { expect(p.python.length).toBeGreaterThan(40); expect(p.typescript.length).toBeGreaterThan(40) }
  })
  it('cover every LeetCode topic in the catalog', () => {
    const topics = new Set(QUESTIONS.filter(q => q.format === 'LeetCode').map(q => q.topic))
    for (const t of topics) expect(patternForTopic(t), t).toBeDefined()
  })
  it('compute stats from catalog data', () => {
    const qs = QUESTIONS.map(q => ({ ...q, roadmaps: ['pattern-100', 'google'], samples: [], languages: [] }))
    const stats = patternStats(PATTERNS, qs, new Set(['google']))
    const hash = stats.find(s => s.id === PATTERNS[0]!.id)!
    expect(hash.questions).toBeGreaterThan(0)
    expect(hash.companies).toBe(1)
    expect(stats.reduce((t, s) => t + s.share, 0)).toBeLessThanOrEqual(100.5)
  })
})
