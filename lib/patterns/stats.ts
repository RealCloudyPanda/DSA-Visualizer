import type { QuestionMeta } from '@/lib/catalog/types'
import type { Pattern } from './types'

export type PatternStat = { id: string; questions: number; minutes: number; roadmaps: number; companies: number; share: number }

export function patternStats(patterns: Pattern[], questions: QuestionMeta[], companyIds: Set<string>): PatternStat[] {
  const coding = questions.filter(q => q.format === 'LeetCode').length || 1
  return patterns.map(p => {
    const qs = questions.filter(q => q.topic === p.topic)
    const roads = new Set(qs.flatMap(q => q.roadmaps))
    const companies = [...roads].filter(r => companyIds.has(r)).length
    const minutes = qs.length ? Math.round(qs.reduce((t, q) => t + q.minutes, 0) / qs.length) : 0
    return { id: p.id, questions: qs.length, minutes, roadmaps: roads.size, companies, share: Math.round((qs.filter(q => q.format === 'LeetCode').length / coding) * 1000) / 10 }
  })
}
