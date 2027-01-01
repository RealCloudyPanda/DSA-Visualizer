import { expect, it } from 'vitest'
import { clock, MOCK_MS, startMock, tick, WARN_MS } from '@/lib/practice/mock'

const mock = startMock('m', 'r', 0, ['q'], 10_000)

it('never reports negative elapsed time', () => {
  expect(tick(mock, {}, 5_000).elapsed).toBe(0)
})

it('formats minutes and seconds', () => {
  expect(clock(MOCK_MS)).toBe('70:00')
  expect(clock(61_000)).toBe('01:01')
  expect(clock(-5_000)).toBe('00:00')
})

it('warns from exactly five minutes left', () => {
  const edge = mock.deadline - WARN_MS
  expect(tick(mock, {}, edge - 1).warn).toBe(false)
  expect(tick(mock, {}, edge).warn).toBe(true)
})
