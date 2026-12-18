'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { MOCK_MS, checksVisible, clock, finish, freeze, startMock, tick, type Mock } from '@/lib/practice/mock'
import { mockDraftsStore, mockKey, mocksStore, saveMock, setMockDraft } from '@/lib/store/mocks'
import { rubricFor } from '@/lib/practice/review'
import type { Format } from '@/lib/catalog/types'
import { useMounted } from '@/components/hooks/useMounted'
import { CheckReveal } from '@/components/question/CheckReveal'
import { ReviewPanel } from '@/components/question/ReviewPanel'

export type MockQ = { id: string; title: string; prompt: string; format: Format; minutes: number; url?: string }

export function MockSession({ roadmap, roadTitle, stage, stageTitle, questions }: { roadmap: string; roadTitle: string; stage: number; stageTitle: string; questions: MockQ[] }) {
  const mounted = useMounted()
  const key = mockKey(roadmap, stage)
  const mock = mocksStore.use()[key]
  const allDrafts = mockDraftsStore.use()
  const drafts = allDrafts[key] ?? {}
  const loose = allDrafts[`${key}-untimed`] ?? {}
  const [now, setNow] = useState(() => Date.now())
  const [untimed, setUntimed] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const warned = useRef(false)
  const [announce, setAnnounce] = useState('')

  useEffect(() => {
    if (!mock || mock.state !== 'running') return
    const id = setInterval(() => setNow(Date.now()), 1000)
    const onVis = () => setNow(Date.now())
    document.addEventListener('visibilitychange', onVis)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVis) }
  }, [mock])

  const t = mock ? tick(mock, drafts, now) : null
  useEffect(() => { if (t && t.mock !== mock) { saveMock(t.mock); setAnnounce('Time is up. Your answers are frozen.') } }, [t, mock])
  useEffect(() => { if (t?.warn && !warned.current) { warned.current = true; setAnnounce('Five minutes remaining.') } }, [t?.warn])

  if (!mounted) return <div className="section"><p className="meta">Loading mock…</p></div>

  const begin = () => { warned.current = false; saveMock(startMock(key, roadmap, stage, questions.map(q => q.id))); mockDraftsStore.set(s => ({ ...s, [key]: {} })); setConfirming(false); setNow(Date.now()) }
  const restart = () => { mocksStore.set(s => { const { [key]: _old, ...rest } = s; void _old; return rest }); setConfirming(true) }

  const header = (
    <nav className="crumbs meta" aria-label="Breadcrumb"><Link href="/">Roadmaps</Link> / <Link href={`/roadmaps/${roadmap}`}>{roadTitle}</Link> / {stageTitle}</nav>
  )

  if (!mock && !untimed) return (
    <div className="section narrow stack">
      {header}
      <h1>{stageTitle}</h1>
      <p className="meta">Two problems, {MOCK_MS / 60_000} minutes. A warning appears at five minutes. When time runs out your drafts are frozen and the self-checks unlock. Nothing is executed or graded automatically.</p>
      <ol className="stack">{questions.map(q => <li key={q.id}><strong>{q.title}</strong> <span className="tag">{q.format}</span> <span className="meta">~{q.minutes} min</span></li>)}</ol>
      {confirming
        ? <div className="notice info stack" role="alertdialog" aria-labelledby="mock-go"><p id="mock-go">Start the 70-minute timer now? The clock keeps running if you leave this page.</p><div className="row"><button type="button" className="btn primary" autoFocus onClick={begin}>Start timer</button><button type="button" className="btn ghost" onClick={() => setConfirming(false)}>Not yet</button></div></div>
        : <div className="row"><button type="button" className="btn primary" onClick={() => setConfirming(true)}>Begin timed mock</button><button type="button" className="btn ghost" onClick={() => setUntimed(true)}>Practice untimed</button></div>}
    </div>
  )

  const running = mock?.state === 'running'
  const frozen = mock && !running
  const textFor = (id: string) => (frozen ? mock.snapshot?.[id] ?? '' : mock ? drafts[id] ?? '' : loose[id] ?? '')

  return (
    <div className="section stack mock">
      {header}
      <div className="mock-bar" role="timer" aria-live="off">
        <strong>{stageTitle}</strong>
        {mock ? <span className={`clock${t?.warn ? ' warn' : ''}${frozen ? ' done' : ''}`}>{frozen ? 'Frozen' : clock(t!.remaining)}</span> : <span className="tag">Untimed</span>}
        <span className="spacer" />
        {running && <button type="button" className="btn sm" onClick={() => saveMock(finish(mock, drafts))}>Submit early</button>}
        {mock?.state === 'frozen' && <button type="button" className="btn sm" onClick={() => saveMock(finish(mock, drafts))}>Mark reviewed</button>}
        {frozen && <button type="button" className="btn sm ghost" onClick={restart}>New attempt</button>}
        {!mock && <button type="button" className="btn sm ghost" onClick={() => { setUntimed(false); setConfirming(true) }}>Switch to timed</button>}
      </div>
      {t?.warn && <p className="notice" role="alert">Five minutes left. Write down your complexity and the case you have not tested.</p>}
      <p className="sr-only" aria-live="assertive">{announce}</p>
      {questions.map((q, i) => (
        <article key={q.id} className="card stack mock-q">
          <header className="row" style={{ justifyContent: 'space-between' }}>
            <h2>{i + 1}. {q.title}</h2>
            <span className="row"><span className="tag">{q.format}</span>{q.url && <a className="btn sm ghost" href={q.url} target="_blank" rel="noopener noreferrer">Open on LeetCode ↗</a>}</span>
          </header>
          <p className="prompt">{q.prompt}</p>
          <label className="sr-only" htmlFor={`m-${q.id}`}>Answer for {q.title}</label>
          <textarea id={`m-${q.id}`} className="textarea code" rows={14} spellCheck={false} readOnly={!!frozen} value={textFor(q.id)} onChange={e => { if (mock) setMockDraft(key, q.id, e.target.value); else setMockDraft(`${key}-untimed`, q.id, e.target.value) }} placeholder="Plan, code and test cases. Plain text only." />
          {checksVisible(mock) ? (
            <>
              <CheckReveal id={q.id} label="Reveal self-check" />
              <details className="fold"><summary>Self-score this answer</summary><ReviewPanel id={q.id} kind={rubricFor(q.format)} /></details>
            </>
          ) : <p className="meta">Self-checks unlock when the timer ends or you submit.</p>}
        </article>
      ))}
    </div>
  )
}
