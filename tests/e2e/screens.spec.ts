import { test } from '@playwright/test'

const PAGES = [['home', '/'], ['roadmap', '/roadmaps/google'], ['questions', '/questions'], ['reader', '/questions/two-sum'], ['patterns', '/patterns'], ['visualizer', '/visualizer#02-binary-search?step=4'], ['mock', '/mock/mock-assessments/0'], ['editor', '/roadmaps/new']] as const

for (const [name, path] of PAGES) {
  test(`screenshot ${name}`, async ({ page }, info) => {
    test.skip(!process.env.SCREENSHOTS, 'set SCREENSHOTS=1 to capture')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: `docs/screenshots/${info.project.name}-${name}.png`, fullPage: false })
  })
}
