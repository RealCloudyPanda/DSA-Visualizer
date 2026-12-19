import { createStore } from './create'
import { isRecord } from './storage'
import type { Mock } from '@/lib/practice/mock'

const valid = (v: unknown): v is Record<string, Mock> => isRecord(v) && Object.values(v).every(m => isRecord(m) && typeof m.deadline === 'number' && Array.isArray(m.questionIds))
export const mocksStore = createStore<Record<string, Mock>>('mocks', {}, valid)
export const mockDraftsStore = createStore<Record<string, Record<string, string>>>('mock-drafts', {}, (v): v is Record<string, Record<string, string>> => isRecord(v))
export const saveMock = (m: Mock) => mocksStore.set(s => ({ ...s, [m.id]: m }))
export const setMockDraft = (mockId: string, qid: string, text: string) => mockDraftsStore.set(s => ({ ...s, [mockId]: { ...s[mockId], [qid]: text } }))
export const mockKey = (roadmap: string, stage: number) => `${roadmap}-s${stage}`
