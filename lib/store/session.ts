import { createStore } from './create'
import { isRecord } from './storage'

export type Session = { roadmap: string | null; question: string | null; visitedAt: number }
const valid = (v: unknown): v is Session => isRecord(v) && 'roadmap' in v
export const sessionStore = createStore<Session>('session', { roadmap: null, question: null, visitedAt: 0 }, valid)
export const markVisit = (roadmap: string | null, question: string | null) => sessionStore.set(s => ({ roadmap: roadmap ?? s.roadmap, question: question ?? s.question, visitedAt: Date.now() }))

export type Prefs = { volume: number; sfx: boolean; motion: 'system' | 'reduce'; sync: boolean }
const validPrefs = (v: unknown): v is Prefs => isRecord(v) && typeof v.volume === 'number' && v.volume >= 0 && v.volume <= 1
export const prefsStore = createStore<Prefs>('prefs', { volume: 0.5, sfx: false, motion: 'system', sync: false }, validPrefs)
