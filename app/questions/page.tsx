import type { Metadata } from 'next'
import { Suspense } from 'react'
import { QuestionsBrowser } from '@/components/questions/QuestionsBrowser'
import { catalog, languageOf } from '@/lib/catalog'
import { loadRoadmaps } from '@/lib/catalog/load'

export const metadata: Metadata = { title: 'Questions' }

export default function QuestionsPage() {
  const roadmaps = loadRoadmaps()
  const languages = roadmaps.map(r => languageOf(r)).filter((l): l is string => Boolean(l))
  return (
    <Suspense fallback={<div className="wrap qpage"><h1>Questions</h1></div>}>
      <QuestionsBrowser questions={catalog.questions()} roadmaps={roadmaps.map(r => ({ id: r.id, title: r.title, kind: r.kind }))} languages={languages} />
    </Suspense>
  )
}
