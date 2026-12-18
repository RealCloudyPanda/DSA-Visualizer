'use client'

import { useCallback, useRef, useState } from 'react'
import type { Plan } from '@/lib/plans/schema'
import { savePlan } from '@/lib/store/plans'

const LIMIT = 50

export function useHistory(plan: Plan | undefined) {
  const past = useRef<Plan[]>([])
  const future = useRef<Plan[]>([])
  const [, bump] = useState(0)

  const apply = useCallback((next: Plan) => {
    if (!plan || next === plan) return
    past.current = [...past.current.slice(-(LIMIT - 1)), plan]
    future.current = []
    savePlan(next)
    bump(n => n + 1)
  }, [plan])

  const undo = useCallback(() => {
    const prev = past.current.at(-1)
    if (!prev || !plan) return
    past.current = past.current.slice(0, -1)
    future.current = [plan, ...future.current]
    savePlan({ ...prev, updatedAt: Date.now() })
    bump(n => n + 1)
  }, [plan])

  const redo = useCallback(() => {
    const next = future.current[0]
    if (!next || !plan) return
    future.current = future.current.slice(1)
    past.current = [...past.current, plan]
    savePlan({ ...next, updatedAt: Date.now() })
    bump(n => n + 1)
  }, [plan])

  return { apply, undo, redo, canUndo: past.current.length > 0, canRedo: future.current.length > 0 }
}
