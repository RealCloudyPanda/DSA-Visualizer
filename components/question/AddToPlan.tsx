'use client'

import Link from 'next/link'
import { useState } from 'react'
import { activePlans, plansStore, savePlan } from '@/lib/store/plans'
import { addItems, contains } from '@/lib/plans/ops'

export function AddToPlan({ id }: { id: string }) {
  const plans = activePlans(plansStore.use())
  const [target, setTarget] = useState('')
  const [msg, setMsg] = useState('')
  if (plans.length === 0) return <Link className="btn sm" href={`/roadmaps/new?add=${encodeURIComponent(id)}`}>Add to a new roadmap</Link>
  const plan = plans.find(p => p.id === (target || plans[0]!.id))!
  const already = contains(plan, id)
  const add = () => {
    const section = plan.sections.at(-1)
    if (!section || already) return
    savePlan(addItems(plan, section.id, [id]))
    setMsg(`Added to ${plan.title}`)
  }
  return (
    <div className="row" style={{ gap: 8 }}>
      <label className="sr-only" htmlFor={`plan-${id}`}>Roadmap</label>
      <select id={`plan-${id}`} className="select sm-select" value={plan.id} onChange={e => { setTarget(e.target.value); setMsg('') }}>
        {plans.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
      </select>
      <button type="button" className="btn sm" onClick={add} disabled={already}>{already ? 'In roadmap' : 'Add'}</button>
      <span className="meta" role="status">{msg}</span>
    </div>
  )
}
