import { expect, test, type Page } from '@playwright/test'

async function scriptText(page: Page, path: string) {
  const bodies: Promise<string>[] = []
  page.on('response', r => { if (r.request().resourceType() === 'script') bodies.push(r.text().catch(() => '')) })
  await page.goto(path)
  await page.waitForLoadState('networkidle')
  return (await Promise.all(bodies)).join('\n')
}

test('home ships no simulator code until the visualizer opens', async ({ page }) => {
  expect(await scriptText(page, '/')).not.toContain('discard left half')
  const viz = await scriptText(page, '/visualizer#02-binary-search')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Binary Search/i)
  expect(viz.length).toBeGreaterThan(0)
})

test('company roadmap explains selection evidence without promising offers', async ({ page }) => {
  await page.goto('/roadmaps/google')
  await page.locator('summary', { hasText: 'Why this company is here' }).click()
  await expect(page.getByText(/not an offer/)).toBeVisible()
  await expect(page.getByRole('link', { name: /Source/ })).toHaveAttribute('target', '_blank')
})

test('items reorder with the keyboard alone', async ({ page }) => {
  await page.goto('/roadmaps/new')
  await page.getByLabel('Name').fill('Keys only')
  await page.getByRole('button', { name: 'Create roadmap' }).click()
  await page.getByLabel('Search questions to add').fill('sum')
  const boxes = page.locator('.pick input[type=checkbox]:not([disabled])')
  await boxes.nth(0).check()
  await boxes.nth(1).check()
  await page.getByRole('button', { name: /^Add 2/ }).click()
  const items = page.locator('.ed-item')
  await expect(items).toHaveCount(2)
  const down = items.nth(0).getByRole('button', { name: /^Move .+ down$/ })
  const first = (await down.getAttribute('aria-label'))!.replace(/^Move | down$/g, '')
  await down.focus()
  await page.keyboard.press('Enter')
  await expect(items.nth(1)).toContainText(first)
})

test('sync waits honestly while offline', async ({ page, context }) => {
  await page.goto('/settings')
  await page.getByLabel('Keep a server copy of private roadmaps').check()
  await page.goto('/roadmaps/new')
  await page.getByLabel('Name').fill('Offline plan')
  await page.getByRole('button', { name: 'Create roadmap' }).click()
  await expect(page).toHaveURL(/\/edit/)
  await context.setOffline(true)
  await page.getByRole('button', { name: 'Add section' }).click()
  await expect(page.getByText(/Offline · saved on this device/)).toBeVisible()
  await context.setOffline(false)
  await expect(page.getByText('Synced')).toBeVisible({ timeout: 15000 })
})
