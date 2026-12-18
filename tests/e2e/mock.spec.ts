import { expect, test } from '@playwright/test'

test('mock warns at five minutes and freezes at seventy', async ({ page }) => {
  await page.clock.install()
  await page.goto('/mock/mock-assessments/0')
  await page.getByRole('button', { name: 'Begin timed mock' }).click()
  await page.getByRole('button', { name: 'Start timer' }).click()
  await expect(page.locator('.clock')).toHaveText('70:00')
  await page.locator('textarea').first().fill('draft one')
  await expect(page.getByText('Self-checks unlock when the timer ends or you submit.').first()).toBeVisible()
  await page.clock.fastForward(65 * 60_000 + 1000)
  await expect(page.getByRole('alert').filter({ hasText: 'Five minutes left' })).toBeVisible()
  await page.clock.fastForward(5 * 60_000)
  await expect(page.locator('.clock')).toHaveText('Frozen')
  await expect(page.locator('textarea').first()).toHaveAttribute('readonly', '')
  await expect(page.locator('textarea').first()).toHaveValue('draft one')
  await expect(page.locator('summary', { hasText: 'Reveal self-check' }).first()).toBeVisible()
})
