'use client'

import Link from 'next/link'
import { useState } from 'react'
import { archivedPlans, deletePlan, plansStore, savePlan } from '@/lib/store/plans'
import { restore } from '@/lib/plans/ops'
import { useMounted } from '@/components/hooks/useMounted'

export function Archive() {
  const mounted = useMounted()
  const plans = archivedPlans(plansStore.use())
  const [confirm, setConfirm] = useState<string | null>(null)
  return (
    <div className="wrap section narrow stack">
      <nav className="crumbs meta" aria-label="Breadcrumb"><Link href="/">Roadmaps</Link> / Archived</nav>
      <h1>Archived roadmaps</h1>
      {!mounted ? <p className="meta">Loading…</p> : plans.length === 0 ? (
        <div className="empty"><p>Nothing archived. Archived roadmaps keep their questions and progress.</p><Link className="btn" href="/">Back to roadmaps</Link></div>
      ) : (
        <ul className="stack" role="list">
          {plans.map(p => (
            <li key={p.id} className="card row" style={{ justifyContent: 'space-between' }}>
              <span className="stack" style={{ gap: 2 }}>
                <Link href={`/roadmaps/mine/${p.id}`}><strong>{p.title}</strong></Link>
                <span className="meta">{p.sections.reduce((n, s) => n + s.items.length, 0)} questions · archived {new Date(p.archivedAt!).toLocaleDateString()}</span>
              </span>
              <span className="row">
                <button type="button" className="btn sm" onClick={() => savePlan(restore(p))}>Restore</button>
                {confirm === p.id
                  ? <><button type="button" className="btn sm danger" autoFocus onClick={() => { deletePlan(p.id); setConfirm(null) }}>Confirm delete</button><button type="button" className="btn sm ghost" onClick={() => setConfirm(null)}>Cancel</button></>
                  : <button type="button" className="btn sm ghost" onClick={() => setConfirm(p.id)}>Delete</button>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
