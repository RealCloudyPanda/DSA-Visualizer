import { expect, it } from 'vitest'
import { clock, MOCK_MS, startMock, tick, WARN_MS } from '@/lib/practice/mock'

const mock = startMock('m', 'r', 0, ['q'], 10_000)

it('never reports negative elapsed time', () => {
  expect(tick(mock, {}, 5_000).elapsed).toBe(0)
})
