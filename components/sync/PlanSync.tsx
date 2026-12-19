'use client'

import { useEffect, useRef } from 'react'
import { useTRPCClient } from '@/lib/trpc/client'
import { plansStore, setSync, syncStore } from '@/lib/store/plans'
import { prefsStore } from '@/lib/store/session'
import { uid } from '@/lib/plans/ops'
import { useOnline } from '@/components/hooks/useOnline'
import type { Plan } from '@/lib/plans/schema'

const MAX_AUTO = 3

function codeOf(e: unknown): string | undefined {
  const d = (e as { data?: { code?: string } } | null)?.data
  return d?.code
}

export function PlanSync() {
  const client = useTRPCClient()
  const plans = plansStore.use()
  const sync = syncStore.use()
  const prefs = prefsStore.use()
  const online = useOnline()
  const inflight = useRef(new Set<string>())
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  useEffect(() => {
    if (!prefs.sync || !online) return
    for (const plan of Object.values(plans)) {
      const s = sync[plan.id]
      if (s?.state === 'conflict') continue
      if (s?.syncedAt === plan.updatedAt && s.state === 'saved') continue
      if (s?.state === 'error' && (s.attempts ?? 0) >= MAX_AUTO) continue
      if (inflight.current.has(plan.id)) continue
      clearTimeout(timers.current.get(plan.id))
      const delay = s?.state === 'error' ? 1000 * 2 ** (s.attempts ?? 0) : 800
      timers.current.set(plan.id, setTimeout(() => push(plan), delay))
    }
    async function push(plan: Plan) {
      inflight.current.add(plan.id)
      const prev = syncStore.get()[plan.id]
      const mutationId = prev?.state === 'error' || prev?.state === 'pending' ? (prev.mutationId ?? uid()) : uid()
      setSync(plan.id, { state: 'pending', mutationId })
      try {
        const res = prev?.serverRevision == null
          ? await client.plan.create.mutate({ plan, mutationId })
          : await client.plan.replace.mutate({ plan, expectedRevision: prev.serverRevision, mutationId })
        const latest = plansStore.get()[plan.id]
        setSync(plan.id, { state: latest && latest.updatedAt !== plan.updatedAt ? 'local' : 'saved', serverRevision: res.revision, mutationId: null, attempts: 0, syncedAt: plan.updatedAt, message: undefined })
      } catch (e) {
        const code = codeOf(e)
        if (!navigator.onLine) setSync(plan.id, { state: 'local', message: undefined })
        else if (code === 'CONFLICT') setSync(plan.id, { state: 'conflict', mutationId: null, message: 'This roadmap changed on the server since your last sync.' })
        else if (code === 'NOT_FOUND') setSync(plan.id, { state: 'local', serverRevision: null, mutationId: null })
        else setSync(plan.id, { state: 'error', attempts: (prev?.attempts ?? 0) + 1, message: code === 'BAD_REQUEST' ? 'The server rejected this roadmap.' : code ? 'The server could not save this roadmap. Your copy is safe on this device.' : 'Could not reach the server.' })
      } finally {
        inflight.current.delete(plan.id)
      }
    }
  }, [plans, sync, prefs.sync, online, client])

  useEffect(() => () => { for (const t of timers.current.values()) clearTimeout(t) }, [])
  return null
}
