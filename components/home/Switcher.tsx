'use client'

import Link from 'next/link'
import { useDeferredValue, useMemo, useState } from 'react'
import { progressStore } from '@/lib/store/progress'
import { normalize } from '@/lib/catalog/search'
import { RoadRow } from './RoadRow'
import type { QLookup, RoadmapLite } from '@/lib/catalog/lite'

const TABS = [
  { key: 'Track', label: 'Core' },
  { key: 'Company', label: 'Companies' },
  { key: 'Language', label: 'Languages' },
] as const

export function Switcher({ roadmaps, lookup }: { roadmaps: RoadmapLite[]; lookup: QLookup }) {
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('Track')
  const [q, setQ] = useState('')
  const query = normalize(useDeferredValue(q))
  const progress = progressStore.use()
  const rows = useMemo(() => roadmaps.filter(r => (query ? normalize(`${r.title} ${r.kind} ${r.note ?? ''} ${r.stages.map(s => s.title).join(' ')}`).includes(query) : r.kind === tab)), [roadmaps, query, tab])
  return (
    <section className="wrap section" aria-labelledby="all-title" id="roadmaps">
      <div className="section-head">
        <div className="row"><h2 id="all-title">All roadmaps</h2><Link className="btn" href="/roadmaps/new">New roadmap</Link></div>
        <label className="field" style={{ minWidth: 'min(100%, 280px)' }}>
          <span className="sr-only">Search roadmaps</span>
          <input className="input" type="search" placeholder="Search roadmaps or companies" value={q} onChange={e => setQ(e.target.value)} />
        </label>
      </div>
      <div className="switcher">
        <div className="tabs" role="tablist" aria-label="Roadmap groups">
          {TABS.map(t => (
            <button key={t.key} type="button" role="tab" className="chip" aria-selected={!query && tab === t.key} onClick={() => { setTab(t.key); setQ('') }}>
              {t.label} <span className="mono">{roadmaps.filter(r => r.kind === t.key).length}</span>
            </button>
          ))}
        </div>
        <div className="list" role="tabpanel" aria-live="polite">
          {rows.length === 0 ? (
            <div className="empty"><p>No roadmap matches “{q}”.</p><button type="button" className="btn sm" onClick={() => setQ('')}>Clear search</button></div>
          ) : rows.map(r => <RoadRow key={r.id} href={`/roadmaps/${r.id}`} title={r.title} tag={query ? r.kind : undefined} stages={r.stages} progress={progress} lookup={lookup} />)}
        </div>
        {tab === 'Company' && !query && <p className="meta" style={{ textTransform: 'none', letterSpacing: 0 }}>Company plans are practice selections, not known live interview questions.</p>}
      </div>
    </section>
  )
}
