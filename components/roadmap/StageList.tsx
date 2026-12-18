'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { ProgressMap } from '@/lib/store/progress'
import type { QLookup } from '@/lib/catalog/lite'

export type ViewStage = { title: string; items: string[]; optional: boolean }

export function StageList({ stages, progress, lookup, from, open, setOpen, focus, mockStages }: {
  stages: ViewStage[]; progress: ProgressMap; lookup: QLookup; from: string
  open: Set<number>; setOpen: (next: Set<number>) => void; focus: number | null; mockStages?: boolean
}) {
  const refs = useRef<(HTMLElement | null)[]>([])
  useEffect(() => { if (focus !== null) refs.current[focus]?.querySelector('summary')?.focus() }, [focus])

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const go = (j: number) => { e.preventDefault(); refs.current[Math.max(0, Math.min(stages.length - 1, j))]?.querySelector('summary')?.focus() }
    if (e.key === 'ArrowDown') go(i + 1)
    else if (e.key === 'ArrowUp') go(i - 1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(stages.length - 1)
  }

  return (
    <ol className="stages" aria-label="Stages">
      {stages.map((s, i) => {
        const done = s.items.filter(id => progress[id]?.status === 'solved').length
        const prev = stages.slice(0, i).filter(x => !x.optional).at(-1)
        return (
          <li key={`${i}-${s.title}`} ref={el => { refs.current[i] = el }} className={`stage${s.optional ? ' optional' : ''}`}>
            <details className="fold" open={open.has(i)} onToggle={e => { const n = new Set(open); if ((e.target as HTMLDetailsElement).open) n.add(i); else n.delete(i); if (n.size !== open.size) setOpen(n) }}>
              <summary onKeyDown={e => onKey(e, i)}>
                <span className="stage-num mono">{String(i + 1).padStart(2, '0')}</span>
                <span className="stage-title">{s.title}</span>
                {s.optional && <span className="tag violet">Optional</span>}
                <span className="meta mono stage-count" aria-label={`${done} of ${s.items.length} solved`}>{done}/{s.items.length}</span>
              </summary>
              <div className="stage-body">
                {prev && !s.optional && <p className="guide">Guidance: finish or skim <strong>{prev.title}</strong> first. You can still start here.</p>}
                {s.optional && <p className="guide">Skipping this stage never lowers your core completion.</p>}
                <ul className="mini-list">
                  {s.items.map(id => {
                    const q = lookup[id]
                    if (!q) return null
                    const st = progress[id]?.status ?? 'todo'
                    return (
                      <li key={id}>
                        <Link href={`/questions/${encodeURIComponent(id)}?from=${encodeURIComponent(from)}`}><span className={`dot ${st}`} aria-hidden="true" />{q.title}<span className="sr-only">, {st}</span></Link>
                        <span className="row" style={{ gap: 8 }}><span className="tag">{q.format}</span><span className="meta mono">{q.minutes}m</span></span>
                      </li>
                    )
                  })}
                </ul>
                {mockStages && s.items.length === 2 && (
                  <Link className="btn violet sm" href={`/mock/${encodeURIComponent(from)}/${i}`}>Open 70-minute mock</Link>
                )}
              </div>
            </details>
          </li>
        )
      })}
    </ol>
  )
}
