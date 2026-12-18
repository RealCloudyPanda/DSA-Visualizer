import { expect, test } from '@playwright/test'

test('first visit offers essentials', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Tonight')
  await expect(page.getByRole('link', { name: 'Start essentials' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: /primary|main/i }).getByRole('link', { name: 'Questions' })).toBeVisible()
})

test('returning visit resumes the last roadmap', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    localStorage.setItem('ns:v1:session', JSON.stringify({ roadmap: 'new-grad-essentials', question: null, visitedAt: Date.now() }))
    localStorage.setItem('ns:v1:progress', JSON.stringify({ 'two-sum': { status: 'solved', starred: false, nextReview: null, updatedAt: Date.now() } }))
  })
  await page.reload()
  await expect(page.getByRole('link', { name: /^Resume / })).toBeVisible()
})

test('roadmap switcher tabs and search', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: /Companies/ }).click()
  await expect(page.getByRole('tab', { name: /Companies/ })).toHaveAttribute('aria-selected', 'true')
  await page.getByPlaceholder('Search roadmaps, companies, languages').fill('google')
  await expect(page.getByRole('tabpanel').getByRole('link', { name: /Google/ }).first()).toBeVisible()
})
