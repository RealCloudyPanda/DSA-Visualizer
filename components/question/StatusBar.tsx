'use client'

import { entryOf, patchProgress, progressStore } from '@/lib/store/progress'
import type { Completion } from '@/lib/catalog/search'

const LABEL: Record<Completion, string> = { todo: 'Not started', attempted: 'Attempted', solved: 'Solved', revisit: 'Revisit' }

export function StatusBar({ id }: { id: string }) {
  const e = entryOf(progressStore.use(), id)
  const due = e.nextReview ? new Date(e.nextReview) : null
  return (
    <div className="statusbar">
      <div className="row" role="group" aria-label="Mark status">
        {(['attempted', 'solved', 'revisit'] as const).map(s => (
          <button key={s} type="button" className="chip" aria-pressed={e.status === s} onClick={() => patchProgress(id, { status: e.status === s ? 'todo' : s, manual: true })}>
            <span className={`dot ${s}`} aria-hidden="true" />{LABEL[s]}
          </button>
        ))}
        <button type="button" className="chip" aria-pressed={e.starred} onClick={() => patchProgress(id, { starred: !e.starred })} aria-label={e.starred ? 'Remove bookmark' : 'Bookmark'}>
          {e.starred ? '★' : '☆'} Bookmark
        </button>
      </div>
      <span className="meta">
        {e.manual && e.status !== 'todo' ? 'Marked manually' : e.status !== 'todo' ? 'From a scored review' : ''}
        {due ? ` · review ${due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : ''}
      </span>
    </div>
  )
}
