export const MOCK_MS = 70 * 60_000
export const WARN_MS = 5 * 60_000

export type MockState = 'running' | 'frozen' | 'finished'
export type Mock = {
  id: string
  roadmap: string
  stage: number
  questionIds: string[]
  startedAt: number
  deadline: number
  state: MockState
  frozenAt: number | null
  snapshot: Record<string, string> | null
}

export function startMock(id: string, roadmap: string, stage: number, questionIds: string[], now = Date.now()): Mock {
  return { id, roadmap, stage, questionIds, startedAt: now, deadline: now + MOCK_MS, state: 'running', frozenAt: null, snapshot: null }
}

export function tick(m: Mock, drafts: Record<string, string>, now = Date.now()) {
  const remaining = Math.max(0, m.deadline - now)
  const elapsed = Math.min(MOCK_MS, Math.max(0, now - m.startedAt))
  if (m.state === 'running' && remaining === 0) return { mock: freeze(m, drafts, m.deadline), remaining, elapsed, warn: false }
  return { mock: m, remaining, elapsed, warn: m.state === 'running' && remaining > 0 && remaining <= WARN_MS }
}

export function freeze(m: Mock, drafts: Record<string, string>, at = Date.now()): Mock {
  if (m.state !== 'running') return m
  const snapshot = Object.fromEntries(m.questionIds.map(q => [q, drafts[q] ?? '']))
  return { ...m, state: 'frozen', frozenAt: Math.min(at, m.deadline), snapshot }
}

export const finish = (m: Mock, drafts: Record<string, string>, now = Date.now()): Mock => (m.state === 'running' ? { ...freeze(m, drafts, now), state: 'finished' } : m.state === 'frozen' ? { ...m, state: 'finished' } : m)

export const checksVisible = (m: Mock | undefined) => !m || m.state !== 'running'

export const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }
