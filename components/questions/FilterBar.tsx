'use client'

import { FORMATS } from '@/lib/catalog/types'
import type { Completion, Duration, Filters } from '@/lib/catalog/search'

const STATUS: Completion[] = ['todo', 'attempted', 'solved', 'revisit']
const TIMES: { key: Duration; label: string }[] = [{ key: 'short', label: '≤ 15 min' }, { key: 'medium', label: '16–30 min' }, { key: 'long', label: '31+ min' }]

function toggle<T>(list: T[], v: T) { return list.includes(v) ? list.filter(x => x !== v) : [...list, v] }

export function FilterBar({ f, set, roadmaps, languages, counts }: {
  f: Filters; set: (next: Filters) => void
  roadmaps: { id: string; title: string; kind: string }[]; languages: string[]; counts: Record<string, number>
}) {
  return (
    <div className="filters" role="search">
      <label className="field search-field">
        <span className="sr-only">Search questions</span>
        <input className="input" type="search" value={f.q} placeholder="Search title, topic, slug or prompt" onChange={e => set({ ...f, q: e.target.value })} />
      </label>
      <fieldset className="filter-group">
        <legend className="meta">Format</legend>
        <div className="row wrap-tight">
          {FORMATS.map(fm => <button key={fm} type="button" className="chip" aria-pressed={f.formats.includes(fm)} onClick={() => set({ ...f, formats: toggle(f.formats, fm) })}>{fm} <span className="mono">{counts[fm] ?? 0}</span></button>)}
        </div>
      </fieldset>
      <div className="filter-row">
        <label className="field">
          <span>Roadmap or company</span>
          <select className="select" value={f.roadmap} onChange={e => set({ ...f, roadmap: e.target.value })}>
            <option value="">Any</option>
            {['Track', 'Company', 'Language'].map(k => (
              <optgroup key={k} label={k === 'Track' ? 'Core' : k === 'Company' ? 'Companies' : 'Languages'}>
                {roadmaps.filter(r => r.kind === k).map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <fieldset className="filter-group">
          <legend className="meta">Membership</legend>
          <div className="row wrap-tight">
            <button type="button" className="chip" aria-pressed={!f.sample} onClick={() => set({ ...f, sample: false })}>In this plan</button>
            <button type="button" className="chip" aria-pressed={f.sample} onClick={() => set({ ...f, sample: true })}>In historical sample</button>
          </div>
        </fieldset>
        <fieldset className="filter-group">
          <legend className="meta">Language</legend>
          <div className="row wrap-tight">
            {languages.map(l => <button key={l} type="button" className="chip" aria-pressed={f.languages.includes(l)} onClick={() => set({ ...f, languages: toggle(f.languages, l) })}>{l}</button>)}
          </div>
        </fieldset>
      </div>
      <div className="filter-row">
        <fieldset className="filter-group">
          <legend className="meta">Completion</legend>
          <div className="row wrap-tight">
            {STATUS.map(s => <button key={s} type="button" className="chip" aria-pressed={f.status.includes(s)} onClick={() => set({ ...f, status: toggle(f.status, s) })}><span className={`dot ${s}`} aria-hidden="true" />{s}</button>)}
            <button type="button" className="chip" aria-pressed={f.starred} onClick={() => set({ ...f, starred: !f.starred })}>★ Starred</button>
          </div>
        </fieldset>
        <fieldset className="filter-group">
          <legend className="meta">Time</legend>
          <div className="row wrap-tight">
            {TIMES.map(t => <button key={t.key} type="button" className="chip" aria-pressed={f.duration.includes(t.key)} onClick={() => set({ ...f, duration: toggle(f.duration, t.key) })}>{t.label}</button>)}
          </div>
        </fieldset>
      </div>
    </div>
  )
}
