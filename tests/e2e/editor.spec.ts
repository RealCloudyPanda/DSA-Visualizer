import { expect, test } from '@playwright/test'

test('create, edit, undo and archive a private roadmap', async ({ page }) => {
  await page.goto('/roadmaps/new')
  await page.getByLabel('Name').fill('Weekend graphs')
  await page.getByRole('button', { name: 'Create roadmap' }).click()
  await expect(page).toHaveURL(/\/roadmaps\/mine\/.+\/edit/)
  await page.getByLabel('Search questions to add').fill('two sum')
  await page.locator('.pick input[type=checkbox]:not([disabled])').first().check()
  await page.getByRole('button', { name: /^Add 1/ }).click()
  await expect(page.locator('.ed-item')).toHaveCount(1)
  await page.getByRole('button', { name: 'Add section' }).click()
  await expect(page.locator('.ed-section')).toHaveCount(2)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.locator('.ed-section')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('.ed-item')).toHaveCount(1)
  await page.getByRole('button', { name: 'Archive' }).click()
  await expect(page).toHaveURL(/\/roadmaps\/archive/)
  await expect(page.getByText('Weekend graphs')).toBeVisible()
  await page.getByRole('button', { name: 'Restore' }).click()
  await expect(page.getByText('Nothing archived')).toBeVisible()
})

test('rejects an invalid import', async ({ page }) => {
  await page.goto('/roadmaps/new')
  await page.getByLabel('Roadmap JSON file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"version":1,"title":"x","sections":[{"title":"a","items":["not-a-real-question-id"]}]}') })
  await expect(page.locator('.notice[role=alert]')).toBeVisible()
})
