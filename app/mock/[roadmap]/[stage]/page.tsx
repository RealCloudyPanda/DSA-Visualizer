import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MockSession } from '@/components/mock/MockSession'
import { catalog } from '@/lib/catalog'

type Props = { params: Promise<{ roadmap: string; stage: string }> }

function resolve(roadmap: string, stage: string) {
  const r = catalog.roadmaps().find(x => x.id === decodeURIComponent(roadmap))
  const i = Number(stage)
  const s = r && Number.isInteger(i) ? r.stages[i] : undefined
  return r && s ? { r, s, i } : null
}

export function generateStaticParams() {
  return catalog.roadmaps().flatMap(r => r.stages.map((s, i) => ({ r, s, i })).filter(x => x.s.items.length === 2 && x.r.id === 'mock-assessments').map(x => ({ roadmap: x.r.id, stage: String(x.i) })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { roadmap, stage } = await params
  const hit = resolve(roadmap, stage)
  return { title: hit ? `${hit.s.title} · Mock` : 'Mock not found' }
}

export default async function MockPage({ params }: Props) {
  const { roadmap, stage } = await params
  const hit = resolve(roadmap, stage)
  if (!hit) notFound()
  const company = hit.r.kind === 'Company'
  if (company && hit.i !== 0) notFound()
  const items = company ? hit.s.items.slice(0, 2) : hit.s.items
  const questions = items.flatMap(id => { const q = catalog.question(id); return q ? [{ id: q.id, title: q.title, prompt: q.prompt, format: q.format, minutes: q.minutes, url: q.url }] : [] })
  if (questions.length === 0) notFound()
  return <MockSession roadmap={hit.r.id} roadTitle={hit.r.title} stage={hit.i} stageTitle={company ? hit.r.title + ' practice OA · unofficial' : hit.s.title} questions={questions} />
}
