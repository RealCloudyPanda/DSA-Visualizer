import { describe, expect, it } from 'vitest'
import { judge } from '@/lib/practice/review'
import { checksVisible, finish, freeze, MOCK_MS, startMock, tick, WARN_MS } from '@/lib/practice/mock'
import { drillComplete, emptyDrill } from '@/lib/practice/drill'

describe('review', () => {
  it('passes at 6/8 with nonzero correctness', () => {
    expect(judge('code', { correctness: 1, reasoning: 2, boundaries: 1, communication: 2 })).toMatchObject({ total: 6, passed: true, revisitDays: 7 })
  })
  it('fails a high score with zero correctness', () => {
    const v = judge('code', { correctness: 0, reasoning: 2, boundaries: 2, communication: 2 })
    expect(v.passed).toBe(false)
    expect(v.strength).toBe('partial')
    expect(v.revisitDays).toBe(3)
    expect(v.gate).toMatch(/correctness/)
  })
  it('gates stories on ownership and schedules weak work tomorrow', () => {
    expect(judge('story', { specificity: 2, ownership: 0, outcome: 2, reflection: 2 }).passed).toBe(false)
    expect(judge('story', { specificity: 1, ownership: 1, outcome: 0, reflection: 0 })).toMatchObject({ strength: 'weak', revisitDays: 1 })
  })
})

describe('mock', () => {
  const t0 = 1_000_000
  it('warns at five minutes and freezes at expiry', () => {
    const m = startMock('m1', 'mock-assessments', 0, ['oa1', 'oa2'], t0)
    expect(tick(m, {}, t0 + 1000).warn).toBe(false)
    expect(tick(m, {}, t0 + MOCK_MS - WARN_MS + 1).warn).toBe(true)
    const expired = tick(m, { oa1: 'draft' }, t0 + MOCK_MS + 60_000)
    expect(expired.mock.state).toBe('frozen')
    expect(expired.mock.frozenAt).toBe(t0 + MOCK_MS)
    expect(expired.mock.snapshot).toEqual({ oa1: 'draft', oa2: '' })
  })
  it('survives a refresh because state is plain data', () => {
    const m = startMock('m1', 'mock-assessments', 0, ['oa1', 'oa2'], t0)
    const restored = JSON.parse(JSON.stringify(m))
    expect(tick(restored, {}, t0 + 10 * 60_000).remaining).toBe(MOCK_MS - 10 * 60_000)
  })
  it('keeps the first snapshot on duplicate submission or background expiry', () => {
    const m = startMock('m1', 'r', 0, ['oa1'], t0)
    const a = finish(m, { oa1: 'first' }, t0 + 1000)
    const b = finish(a, { oa1: 'second' }, t0 + 2000)
    expect(b.snapshot).toEqual({ oa1: 'first' })
    const late = freeze(m, { oa1: 'late' }, t0 + MOCK_MS * 3)
    expect(late.frozenAt).toBe(t0 + MOCK_MS)
  })
  it('hides checks only while running', () => {
    const m = startMock('m1', 'r', 0, ['oa1'], t0)
    expect(checksVisible(m)).toBe(false)
    expect(checksVisible(finish(m, {}, t0))).toBe(true)
    expect(checksVisible(undefined)).toBe(true)
  })
})

describe('AI drill', () => {
  it('requires every field except the pasted proposal', () => {
    const d = emptyDrill()
    expect(drillComplete(d)).toBe(false)
    expect(drillComplete({ ...d, plan: 'p', rejected: 'r', diff: 'd', tests: 't', explanation: 'e' })).toBe(true)
  })
})
