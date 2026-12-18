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
