'use client'

import { useQuery } from '@tanstack/react-query'
import { useTRPC } from '@/lib/trpc/client'
import { patchWorkspace, workspaceStore, wsOf } from '@/lib/store/workspace'

export function CheckReveal({ id, label = 'Reveal self-check' }: { id: string; label?: string }) {
  const trpc = useTRPC()
  const ws = wsOf(workspaceStore.use(), id)
  const q = useQuery({ ...trpc.catalog.byId.queryOptions({ id, reveal: true }), enabled: ws.reveal })
  const check = q.data && 'check' in q.data ? (q.data.check as string) : null
  return (
    <details className="fold card check" open={ws.reveal} onToggle={e => { if ((e.target as HTMLDetailsElement).open && !ws.reveal) patchWorkspace(id, { reveal: true }) }}>
      <summary>{ws.reveal ? 'Self-check' : label}</summary>
      {ws.reveal && (
        <div className="stack" aria-live="polite">
          {q.isPending && <p className="meta">Loading check</p>}
          {q.isError && <p className="notice bad">Could not load the check. <button type="button" className="btn sm" onClick={() => q.refetch()}>Retry</button></p>}
          {check && <p className="check-text">{check}</p>}
          <p className="small">Compare your answer to this before you score. The check is a standard, not an answer key.</p>
        </div>
      )}
    </details>
  )
}
