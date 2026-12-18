'use client'

import { useState } from 'react'
import { useTRPCClient } from '@/lib/trpc/client'
import { savePlan, setSync, syncStore } from '@/lib/store/plans'
import { prefsStore } from '@/lib/store/session'
import { duplicate } from '@/lib/plans/ops'
import type { Plan } from '@/lib/plans/schema'
import { useOnline } from '@/components/hooks/useOnline'

const LABEL = { local: 'Saved on this device', pending: 'Syncing…', saved: 'Synced', error: 'Sync failed', conflict: 'Sync conflict' } as const

export function SyncBadge({ plan }: { plan: Plan }) {
  const client = useTRPCClient()
  const prefs = prefsStore.use()
  const s = syncStore.use()[plan.id]
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const online = useOnline()

  if (!prefs.sync) return <span className="tag" role="status">Saved on this device</span>
  const state = s?.state ?? 'local'
  if (!online && state !== 'saved' && state !== 'conflict') return <span className="tag sync-local" role="status">Offline · saved on this device, will sync when you reconnect</span>

  const reloadServer = async () => {
    setBusy(true)
    try {
      const remote = await client.plan.get.query({ id: plan.id })
      savePlan({ ...remote })
      setSync(plan.id, { state: 'saved', serverRevision: remote.revision, mutationId: null, attempts: 0, syncedAt: remote.updatedAt, message: undefined })
      setMsg('Loaded the server copy.')
    } catch { setMsg('Could not load the server copy.') } finally { setBusy(false) }
  }

  const keepMine = async () => {
    const copy = duplicate(plan)
    savePlan({ ...copy, title: `${plan.title} (my copy)`.slice(0, 80) })
    await reloadServer()
    setMsg('Your version was saved as a new roadmap. The original now matches the server.')
  }

  return (
    <div className="sync" role="status">
      <span className={`tag sync-${state}`}>{LABEL[state]}</span>
      {state === 'error' && <><span className="meta">{s?.message}</span><button type="button" className="btn sm ghost" onClick={() => setSync(plan.id, { state: 'local', attempts: 0 })}>Retry</button></>}
      {state === 'conflict' && (
        <span className="row" style={{ gap: 6 }}>
          <span className="meta">{s?.message}</span>
          <button type="button" className="btn sm" disabled={busy} onClick={reloadServer}>Use server copy</button>
          <button type="button" className="btn sm ghost" disabled={busy} onClick={keepMine}>Keep mine as a copy</button>
        </span>
      )}
      {msg && <span className="meta">{msg}</span>}
    </div>
  )
}
