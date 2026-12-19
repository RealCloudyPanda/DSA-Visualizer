import { test, expect } from '@playwright/test'

test('assistant replies must reference known exercises', async ({ page }) => {
  await page.goto('/roadmaps/new#assistant')
  const input = page.getByLabel('Paste the JSON reply')
  const plan = (id: string) => JSON.stringify({ version: 1, title: 'My week', sections: [{ title: 'Monday', items: [id] }] })
  await input.fill(plan('invented-question'))
  await page.getByText('Validate and open in editor').click()
  await expect(page.locator('.notice[role=alert]')).toBeVisible()
  await input.fill(plan('two-sum'))
  await page.getByText('Validate and open in editor').click()
  await expect(page).toHaveURL(/mine\/.+\/edit/)
  await expect(page.getByText('Two Sum').first()).toBeVisible()
})

test('company simulation and interviewer', async ({ page }) => {
  await page.goto('/roadmaps/google')
  await page.getByText('Start Google practice OA').click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('unofficial')
  await page.goto('/questions/two-sum')
  await page.getByText('Practice with an interviewer').click()
  await page.getByText('Next prompt').click()
  await expect(page.getByText(/What assumptions/)).toBeVisible()
})

test('GitHub commit uses selected repo and clears the credential', async ({ page }) => {
  const calls: string[] = []
  await page.route('https://api.github.com/**', async route => {
    const req = route.request()
    calls.push(req.method() + ' ' + req.url())
    if (req.method() === 'PUT') {
      expect(req.postDataJSON().sha).toBe('previous')
      expect(Buffer.from(req.postDataJSON().content, 'base64').toString()).toBe('# π')
    }
    await route.fulfill({ json: { sha: 'previous' } })
  })
  await page.goto('/questions/two-sum')
  await page.getByLabel('Code scratchpad').fill('# π')
  await page.getByText('Publish answer to GitHub').click()
  await page.getByPlaceholder('owner/repository').fill('example/practice')
  await page.getByLabel('GitHub token').fill('github_pat_placeholder')
  page.once('dialog', dialog => dialog.accept())
  await page.getByText('Review commit').click()
  await expect(page.getByText('Committed to example/practice', { exact: false })).toBeVisible()
  await expect(page.getByLabel('GitHub token')).toHaveValue('')
  expect(calls).toEqual(['GET','PUT'].map(method => method + ' https://api.github.com/repos/example/practice/contents/nightshift/two-sum.py'))
})

test('navigation and new pages fit the viewport', async ({ page }) => {
  for (const url of ['/', '/privacy', '/terms', '/account', '/settings', '/roadmaps/coding-2027', '/questions/two-sum']) {
    const response = await page.goto(url)
    expect(response?.ok()).toBeTruthy()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), url).toBe(true)
  }
})

test('installed model proposes an editable plan without sending a request', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'LanguageModel', { configurable: true, value: {
      availability: async () => 'available',
      create: async () => ({
        prompt: async (prompt: string) => prompt.includes('two-sum') ? '{"version":1,"title":"Local plan","sections":[{"title":"Start","items":["two-sum"]}]}' : '',
        destroy() {},
      }),
    } })
  })
  await page.goto('/roadmaps/new')
  await page.getByRole('button', { name: 'Generate plan on device' }).click()
  await expect(page.getByLabel('Paste the JSON reply')).toHaveValue(/Local plan/)
  await expect(page).toHaveURL(/roadmaps\/new/)
})
