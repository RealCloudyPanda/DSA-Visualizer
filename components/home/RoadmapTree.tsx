'use client'

import Link from 'next/link'
import { useCallback, useMemo, useState } from 'react'
import { LazyStageGraph } from '@/components/graph/LazyStageGraph'
import { progressStore } from '@/lib/store/progress'
import { isOptionalStage, type QLookup, type RoadmapLite } from '@/lib/catalog/lite'

const TREES = ['pattern-100', 'ml-engineering', 'ai-engineering', 'quant-reasoning', 'systems-engineering']

export function RoadmapTree({ roadmaps, lookup }: { roadmaps: RoadmapLite[]; lookup: QLookup }) {
  const [id, setId] = useState(TREES[0]!)
  const [active, setActive] = useState<number | null>(0)
  const progress = progressStore.use()
  const road = roadmaps.find(r => r.id === id)
  const stages = useMemo(() => (road?.stages ?? []).map(s => ({ title: s.title, total: s.items.length, done: s.items.filter(q => progress[q]?.status === 'solved').length, optional: isOptionalStage(s) })), [road, progress])
  const onSelect = useCallback((i: number) => setActive(i), [])
  if (!road) return null
  const stage = active !== null ? road.stages[active] : undefined
  return (
    <section className="wrap section" aria-labelledby="tree-title">
      <div className="section-head">
        <div className="stack" style={{ gap: 6 }}>
          <h2 id="tree-title">See the whole path</h2>
          <p>Every node is a set of problems. Solve them in order or jump to the stage you need.</p>
        </div>
        <div className="tabs">
          {TREES.map(t => { const r = roadmaps.find(x => x.id === t); return r ? <button key={t} type="button" className="chip" aria-pressed={t === id} onClick={() => { setId(t); setActive(0) }}>{r.title}</button> : null })}
        </div>
      </div>
      <div className="tree-grid">
        <LazyStageGraph stages={stages} active={active} onSelect={onSelect} />
        <aside className="card stack" aria-live="polite">
          {stage ? (
            <>
              <span className="meta">Stage {active! + 1} of {road.stages.length}</span>
              <h3>{stage.title}</h3>
              <ol className="mini-list">
                {stage.items.map(q => { const item = lookup[q]; const s = progress[q]?.status; return item ? (
                  <li key={q}><Link href={`/questions/${q}?from=${road.id}`}><span className={`dot ${s ?? 'todo'}`} aria-hidden="true" />{item.title}</Link><span className="meta mono">{item.minutes}m</span></li>
                ) : null })}
              </ol>
              <Link className="btn sm" href={`/roadmaps/${road.id}`}>Open {road.title}</Link>
            </>
          ) : <p>Select a stage.</p>}
        </aside>
      </div>
    </section>
  )
}
