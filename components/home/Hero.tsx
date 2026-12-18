'use client'

import Link from 'next/link'
import { HeroScene } from './HeroScene'
import { sessionStore } from '@/lib/store/session'
import { progressStore } from '@/lib/store/progress'
import { plansStore } from '@/lib/store/plans'
import { roadProgress } from '@/lib/progress'
import type { QLookup, RoadmapLite } from '@/lib/catalog/lite'

const ESSENTIALS = 'new-grad-essentials'

export function Hero({ roadmaps, lookup }: { roadmaps: RoadmapLite[]; lookup: QLookup }) {
  const session = sessionStore.use()
  const progress = progressStore.use()
  const plans = plansStore.use()

  const plan = session.roadmap ? plans[session.roadmap] : undefined
  const road = plan
    ? { id: plan.id, title: plan.title, stages: plan.sections.map(s => ({ title: s.optional ? `Optional ${s.title}` : s.title, items: s.items })), href: `/roadmaps/mine/${plan.id}` }
    : (() => { const r = roadmaps.find(x => x.id === session.roadmap); return r ? { id: r.id, title: r.title, stages: r.stages, href: `/roadmaps/${r.id}` } : undefined })()
  const returning = Boolean(road && session.visitedAt > 0)
  const essentials = roadmaps.find(r => r.id === ESSENTIALS)
  const target = returning && road ? road : essentials ? { id: essentials.id, title: essentials.title, stages: essentials.stages, href: `/roadmaps/${essentials.id}` } : undefined
  const p = target ? roadProgress(target.stages, progress, lookup) : undefined
  const next = p?.next ? lookup[p.next] : undefined
  const finished = returning && p && p.coreTotal > 0 && p.coreDone === p.coreTotal

  const rise = (i: number) => ({ '--i': i }) as React.CSSProperties

  return (
    <section className="wrap hero" aria-labelledby="hero-title">
      <HeroScene variant="wide" />
      <HeroScene variant="narrow" />
      <div className="hero-copy">
        <span className="meta rise" style={rise(0)}>{returning ? 'Welcome back' : 'After hours · interview prep'}</span>
        <h1 id="hero-title" className="rise" style={rise(1)}>{finished ? 'Plan complete.' : returning ? 'Pick up where you left off.' : 'Tonight’s practice.'}</h1>
        {finished && target ? (
          <div className="stack rise" style={rise(2)}>
            <p>You solved every core question in {target.title}. Review what felt shaky or start another plan.</p>
            <div className="hero-actions">
              <Link className="btn primary" href={`/questions?roadmap=${encodeURIComponent(target.id)}&status=revisit`}>Review revisits</Link>
              <a className="btn" href="#roadmaps">Choose another plan</a>
            </div>
          </div>
        ) : (
          <>
            {target && p && (
              <p className="rise" style={rise(2)}>
                {returning ? <>{target.title} · <span className="mono">{p.coreDone}/{p.coreTotal}</span> core solved</> : 'Solve one problem at a time. Explain it, test the edges, score yourself honestly.'}
              </p>
            )}
            {next && (
              <div className="next-up rise" style={rise(3)}>
                <span className="meta">Next · {next.format} · <span className="mono">{next.minutes} min</span></span>
                <strong>{next.title}</strong>
              </div>
            )}
            <div className="hero-actions rise" style={rise(4)}>
              {next && target && (
                <Link className="btn primary" href={`/questions/${encodeURIComponent(next.id)}?from=${encodeURIComponent(target.id)}`}>
                  {returning ? `Resume ${next.title}` : 'Start essentials'}
                </Link>
              )}
              <a className="btn ghost" href="#roadmaps">Browse roadmaps</a>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
