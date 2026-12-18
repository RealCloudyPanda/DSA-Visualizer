import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { QuestionView } from '@/components/question/QuestionView'
import { catalog } from '@/lib/catalog'
import { nextInList, nextInRoadmap } from '@/lib/catalog/next'
import { videoFor } from '@/lib/catalog/video'
import { patternForTopic } from '@/lib/patterns'
import { VISUALIZERS } from '@/lib/visualizers/manifest'

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const q = catalog.question(decodeURIComponent(id))
  return { title: q ? q.title : 'Question not found' }
}

export default async function QuestionPage({ params, searchParams }: Props) {
  const { id: raw } = await params
  const sp = await searchParams
  const id = decodeURIComponent(raw)
  const meta = catalog.questionMeta(id)
  if (!meta) notFound()
  const fromId = one(sp.from)?.slice(0, 80)
  const road = fromId ? catalog.roadmap(fromId) : undefined
  const backQs = one(sp.back)?.slice(0, 600)
  const nextId = road ? nextInRoadmap(road, id) : nextInList(catalog.questions().map(q => q.id), id)
  const nextQ = nextId ? catalog.question(nextId) : undefined
  const vis = meta.visualizer ? VISUALIZERS.find(v => v.id === meta.visualizer) : undefined
  return (
    <QuestionView
      q={meta}
      pattern={patternForTopic(meta.topic)}
      video={videoFor(meta)}
      next={nextQ ? { id: nextQ.id, title: nextQ.title } : undefined}
      from={road?.id}
      back={road ? { href: `/roadmaps/${road.id}`, label: road.title } : { href: backQs ? `/questions?${backQs}` : '/questions', label: 'Questions' }}
      visualizer={vis ? { id: vis.id, name: vis.name } : undefined}
    />
  )
}
