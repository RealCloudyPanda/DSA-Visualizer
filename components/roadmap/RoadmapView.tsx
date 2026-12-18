'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { LazyStageGraph } from '@/components/graph/LazyStageGraph'
import { StageList, type ViewStage } from './StageList'
import { progressStore } from '@/lib/store/progress'
import { markVisit } from '@/lib/store/session'
import { savePlan } from '@/lib/store/plans'
import type { Compensation } from '@/lib/catalog/types'
import { fromRoadmap } from '@/lib/plans/ops'
import { roadProgress, pct, hours } from '@/lib/progress'
import type { QLookup, RoadmapLite } from '@/lib/catalog/lite'

export type ViewRoad = { id: string; title: string; kind: string; note?: string; stages: ViewStage[]; snapshotMatches?: string[]; evidence?: Compensation; template?: RoadmapLite; actions?: ReactNode; description?: string }

export function RoadmapView({ road, lookup }: { road: ViewRoad; lookup: QLookup }) {
  const router = useRouter()
  const progress = progressStore.use()
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]))
  const [focus, setFocus] = useState<number | null>(null)
  useEffect(() => { markVisit(road.id, null) }, [road.id])

  const p = roadProgress(road.stages.map(s => ({ title: s.optional ? `Optional ${s.title}` : s.title, items: s.items })), progress, lookup)
  const corePct = pct(p.coreDone, p.coreTotal)
  const next = p.next ? lookup[p.next] : undefined
  const graphStages = road.stages.map(s => ({ title: s.title, total: s.items.length, done: s.items.filter(id => progress[id]?.status === 'solved').length, optional: s.optional }))
  const onSelect = (i: number) => { setOpen(o => new Set(o).add(i)); setFocus(i) }
  const company = road.kind === 'Company'
  const core = road.stages.map((s, i) => ({ s, i })).filter(x => !x.s.optional)
  const optional = road.stages.map((s, i) => ({ s, i })).filter(x => x.s.optional)
  const snapshots = (road.snapshotMatches ?? []).filter(id => lookup[id])

  const fork = () => { if (!road.template) return; const plan = fromRoadmap(road.template); savePlan(plan); router.push(`/roadmaps/mine/${plan.id}/edit`) }

  return (
    <div className="wrap road">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Roadmaps</Link><span aria-hidden="true">/</span><span>{road.title}</span></nav>
      <header className="road-head">
        <div className="stack">
          <span className="row"><span className="tag cyan">{road.kind}</span><span className="meta mono">{p.total} questions · {hours(p.remainingMinutes)} left</span></span>
          <h1>{road.title}</h1>
          {road.description && <p>{road.description}</p>}
          {road.note && road.note !== 'Engineering practice selection.' && <p className="small">{road.note}</p>}
          <div className="progress-line">
            <span className="bar" role="progressbar" aria-label="Core completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={corePct}><i style={{ width: `${corePct}%` }} /></span>
            <span className="meta mono">{p.coreDone}/{p.coreTotal} core{p.total > p.coreTotal ? ` · ${p.done - p.coreDone}/${p.total - p.coreTotal} optional` : ''}</span>
          </div>
        </div>
        <div className="row road-actions">
          {next ? <Link className="btn primary" href={`/questions/${encodeURIComponent(next.id)}?from=${encodeURIComponent(road.id)}`}>Continue · {next.title}</Link> : <span className="tag good">All solved</span>}
          {road.template && <button type="button" className="btn" onClick={fork}>Copy to my roadmaps</button>}
          {road.actions}
        </div>
      </header>

      <div className="road-grid">
        <div className="stack">
          <div className="row between">
            <h2 className="h3">{company ? 'Recommended practice' : 'Stages'}</h2>
            <span className="row" style={{ gap: 6 }}>
              <button type="button" className="btn ghost sm" onClick={() => setOpen(new Set(road.stages.map((_, i) => i)))}>Expand all</button>
              <button type="button" className="btn ghost sm" onClick={() => setOpen(new Set())}>Collapse all</button>
            </span>
          </div>
          {company ? (
            <>
              <p className="small">Independent practice based on this track. No official or leaked questions.</p>
              <Link className="btn" href={`/mock/${road.id}/0`}>Start {road.title} practice OA · 70 min</Link>
              <StageList stages={core.map(x => x.s)} progress={progress} lookup={lookup} from={road.id} open={new Set(core.map((x, k) => (open.has(x.i) ? k : -1)))} setOpen={n => setOpen(o => { const m = new Set([...o].filter(i => road.stages[i]?.optional)); core.forEach((x, k) => { if (n.has(k)) m.add(x.i) }); return m })} focus={focus !== null ? core.findIndex(x => x.i === focus) : null} />
              {road.evidence && (
                <details className="fold card method">
                  <summary>Why this company is here</summary>
                  <div className="stack">
                    <p className="small">Companies were chosen partly from dated public pay data as a signal of new-grad demand. For {road.evidence.level}, the research snapshot recorded about <span className="mono">${Math.round(road.evidence.usd / 1000)}k</span> ({road.evidence.basis.toLowerCase()}).</p>
                    <p className="small">This is selection evidence from one point in time. It is not an offer, a ranking or a prediction.</p>
                    <a className="small" href={road.evidence.source} target="_blank" rel="noopener noreferrer">Source ↗</a>
                  </div>
                </details>
              )}
              {snapshots.length > 0 && (
                <section className="card stack snapshot" aria-labelledby="snap-title">
                  <h3 id="snap-title">Snapshot matches</h3>
                  <p className="small">These questions overlap a dated historical sample in the research notes. They are not known live interview questions.</p>
                  <ul className="mini-list">{snapshots.map(id => <li key={id}><Link href={`/questions/${id}?from=${road.id}`}><span className={`dot ${progress[id]?.status ?? 'todo'}`} aria-hidden="true" />{lookup[id]!.title}</Link><span className="tag">{lookup[id]!.format}</span></li>)}</ul>
                </section>
              )}
              {optional.length > 0 && (
                <section className="stack" aria-labelledby="opt-title">
                  <h3 id="opt-title">Optional specialization</h3>
                  <StageList stages={optional.map(x => x.s)} progress={progress} lookup={lookup} from={road.id} open={new Set(optional.map((x, k) => (open.has(x.i) ? k : -1)))} setOpen={n => setOpen(o => { const m = new Set([...o].filter(i => !road.stages[i]?.optional)); optional.forEach((x, k) => { if (n.has(k)) m.add(x.i) }); return m })} focus={focus !== null ? optional.findIndex(x => x.i === focus) : null} />
                </section>
              )}
            </>
          ) : (
            <StageList stages={road.stages} progress={progress} lookup={lookup} from={road.id} open={open} setOpen={setOpen} focus={focus} mockStages={road.id === 'mock-assessments'} />
          )}
        </div>
        <aside className="road-aside" aria-label="Stage diagram">
          <details className="map-toggle"><summary>Show stage diagram</summary><LazyStageGraph stages={graphStages} active={focus} onSelect={onSelect} />
          <p className="meta" style={{ textTransform: 'none', letterSpacing: 0 }}>Diagram mirrors the list. Select a node to open that stage.</p></details>
        </aside>
      </div>
    </div>
  )
}
