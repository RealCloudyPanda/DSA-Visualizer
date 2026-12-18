import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RoadmapView } from '@/components/roadmap/RoadmapView'
import { loadLookup, loadRoadmaps } from '@/lib/catalog/load'
import { isOptionalStage } from '@/lib/catalog/lite'
import { COMPENSATION } from '@/lib/catalog/data'

type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return loadRoadmaps().map(r => ({ id: r.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const r = loadRoadmaps().find(x => x.id === decodeURIComponent(id))
  return { title: r ? r.title : 'Roadmap not found' }
}

export default async function RoadmapPage({ params }: Props) {
  const { id } = await params
  const r = loadRoadmaps().find(x => x.id === decodeURIComponent(id))
  if (!r) notFound()
  const road = { id: r.id, title: r.title, kind: r.kind, note: r.note, snapshotMatches: r.snapshotMatches, evidence: r.kind === 'Company' ? COMPENSATION.find(c => c.company.toLowerCase() === r.title.toLowerCase()) : undefined, template: r, stages: r.stages.map(s => ({ title: s.title, items: s.items, optional: isOptionalStage(s) })) }
  return <RoadmapView road={road} lookup={loadLookup()} />
}
