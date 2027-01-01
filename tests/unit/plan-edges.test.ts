import { expect, it } from 'vitest'
import { addItems, blankPlan, moveSection, nudge } from '@/lib/plans/ops'

const plan = () => { const p = blankPlan('P', 1); return addItems(p, p.sections[0]!.id, ['a', 'b']) }

it('does not move items beyond the plan', () => {
  const p = plan()
  expect(nudge(p, 'a', -1)).toBe(p)
  expect(nudge(p, 'b', 1)).toBe(p)
  expect(nudge(p, 'missing', 1)).toBe(p)
})

it('keeps a single section in place', () => {
  const p = plan()
  expect(moveSection(p, p.sections[0]!.id, 1)).toBe(p)
  expect(moveSection(p, 'missing', 1)).toBe(p)
})
