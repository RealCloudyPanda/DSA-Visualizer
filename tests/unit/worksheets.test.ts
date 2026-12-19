import { describe, expect, it } from 'vitest'
import { FORMATS } from '@/lib/catalog/types'
import { workspaceFor } from '@/lib/practice/worksheets'

describe('workspaceFor', () => {
  it('covers every format', () => {
    for (const f of FORMATS) expect(workspaceFor(f)).toBeDefined()
  })
  it('only LeetCode links out', () => {
    expect(FORMATS.filter(f => workspaceFor(f).external)).toEqual(['LeetCode'])
  })
  it('uses the design worksheet with five fields', () => {
    expect(workspaceFor('System design').fields.map(f => f.key)).toEqual(['requirements', 'api', 'data', 'failure', 'tradeoffs'])
  })
  it('uses the story worksheet for behavioral', () => {
    expect(workspaceFor('Behavioral').fields.map(f => f.key)).toEqual(['situation', 'action', 'outcome', 'reflection'])
  })
  it('uses short recall for trivia', () => {
    expect(workspaceFor('Trivia').kind).toBe('recall')
  })
})

describe('ai drill workspace', () => {
  it('uses the drill fields and keeps the fixture inert', async () => {
    const { workspaceFor } = await import('@/lib/practice/worksheets')
    const { DRILL_FIXTURE, drillComplete, emptyDrill } = await import('@/lib/practice/drill')
    const ws = workspaceFor('AI-assisted')
    expect(ws.drill).toBe(true)
    expect(ws.fields.map(f => f.key)).toEqual(['proposal', 'plan', 'rejected', 'diff', 'tests', 'explanation'])
    expect(typeof DRILL_FIXTURE).toBe('string')
    expect(DRILL_FIXTURE).toContain('export function reduce')
    expect(drillComplete({ ...emptyDrill(), plan: 'a', rejected: 'b', diff: 'c', tests: 'd', explanation: 'e' })).toBe(true)
    expect(drillComplete(emptyDrill())).toBe(false)
  })
})
