import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Kadry E3-11: normalne demo („Explore a Demo Museum”), kamera nieruszona po wejściu.
 * `$env:CAPTURE_E3_11='after'; npx playwright test e2e/e3-11-handoff.spec.ts` (lub 'before').
 */
const TAG = process.env.CAPTURE_E3_11 ?? ''
const OUT = 'docs/handoff/E3-11'

async function enterDemo(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  const enter = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enter).toBeEnabled({ timeout: 20_000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60_000 })
  await page.waitForTimeout(1500)
}

test.describe('E3-11 handoff', () => {
  test.skip(TAG !== 'before' && TAG !== 'after', 'set CAPTURE_E3_11=before|after')

  test('desktop 1600×900', async ({ page }) => {
    test.setTimeout(120_000)
    mkdirSync(OUT, { recursive: true })
    await page.setViewportSize({ width: 1600, height: 900 })
    await enterDemo(page)
    await page.screenshot({ path: `${OUT}/demo-atrium-desktop-${TAG}.png` })
  })

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
    test('390×844', async ({ page }) => {
      test.setTimeout(120_000)
      mkdirSync(OUT, { recursive: true })
      await enterDemo(page)
      await page.screenshot({ path: `${OUT}/demo-atrium-phone-${TAG}.png` })
    })
  })
})
