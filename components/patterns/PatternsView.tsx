'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { CodeBlock } from '@/components/question/PatternPanel'
import { normalize } from '@/lib/catalog/search'
import type { Pattern } from '@/lib/patterns/types'
import type { PatternStat } from '@/lib/patterns/stats'

type Row = Pattern & { stat: PatternStat; examples: { id: string; title: string }[] }

export function PatternsView({ rows }: { rows: Row[] }) {
  const [lang, setLang] = useState<'python' | 'typescript'>('python')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<'path' | 'share'>('path')
  const reduce = useReducedMotion()
  const max = Math.max(...rows.map(r => r.stat.share), 1)
  const shown = useMemo(() => {
    const t = normalize(q)
    const list = rows.filter(r => !t || normalize(`${r.name} ${r.topic} ${r.signals.join(' ')}`).includes(t))
    return sort === 'share' ? [...list].sort((a, b) => b.stat.share - a.stat.share) : list
  }, [rows, q, sort])

  return (
    <div className="wrap qpage">
      <header className="page-head">
        <h1>Patterns</h1>
        <p>Original templates for the {rows.length} patterns behind most coding rounds. Learn the shape, then prove it on the linked problems. Shares are computed from this catalog, not from interview data.</p>
      </header>

      <section aria-labelledby="stats-title" className="card stack">
        <div className="row between">
          <h2 id="stats-title" className="h3">Share of coding questions by pattern</h2>
          <div className="row" role="group" aria-label="Sort">
            <button type="button" className="chip" aria-pressed={sort === 'path'} onClick={() => setSort('path')}>Learning order</button>
            <button type="button" className="chip" aria-pressed={sort === 'share'} onClick={() => setSort('share')}>Most common</button>
          </div>
        </div>
        <ol className="stat-bars">
          {shown.map(r => (
            <li key={r.id}>
              <a href={`#${r.id}`}>{r.name}</a>
              <span className="stat-track" aria-hidden="true"><motion.i initial={reduce ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }} style={{ width: `${(r.stat.share / max) * 100}%` }} /></span>
              <span className="mono meta">{r.stat.share}% · {r.stat.questions} q</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="row between results-head">
        <label className="field" style={{ minWidth: 'min(100%, 320px)' }}>
          <span className="sr-only">Search patterns</span>
          <input className="input" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search patterns or signals" />
        </label>
        <div className="row" role="group" aria-label="Template language">
          <button type="button" className="chip" aria-pressed={lang === 'python'} onClick={() => setLang('python')}>Python</button>
          <button type="button" className="chip" aria-pressed={lang === 'typescript'} onClick={() => setLang('typescript')}>TypeScript</button>
        </div>
      </div>

      {shown.length === 0 && <div className="empty"><p>No pattern matches “{q}”.</p><button type="button" className="btn sm" onClick={() => setQ('')}>Clear</button></div>}
      <div className="stack" style={{ gap: 20 }}>
        {shown.map(r => (
          <section key={r.id} id={r.id} className="card pattern" aria-labelledby={`${r.id}-t`}>
            <div className="pattern-info stack">
              <span className="row"><span className="tag cyan">{r.topic}</span><span className="meta mono">{r.time} · {r.space}</span></span>
              <h2 id={`${r.id}-t`} className="h3">{r.name}</h2>
              <div>
                <span className="meta">Reach for it when</span>
                <ul className="bullets">{r.signals.map(s => <li key={s}>{s}</li>)}</ul>
              </div>
              <div>
                <span className="meta">Common mistakes</span>
                <ul className="bullets">{r.pitfalls.map(s => <li key={s}>{s}</li>)}</ul>
              </div>
              {r.examples.length > 0 && (
                <div>
                  <span className="meta">Prove it</span>
                  <ul className="mini-list">{r.examples.map(e => <li key={e.id}><Link href={`/questions/${e.id}`}>{e.title}</Link></li>)}</ul>
                </div>
              )}
            </div>
            <CodeBlock code={r[lang]} label={lang === 'python' ? 'Python' : 'TypeScript'} />
          </section>
        ))}
      </div>
    </div>
  )
}
