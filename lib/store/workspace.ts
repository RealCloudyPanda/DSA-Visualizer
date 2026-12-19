import { createStore } from './create'
import { isRecord } from './storage'

export type Workspace = { notes: string; code: string; outline: string; reveal: boolean; updatedAt: number; fields?: Record<string, string> }
const validMap = (v: unknown): v is Record<string, Workspace> => isRecord(v) && Object.values(v).every(isRecord)

export const workspaceStore = createStore<Record<string, Workspace>>('workspace', {}, validMap)
export const EMPTY_WS: Workspace = { notes: '', code: '', outline: '', reveal: false, updatedAt: 0 }
export const wsOf = (m: Record<string, Workspace>, id: string) => m[id] ?? EMPTY_WS
export function patchWorkspace(id: string, patch: Partial<Workspace>) {
  workspaceStore.set(m => ({ ...m, [id]: { ...wsOf(m, id), ...patch, updatedAt: Date.now() } }))
}
export function patchField(id: string, key: string, value: string) {
  workspaceStore.set(m => { const w = wsOf(m, id); return { ...m, [id]: { ...w, fields: { ...w.fields, [key]: value }, updatedAt: Date.now() } } })
}
