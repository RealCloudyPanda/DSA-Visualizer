'use client'

import { Interview } from '@/components/Assistant'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Scratchpad } from './Scratchpad'
import { Worksheet } from './Worksheet'
import { ReviewPanel } from './ReviewPanel'
import { CheckReveal } from './CheckReveal'
import { HintPanel, PatternPanel } from './PatternPanel'
import { AddToPlan } from './AddToPlan'
import { StatusBar } from './StatusBar'
import { Notes } from './Notes'
import { workspaceFor } from '@/lib/practice/worksheets'
import { DrillFixture } from './DrillFixture'
import { rubricFor } from '@/lib/practice/review'
import { entryOf, patchProgress, progressStore } from '@/lib/store/progress'
import { markVisit } from '@/lib/store/session'
import type { QuestionMeta } from '@/lib/catalog/types'
import type { Pattern } from '@/lib/patterns/types'
import type { VideoLink } from '@/lib/catalog/video'

export type QuestionProps = {
  q: QuestionMeta
  pattern?: Pattern
  video: VideoLink
  next?: { id: string; title: string }
  back: { href: string; label: string }
  from?: string
  visualizer?: { id: string; name: string }
}

export function QuestionView({ q, pattern, video, next, back, from, visualizer }: QuestionProps) {
  const ws = workspaceFor(q.format)
  const entry = entryOf(progressStore.use(), q.id)
  const [away, setAway] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const reviewRef = useRef<HTMLDivElement>(null)
  useEffect(() => { markVisit(from ?? null, q.id) }, [from, q.id])

  const openExternal = () => {
    setAway(true)
    if (entry.status === 'todo') patchProgress(q.id, { status: 'attempted', manual: false })
  }
  const startReview = () => { setReviewing(true); requestAnimationFrame(() => reviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }
  const nextHref = next ? `/questions/${encodeURIComponent(next.id)}${from ? `?from=${encodeURIComponent(from)}` : ''}` : null

  return (
    <article className="wrap reader">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href={back.href}>{back.label}</Link><span aria-hidden="true">/</span><span>{q.title}</span></nav>
      <header className="reader-head stack">
        <span className="row"><span className="tag cyan">{q.format}</span><span className="tag">{q.topic}</span><span className="meta mono">~{q.minutes} min</span></span>
        <h1>{q.title}</h1>
        <StatusBar id={q.id} />
      </header>

      <div className="reader-grid">
        <div className="stack reader-main">
          <section className="card stack" aria-labelledby="goal">
            <h2 id="goal" className="h3">Goal</h2>
            <p className="prompt">{q.prompt}</p>
            <Interview key={q.id} q={q} />
            <div className="row">
              {ws.external && q.url && (
                <a className="btn primary" href={q.url} target="_blank" rel="noopener noreferrer" onClick={openExternal}>Open on LeetCode ↗</a>
              )}
              <a className="btn" href={video.href} target="_blank" rel="noopener noreferrer">{video.label} ↗</a>
              {visualizer && <Link className="btn violet" href={`/visualizer#${visualizer.id}`}>Visualize {visualizer.name}</Link>}
            </div>
            {ws.external && <p className="small">The full statement lives on LeetCode. Attempt it there without hints first, then come back to review.</p>}
            {away && !reviewing && (
              <div className="notice info row between" role="status">
                <span>Back from LeetCode? Score the attempt while it is fresh.</span>
                <button type="button" className="btn sm" onClick={startReview}>Return to review</button>
              </div>
            )}
            <HintPanel pattern={pattern} topic={q.topic} />
          </section>

          <section className="stack" aria-labelledby="attempt">
            <h2 id="attempt" className="h3">{ws.kind === 'code' ? 'Your attempt' : ws.kind === 'recall' ? 'Recall first' : 'Worksheet'}</h2>
            {ws.drill && <DrillFixture />}
            {ws.kind === 'code' ? <Scratchpad id={q.id} defaultLang={q.languages[0]} /> : <Worksheet id={q.id} fields={ws.fields} />}
            <div className="row">
              <button type="button" className="btn" onClick={startReview}>I’m done · review</button>
            </div>
          </section>

          <CheckReveal id={q.id} label={ws.kind === 'recall' ? 'Reveal answer check' : 'Reveal self-check'} />

          <div ref={reviewRef} className="stack">
            {reviewing ? <ReviewPanel id={q.id} kind={rubricFor(q.format)} /> : null}
          </div>
        </div>

        <aside className="stack reader-side" aria-label="Question tools">
          <Notes id={q.id} />
          {pattern && <PatternPanel pattern={pattern} />}
          <div className="card stack">
            <span className="meta">Add to roadmap</span>
            <AddToPlan id={q.id} />
          </div>
          {nextHref && next && <Link className="btn primary" href={nextHref}>Next · {next.title}</Link>}
        </aside>
      </div>
    </article>
  )
}
