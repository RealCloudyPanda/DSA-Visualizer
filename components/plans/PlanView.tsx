'use client'

import Link from 'next/link'
import { RoadmapView } from '@/components/roadmap/RoadmapView'
import { plansStore } from '@/lib/store/plans'
import { useMounted } from '@/components/hooks/useMounted'
import type { QLookup } from '@/lib/catalog/lite'

export function PlanView({ id, lookup }: { id: string; lookup: QLookup }) {
  const mounted = useMounted()
  const plan = plansStore.use()[id]
  if (!mounted) return <div className="wrap section"><p className="meta">Loading roadmap…</p></div>
  if (!plan) return (
    <div className="wrap section empty">
      <h1>Roadmap not found on this device</h1>
      <p className="meta">Private roadmaps live in this browser.</p>
      <Link className="btn primary" href="/roadmaps/new">Create a roadmap</Link>
    </div>
  )
  const road = {
    id: plan.id,
    title: plan.title || 'Untitled plan',
    kind: plan.archivedAt === null ? 'Private' : 'Archived',
    description: plan.description || undefined,
    stages: plan.sections.map(s => ({ title: s.title, items: s.items.filter(q => lookup[q]), optional: !!s.optional })),
    actions: <><Link className="btn sm" href={`/roadmaps/mine/${plan.id}/edit`}>Edit</Link><Link className="btn sm ghost" href={`/roadmaps/new?copy=${plan.id}`}>Duplicate</Link></>,
  }
  return <RoadmapView road={road} lookup={lookup} />
}
