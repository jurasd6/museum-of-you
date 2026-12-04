import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = path.join(process.cwd(), 'docs', 'handoff', 'E2-08')

async function completeQuickOnboarding(page: import('@playwright/test').Page, name: string) {
  await page.getByRole('button', { name: 'Build My Museum' }).click()
  await page.locator('#museum-name').fill(name)
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('option', { name: '25–34' }).click()
  for (let step = 2; step <= 8; step++) {
    await page.getByRole('button', { name: 'Next' }).click()
  }
  await page.getByRole('button', { name: 'Generate My Museum' }).click()
  const enterButton = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enterButton).toBeEnabled({ timeout: 8000 })
  await enterButton.click()
  await expect(page.getByTestId('museum-hud')).toBeVisible()
}

// Serialized + separate from parallel smoke — shared IndexedDB on one origin.
test.describe.configure({ mode: 'serial' })

test('capture E2-08 handoff screenshots (desktop)', async ({ page }) => {
  test.setTimeout(90_000)
  fs.mkdirSync(OUT, { recursive: true })
  await page.setViewportSize({ width: 1280, height: 800 })

  await page.goto('/')
  await completeQuickOnboarding(page, 'Handoff Gallery')
  await page.reload()
  await expect(page.getByTestId('saved-museums-list')).toContainText('Handoff Gallery')
  await page.screenshot({ path: path.join(OUT, 'saved-museums-desktop.png'), fullPage: true })

  await page.getByRole('button', { name: 'Open' }).first().click()
  await expect(page.getByTestId('museum-hud')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('museum-menu')).toBeVisible()
  await page.getByTestId('menu-share-btn').click()
  await expect(page.getByTestId('share-dialog')).toBeVisible()
  await expect(page.getByTestId('share-d014-warning')).toBeVisible()
  await page.screenshot({ path: path.join(OUT, 'share-dialog-desktop.png'), fullPage: true })

  await page.getByTestId('share-copy-btn').click()
  const shareUrl = await page.getByTestId('share-generated-url').inputValue()
  await page.keyboard.press('Escape')

  const guestPage = await page.context().newPage()
  await guestPage.setViewportSize({ width: 1280, height: 800 })
  await guestPage.goto(shareUrl)
  await expect(guestPage.getByTestId('hud-guest-badge')).toBeVisible()
  await guestPage.screenshot({ path: path.join(OUT, 'guest-museum-desktop.png'), fullPage: false })
  await guestPage.close()

  await page.goto('/#m=0.1.corrupted!!!')
  await expect(page.getByTestId('hash-error-banner')).toBeVisible()
  await page.screenshot({ path: path.join(OUT, 'hash-error-desktop.png'), fullPage: true })
})