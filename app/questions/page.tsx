import type { Metadata } from 'next'
import { QuestionsBrowser } from '@/components/questions/QuestionsBrowser'
import { catalog, languageOf } from '@/lib/catalog'
import { loadRoadmaps } from '@/lib/catalog/load'

export const metadata: Metadata = { title: 'Questions' }

export default async function QuestionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const initial = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (Array.isArray(v) ? v : v === undefined ? [] : [v]).map(x => [k, x] as [string, string]))).toString()
  const roadmaps = loadRoadmaps()
  const languages = roadmaps.map(r => languageOf(r)).filter((l): l is string => Boolean(l))
  return <QuestionsBrowser initial={initial} questions={catalog.questions()} roadmaps={roadmaps.map(r => ({ id: r.id, title: r.title, kind: r.kind }))} languages={languages} />
}
