'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { FORMATS, type Format } from '@/lib/catalog/types'
import { normalize } from '@/lib/catalog/search'
import type { QLite } from '@/lib/catalog/lite'
import type { Plan } from '@/lib/plans/schema'
import { contains } from '@/lib/plans/ops'

export function QuestionPicker({ questions, plan, onAdd }: { questions: QLite[]; plan: Plan; onAdd: (sectionId: string, ids: string[]) => void }) {
  const [q, setQ] = useState('')
  const [formats, setFormats] = useState<Format[]>([])
  const [picked, setPicked] = useState<string[]>([])
  const [section, setSection] = useState('')
  const term = normalize(useDeferredValue(q))
  const target = plan.sections.find(s => s.id === section) ?? plan.sections.at(-1)
  const results = useMemo(() => questions.filter(x => (!formats.length || formats.includes(x.format)) && (!term || normalize(`${x.title} ${x.topic} ${x.id} ${x.format}`).includes(term))).slice(0, 60), [questions, formats, term])
  const toggle = (id: string) => setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]))
  const add = () => { if (!target || !picked.length) return; onAdd(target.id, picked); setPicked([]) }

  return (
    <section className="card stack picker" aria-labelledby="picker-title">
      <h2 id="picker-title" className="h3">Add questions</h2>
      <input className="input" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search any format" aria-label="Search questions to add" />
      <div className="row wrap-tight" role="group" aria-label="Formats">
        {FORMATS.map(f => <button key={f} type="button" className="chip" aria-pressed={formats.includes(f)} onClick={() => setFormats(x => (x.includes(f) ? x.filter(y => y !== f) : [...x, f]))}>{f}</button>)}
      </div>
      <ul className="pick-list" aria-label="Results">
        {results.map(x => {
          const inPlan = contains(plan, x.id)
          return (
            <li key={x.id}>
              <label className={`pick${inPlan ? ' in' : ''}`}>
                <input type="checkbox" checked={picked.includes(x.id)} disabled={inPlan} onChange={() => toggle(x.id)} />
                <span className="pick-title">{x.title}</span>
                <span className="tag">{inPlan ? 'In plan' : x.format}</span>
              </label>
            </li>
          )
        })}
        {results.length === 0 && <li className="meta">No matches</li>}
      </ul>
      <div className="row">
        <label className="row" style={{ gap: 8 }}>
          <span className="meta">Into</span>
          <select className="select sm-select" value={target?.id ?? ''} onChange={e => setSection(e.target.value)}>
            {plan.sections.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
        </label>
        <button type="button" className="btn primary sm" disabled={!picked.length} onClick={add}>Add {picked.length || ''}</button>
        {picked.length > 0 && <button type="button" className="btn ghost sm" onClick={() => setPicked([])}>Clear</button>}
      </div>
    </section>
  )
}
