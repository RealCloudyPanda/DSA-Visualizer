import { createStore } from './create'
import { isRecord } from './storage'
import type { Plan } from '@/lib/plans/schema'
import { isPlan } from '@/lib/plans/guard'

const validPlans = (v: unknown): v is Record<string, Plan> => isRecord(v) && Object.values(v).every(isPlan)
export const plansStore = createStore<Record<string, Plan>>('plans', {}, validPlans)

export type SyncState = { state: 'local' | 'pending' | 'saved' | 'error' | 'conflict'; serverRevision: number | null; mutationId: string | null; message?: string; attempts?: number; syncedAt?: number }
export const setSync = (id: string, patch: Partial<SyncState>) => syncStore.set(m => ({ ...m, [id]: { ...(m[id] ?? { state: 'local' as const, serverRevision: null, mutationId: null }), ...patch } }))
const validSync = (v: unknown): v is Record<string, SyncState> => isRecord(v)
export const syncStore = createStore<Record<string, SyncState>>('sync', {}, validSync)

export const savePlan = (p: Plan) => plansStore.set(m => ({ ...m, [p.id]: p }))
export function deletePlan(id: string) {
  plansStore.set(m => { const { [id]: _gone, ...rest } = m; void _gone; return rest })
  syncStore.set(m => { const { [id]: _gone, ...rest } = m; void _gone; return rest })
}
export const activePlans = (m: Record<string, Plan>) => Object.values(m).filter(p => p.archivedAt === null).sort((a, b) => b.updatedAt - a.updatedAt)
export const archivedPlans = (m: Record<string, Plan>) => Object.values(m).filter(p => p.archivedAt !== null).sort((a, b) => b.updatedAt - a.updatedAt)
