'use client'

import Link from 'next/link'
import { plansStore, activePlans } from '@/lib/store/plans'
import { progressStore } from '@/lib/store/progress'
import { sessionStore } from '@/lib/store/session'
import { RoadRow } from './RoadRow'
import type { QLookup, RoadmapLite } from '@/lib/catalog/lite'

export function MyRoadmaps({ roadmaps, lookup }: { roadmaps: RoadmapLite[]; lookup: QLookup }) {
  const all = plansStore.use()
  const plans = activePlans(all)
  const progress = progressStore.use()
  const session = sessionStore.use()
  const started = roadmaps.filter(r => r.id === session.roadmap)
  const empty = Object.keys(all).length === 0 && started.length === 0
  if (empty) return null
  return (
    <section className="wrap section" aria-labelledby="mine-title" id="mine">
      <div className="section-head">
        <h2 id="mine-title">My roadmaps</h2>
        <div className="row">
          {Object.keys(all).length > plans.length && <Link className="btn ghost sm" href="/roadmaps/archive">Archived</Link>}
        </div>
      </div>
        <div className="list">
          {plans.map(p => (
            <RoadRow key={p.id} href={`/roadmaps/mine/${p.id}`} title={p.title} tag="Private" lookup={lookup} progress={progress}
              stages={p.sections.map(s => ({ title: s.optional ? `Optional ${s.title}` : s.title, items: s.items }))} />
          ))}
          {started.map(r => <RoadRow key={r.id} href={`/roadmaps/${r.id}`} title={r.title} tag={r.kind} stages={r.stages} progress={progress} lookup={lookup} />)}
        </div>
    </section>
  )
}
