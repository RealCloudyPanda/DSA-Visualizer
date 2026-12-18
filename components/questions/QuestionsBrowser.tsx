'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { FilterBar } from './FilterBar'
import { useScrollRestore } from './useScrollRestore'
import { applyFilters, buildIndex, groupByFormat, isEmpty, parseFilters, serializeFilters, EMPTY_FILTERS, type Filters } from '@/lib/catalog/search'
import { progressStore, entryOf } from '@/lib/store/progress'
import type { QuestionMeta } from '@/lib/catalog/types'

const PAGE = 40

export function QuestionsBrowser({ questions, roadmaps, languages }: { questions: QuestionMeta[]; roadmaps: { id: string; title: string; kind: string }[]; languages: string[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [f, setF] = useState<Filters>(() => parseFilters(new URLSearchParams(params.toString())))
  const [limit, setLimit] = useState(() => Math.max(PAGE, Math.min(1000, Number(params.get('n')) || PAGE)))
  const progress = progressStore.use()
  const index = useMemo(() => buildIndex(questions), [questions])
  const deferred = useDeferredValue(f)
  const results = useMemo(() => applyFilters(index, deferred, id => entryOf(progress, id)), [index, deferred, progress])
  const counts = useMemo(() => { const c: Record<string, number> = {}; for (const q of applyFilters(index, { ...deferred, formats: [] }, id => entryOf(progress, id))) c[q.format] = (c[q.format] ?? 0) + 1; return c }, [index, deferred, progress])
  const shown = results.slice(0, limit)
  const groups = groupByFormat(shown)
  const key = serializeFilters(f)

  useEffect(() => {
    const t = setTimeout(() => {
      const qs = new URLSearchParams(key)
      if (limit > PAGE) qs.set('n', String(limit))
      const s = qs.toString()
      if (s !== params.toString()) router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false })
    }, 200)
    return () => clearTimeout(t)
  }, [key, limit, pathname, router, params])

  useScrollRestore(`questions?${key}`, true)
  const set = (next: Filters) => { setF(next); setLimit(PAGE) }
  const back = key ? `?back=${encodeURIComponent(key)}` : ''

  return (
    <div className="wrap qpage">
      <header className="page-head">
        <h1>Questions</h1>
        <p>{questions.length} problems across coding, systems, ML, AI, quant and behavioral rounds. Each one is meant to be solved, explained and scored honestly.</p>
      </header>
      <FilterBar f={f} set={set} roadmaps={roadmaps} languages={languages} counts={counts} />
      <div className="row between results-head" aria-live="polite">
        <span className="meta mono">{results.length} result{results.length === 1 ? '' : 's'}</span>
        {!isEmpty(f) && <button type="button" className="btn ghost sm" onClick={() => set(EMPTY_FILTERS)}>Reset filters</button>}
      </div>
      {results.length === 0 ? (
        <div className="empty">
          <p>No questions match these filters.</p>
          <button type="button" className="btn primary" onClick={() => set(EMPTY_FILTERS)}>Reset all filters</button>
        </div>
      ) : (
        <div className="stack" style={{ gap: 28 }}>
          {groups.map(([format, items]) => (
            <section key={format} aria-labelledby={`g-${format}`}>
              <h2 className="group-title" id={`g-${format}`}>{format} <span className="meta mono">{items.length}</span></h2>
              <ul className="qlist">
                {items.map(q => {
                  const e = entryOf(progress, q.id)
                  return (
                    <li key={q.id}>
                      <Link className="qrow" href={`/questions/${encodeURIComponent(q.id)}${back}`}>
                        <span className={`dot ${e.status}`} aria-hidden="true" />
                        <span className="qtitle">{q.title}<span className="sr-only">, {e.status}{e.starred ? ', starred' : ''}</span></span>
                        <span className="qtopic">{q.topic}</span>
                        <span className="row qtags">
                          {e.starred && <span className="tag warn" aria-hidden="true">★</span>}
                          {q.visualizer && <span className="tag cyan">Visual</span>}
                          {f.roadmap && q.samples.includes(f.roadmap) && <span className="tag">Sample</span>}
                          <span className="meta mono">{q.minutes}m</span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
          {results.length > shown.length && (
            <button type="button" className="btn" style={{ justifySelf: 'center' }} onClick={() => setLimit(l => l + PAGE)}>Show {Math.min(PAGE, results.length - shown.length)} more of {results.length - shown.length}</button>
          )}
        </div>
      )}
    </div>
  )
}
