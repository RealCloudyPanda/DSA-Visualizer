import { createStore } from './create'
import { isRecord } from './storage'
import type { Completion } from '@/lib/catalog/search'

export type Entry = { status: Completion; starred: boolean; nextReview: number | null; updatedAt: number; manual?: boolean }
export type ProgressMap = Record<string, Entry>

const STATUSES = new Set(['todo', 'attempted', 'solved', 'revisit'])
const valid = (v: unknown): v is ProgressMap => isRecord(v) && Object.values(v).every(e => isRecord(e) && STATUSES.has(e.status as string) && typeof e.starred === 'boolean')

export const progressStore = createStore<ProgressMap>('progress', {}, valid)

export const EMPTY: Entry = { status: 'todo', starred: false, nextReview: null, updatedAt: 0 }
export const entryOf = (m: ProgressMap, id: string): Entry => m[id] ?? EMPTY

export function patchProgress(id: string, patch: Partial<Entry>, now = Date.now()) {
  progressStore.set(m => ({ ...m, [id]: { ...entryOf(m, id), ...patch, updatedAt: now } }))
}

export const isDone = (e: Entry) => e.status === 'solved'
export const dueForReview = (m: ProgressMap, now = Date.now()) => Object.entries(m).filter(([, e]) => e.nextReview !== null && e.nextReview <= now).map(([id]) => id)
