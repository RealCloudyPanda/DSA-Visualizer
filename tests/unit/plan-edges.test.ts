import { expect, it } from 'vitest'
import { addItems, blankPlan, moveSection, nudge, rename, toggleOptional } from '@/lib/plans/ops'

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

it('caps titles at 80 characters and bumps the revision', () => {
  const p = plan(), next = rename(p, 'x'.repeat(200))
  expect(next.title).toHaveLength(80)
  expect(next.revision).toBe(p.revision + 1)
})

it('removes the optional flag when toggled twice', () => {
  const p = plan(), id = p.sections[0]!.id
  expect(toggleOptional(p, id).sections[0]!.optional).toBe(true)
  expect(toggleOptional(toggleOptional(p, id), id).sections[0]!.optional).toBeUndefined()
})
