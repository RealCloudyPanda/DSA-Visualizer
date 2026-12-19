'use client'

import { useState } from 'react'
import type { Plan, Section } from '@/lib/plans/schema'
import type { QLookup } from '@/lib/catalog/lite'
import { moveItem, moveSection, nudge, removeItem, removeSection, renameSection, toggleOptional } from '@/lib/plans/ops'

const MIME = 'application/x-nightshift-item'

export function SectionEditor({ plan, section, index, lookup, apply, announce }: { plan: Plan; section: Section; index: number; lookup: QLookup; apply: (p: Plan) => void; announce: (msg: string) => void }) {
  const [over, setOver] = useState<number | null>(null)
  const last = plan.sections.length - 1

  const drop = (e: React.DragEvent, at: number) => {
    e.preventDefault()
    setOver(null)
    const id = e.dataTransfer.getData(MIME)
    if (!id) return
    apply(moveItem(plan, id, section.id, at))
    announce(`Moved ${lookup[id]?.title ?? id} to ${section.title}, position ${at + 1}`)
  }

  return (
    <li className={`ed-section${section.optional ? ' optional' : ''}`}>
      <div className="ed-section-head">
        <label className="sr-only" htmlFor={`sec-${section.id}`}>Section name</label>
        <input id={`sec-${section.id}`} className="input ed-title" value={section.title} maxLength={80} onChange={e => apply(renameSection(plan, section.id, e.target.value))} />
        <div className="row" style={{ gap: 4 }}>
          <button type="button" className="chip" aria-pressed={!!section.optional} onClick={() => apply(toggleOptional(plan, section.id))}>Optional</button>
          <button type="button" className="btn icon sm ghost" aria-label={`Move ${section.title} up`} disabled={index === 0} onClick={() => apply(moveSection(plan, section.id, -1))}>↑</button>
          <button type="button" className="btn icon sm ghost" aria-label={`Move ${section.title} down`} disabled={index === last} onClick={() => apply(moveSection(plan, section.id, 1))}>↓</button>
          <button type="button" className="btn icon sm ghost" aria-label={`Remove section ${section.title}`} disabled={plan.sections.length === 1} onClick={() => apply(removeSection(plan, section.id))}>✕</button>
        </div>
      </div>
      <ol className="ed-items" onDragOver={e => { if (e.dataTransfer.types.includes(MIME)) { e.preventDefault(); setOver(section.items.length) } }} onDragLeave={() => setOver(null)} onDrop={e => drop(e, section.items.length)}>
        {section.items.length === 0 && <li className="ed-empty meta">Drop questions here or add them from the picker.</li>}
        {section.items.map((id, i) => {
          const q = lookup[id]
          const atStart = index === 0 && i === 0
          const atEnd = index === last && i === section.items.length - 1
          return (
            <li key={id} className={`ed-item${over === i ? ' over' : ''}`} draggable
              onDragStart={e => { e.dataTransfer.setData(MIME, id); e.dataTransfer.effectAllowed = 'move' }}
              onDragOver={e => { if (e.dataTransfer.types.includes(MIME)) { e.preventDefault(); e.stopPropagation(); setOver(i) } }}
              onDrop={e => { e.stopPropagation(); drop(e, i) }}>
              <span className="grip" aria-hidden="true">⋮⋮</span>
              <span className="ed-item-title">{q?.title ?? id}<span className="tag">{q?.format ?? 'Unknown'}</span></span>
              <span className="row" style={{ gap: 2 }}>
                <button type="button" className="btn icon sm ghost" aria-label={`Move ${q?.title ?? id} up`} disabled={atStart} onClick={() => { apply(nudge(plan, id, -1)); announce(`Moved ${q?.title ?? id} up`) }}>↑</button>
                <button type="button" className="btn icon sm ghost" aria-label={`Move ${q?.title ?? id} down`} disabled={atEnd} onClick={() => { apply(nudge(plan, id, 1)); announce(`Moved ${q?.title ?? id} down`) }}>↓</button>
                {plan.sections.length > 1 && (
                  <select className="select sm-select move-to" aria-label={`Move ${q?.title ?? id} to section`} value={section.id} onChange={e => { const to = plan.sections.find(s => s.id === e.target.value); if (to) { apply(moveItem(plan, id, to.id, to.items.length)); announce(`Moved to ${to.title}`) } }}>
                    {plan.sections.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                  </select>
                )}
                <button type="button" className="btn icon sm ghost" aria-label={`Remove ${q?.title ?? id}`} onClick={() => { apply(removeItem(plan, id)); announce(`Removed ${q?.title ?? id}. Undo is available.`) }}>✕</button>
              </span>
            </li>
          )
        })}
      </ol>
    </li>
  )
}
