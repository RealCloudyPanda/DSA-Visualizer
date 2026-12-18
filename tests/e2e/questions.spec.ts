import { expect, test } from '@playwright/test'

test('filters live in the URL and survive reload', async ({ page }) => {
  await page.goto('/questions')
  await page.getByPlaceholder('Search title, topic, slug or prompt').fill('two sum')
  await expect(page).toHaveURL(/q=two\+sum/)
  await page.reload()
  await expect(page.getByPlaceholder('Search title, topic, slug or prompt')).toHaveValue('two sum')
  await expect(page.getByRole('link', { name: /Two Sum/ }).first()).toBeVisible()
})

test('pages in groups of forty', async ({ page }) => {
  await page.goto('/questions')
  const more = page.getByRole('button', { name: /^Show 40 more/ })
  await expect(more).toBeVisible()
  await more.click()
  await expect(page).toHaveURL(/n=80/)
})

test('reader reveals hints and checks on request and never claims a pass', async ({ page }) => {
  await page.goto('/questions/two-sum')
  await expect(page.getByRole('link', { name: /LeetCode/ }).first()).toHaveAttribute('target', '_blank')
  await page.getByRole('button', { name: 'Show a hint' }).click()
  await page.locator('summary', { hasText: 'Reveal self-check' }).click()
  await expect(page.locator('.check-text')).toBeVisible()
  await expect(page.getByText(/passed all tests|accepted/i)).toHaveCount(0)
  await expect(page.getByRole('link', { name: /^Visualize / })).toBeVisible()
})

test('code drafts restore after reload', async ({ page }) => {
  await page.goto('/questions/two-sum')
  const box = page.locator('textarea.code').first()
  await box.fill('def two_sum(nums, target):\n    pass')
  await page.waitForTimeout(700)
  await page.reload()
  await expect(page.locator('textarea.code').first()).toHaveValue(/def two_sum/)
})

test('reader links a curated walkthrough or falls back to search', async ({ page }) => {
  await page.goto('/questions/two-sum')
  const curated = page.getByRole('link', { name: /^Watch walkthrough: .+ · NeetCode/ })
  await expect(curated).toHaveAttribute('href', /^https:\/\/www\.youtube\.com\/watch\?v=/)
  await expect(curated).toHaveAttribute('target', '_blank')
  await expect(curated).toHaveAttribute('rel', 'noopener noreferrer')
  await page.goto('/questions/feed')
  await expect(page.getByRole('link', { name: /search/ }).first()).toHaveAttribute('href', /results\?search_query=/)
})
