import { describe, expect, it } from 'vitest'
import { isPlan } from '@/lib/plans/guard'
import { planSchema } from '@/lib/plans/schema'

const base = { id: 'p1', title: 'Graphs', description: '', sections: [{ id: 's1', title: 'Core', items: ['two-sum'] }], revision: 0, createdAt: 1, updatedAt: 2, archivedAt: null }

const cases: unknown[] = [
  base,
  { ...base, template: 'google', archivedAt: 5 },
  { ...base, sections: [{ id: 's1', title: 'Core', optional: true, items: [] }] },
  { ...base, title: '' },
  { ...base, title: '<b>x</b>' },
  { ...base, description: 'javascript:alert(1)' },
  { ...base, revision: -1 },
  { ...base, revision: 1.5 },
  { ...base, archivedAt: undefined },
  { ...base, sections: [{ id: 's1', title: 'Core', items: ['bad id'] }] },
  { ...base, sections: [{ id: '', title: 'Core', items: [] }] },
  { ...base, sections: 'nope' },
  { ...base, template: 'x'.repeat(81) },
  null,
  [],
]

describe('isPlan', () => {
  it('agrees with the zod schema', () => {
    for (const c of cases) expect(isPlan(c), JSON.stringify(c)).toBe(planSchema.safeParse(c).success)
  })
})
