import { expect, test } from '@playwright/test'

test('legacy visualizer hash opens the right algorithm and step', async ({ page }) => {
  await page.goto('/visualizer#02-binary-search?step=3')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Binary Search/i)
  await expect(page.getByText(/^4 \/ \d+$/)).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByText(/^5 \/ \d+$/)).toBeVisible()
})

test('patterns page lists templates', async ({ page }) => {
  await page.goto('/patterns')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('pre').first()).toBeVisible()
})

test('settings persist the sync toggle', async ({ page }) => {
  await page.goto('/settings')
  const sync = page.getByLabel('Keep a server copy of private roadmaps')
  await sync.check()
  await page.reload()
  await expect(sync).toBeChecked()
})

test('unknown routes render the not-found page', async ({ page }) => {
  const res = await page.goto('/definitely-not-here')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Nothing on this page tonight' })).toBeVisible()
})

test('audio waits for an explicit play', async ({ page }) => {
  await page.goto('/')
  const audio = page.locator('audio')
  await expect(audio).toHaveAttribute('preload', 'none')
  expect(await audio.evaluate(a => (a as HTMLAudioElement).paused)).toBe(true)
})
