'use client'

import Link from 'next/link'
import { plansStore, activePlans } from '@/lib/store/plans'
import { progressStore } from '@/lib/store/progress'
import { sessionStore } from '@/lib/store/session'
import { RoadRow } from './RoadRow'
import type { QLookup, RoadmapLite } from '@/lib/catalog/lite'

export function MyRoadmaps({ roadmaps, lookup }: { roadmaps: RoadmapLite[]; lookup: QLookup }) {
  const plans = activePlans(plansStore.use())
  const progress = progressStore.use()
  const session = sessionStore.use()
  const started = roadmaps.filter(r => r.id === session.roadmap || r.stages.some(s => s.items.some(id => progress[id] && progress[id].status !== 'todo')))
    .sort((a, b) => (a.id === session.roadmap ? -1 : b.id === session.roadmap ? 1 : 0))
    .slice(0, 6)
  const empty = plans.length === 0 && started.length === 0
  return (
    <section className="wrap section" aria-labelledby="mine-title" id="mine">
      <div className="section-head">
        <h2 id="mine-title">My roadmaps</h2>
        <div className="row">
          {plans.length > 0 && <Link className="btn ghost sm" href="/roadmaps/archive">Archived</Link>}
          <Link className="btn violet" href="/roadmaps/new">New roadmap</Link>
        </div>
      </div>
      {empty ? (
        <div className="empty">
          <p>Nothing started yet. Pick a roadmap below or build your own from any mix of questions.</p>
        </div>
      ) : (
        <div className="list">
          {plans.map(p => (
            <RoadRow key={p.id} href={`/roadmaps/mine/${p.id}`} title={p.title} tag="Private" lookup={lookup} progress={progress}
              stages={p.sections.map(s => ({ title: s.optional ? `Optional ${s.title}` : s.title, items: s.items }))} />
          ))}
          {started.map(r => <RoadRow key={r.id} href={`/roadmaps/${r.id}`} title={r.title} tag={r.kind} stages={r.stages} progress={progress} lookup={lookup} />)}
        </div>
      )}
    </section>
  )
}
