'use client'

import { useState } from 'react'
import { RUBRICS, judge, revisitAt, type RubricKind, type Score, type Scores } from '@/lib/practice/review'
import { patchProgress } from '@/lib/store/progress'
import { patchField } from '@/lib/store/workspace'

export function ReviewPanel({ id, kind, onDone }: { id: string; kind: RubricKind; onDone?: () => void }) {
  const rubric = RUBRICS[kind]
  const [scores, setScores] = useState<Partial<Scores>>({})
  const [saved, setSaved] = useState<string | null>(null)
  const complete = rubric.every(c => scores[c.key] !== undefined)
  const verdict = complete ? judge(kind, scores as Scores) : null

  const save = () => {
    if (!verdict) return
    const now = Date.now()
    patchProgress(id, { status: verdict.passed ? 'solved' : 'revisit', nextReview: revisitAt(verdict.revisitDays, now), manual: false }, now)
    patchField(id, 'lastReview', JSON.stringify({ at: now, scores, total: verdict.total, passed: verdict.passed }))
    setSaved(`${verdict.passed ? 'Self-scored pass' : 'Marked to revisit'}. Next review in ${verdict.revisitDays} day${verdict.revisitDays === 1 ? '' : 's'}.`)
    onDone?.()
  }

  return (
    <section className="card stack review" aria-labelledby={`rev-${id}`}>
      <div className="row between">
        <h3 id={`rev-${id}`}>Score yourself</h3>
        <span className="tag warn">Self-scored</span>
      </div>
      <p className="small">0 to 2 per criterion. A pass needs 6 of 8 and a nonzero {kind === 'code' ? 'correctness' : 'ownership'} score. No code was run.</p>
      {rubric.map(c => (
        <fieldset key={c.key} className="crit">
          <legend><strong>{c.label}</strong></legend>
          <div className="crit-levels">
            {c.levels.map((desc, n) => (
              <label key={n} className={`level${scores[c.key] === n ? ' on' : ''}`}>
                <input type="radio" name={`${id}-${c.key}`} value={n} checked={scores[c.key] === n} onChange={() => setScores(s => ({ ...s, [c.key]: n as Score }))} />
                <span className="mono">{n}</span>
                <span>{desc}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="row between" aria-live="polite">
        <span className="mono">{verdict ? `${verdict.total}/${verdict.max} · ${verdict.passed ? 'pass' : 'not yet'} · ${verdict.strength} · revisit in ${verdict.revisitDays}d` : `${Object.keys(scores).length}/${rubric.length} scored`}</span>
        <button type="button" className="btn primary" disabled={!verdict} onClick={save}>Save review</button>
      </div>
      {verdict && !verdict.passed && <p className="small">{verdict.gate}</p>}
      {saved && <p className="notice info" role="status">{saved}</p>}
    </section>
  )
}
