import type { Metadata } from 'next'
import { PatternsView } from '@/components/patterns/PatternsView'
import { catalog } from '@/lib/catalog'
import { PATTERNS } from '@/lib/patterns'
import { patternStats } from '@/lib/patterns/stats'

export const metadata: Metadata = { title: 'Patterns' }

export default function PatternsPage() {
  const questions = catalog.questions()
  const companies = new Set(catalog.roadmaps().filter(r => r.kind === 'Company').map(r => r.id))
  const stats = patternStats(PATTERNS, questions, companies)
  const rows = PATTERNS.map((p, i) => ({ ...p, stat: stats[i]!, examples: questions.filter(q => q.topic === p.topic && q.format === 'LeetCode').slice(0, 5).map(q => ({ id: q.id, title: q.title })) }))
  return <PatternsView rows={rows} />
}
