/**
 * E3-07 cz.2 — private Quick → share/guest → zapis/edycja seed → mobile → hash error.
 * Zrzuty do docs/reviews/E3-07/.
 */
import { expect, test, type Page } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = path.join(process.cwd(), 'docs', 'reviews', 'E3-07')

async function shot(page: Page, name: string) {
  const file = path.join(OUT, `${name}.png`)
  try {
    await page.screenshot({ path: file, fullPage: false, timeout: 15_000 })
  } catch (err) {
    fs.writeFileSync(
      path.join(OUT, `${name}.shot-error.txt`),
      String(err instanceof Error ? err.message : err),
    )
    return `docs/reviews/E3-07/${name}.shot-error.txt`
  }
  return `docs/reviews/E3-07/${name}.png`
}

async function enterMuseum(page: Page) {
  const enter = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enter).toBeEnabled({ timeout: 20_000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60_000 })
  await page.waitForTimeout(400)
}

async function openMenu(page: Page) {
  if ((await page.getByTestId('museum-menu').count()) === 0) await page.keyboard.press('Escape')
  await expect(page.getByTestId('museum-menu')).toBeVisible({ timeout: 10_000 })
}

async function fillQuick(page: Page, name: string) {
  await page.getByRole('button', { name: 'Build My Museum' }).click()
  await page.locator('#museum-name').fill(name)
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('option', { name: '25–34' }).click()
  for (let step = 2; step <= 5; step++) await page.getByRole('button', { name: 'Next' }).click()
  const coffee = page.getByLabel(/Coffee/i)
  if (await coffee.count()) await coffee.check()
  for (let step = 6; step <= 8; step++) await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Generate My Museum' }).click()
  await expect(page.getByRole('heading', { name: 'Building your museum' })).toBeVisible()
}

test.describe.configure({ mode: 'serial' })

test('E3-07 part2 private share/save/edit', async ({ page, context }) => {
  test.setTimeout(240_000)
  fs.mkdirSync(OUT, { recursive: true })
  await page.setViewportSize({ width: 1280, height: 720 })

  await page.goto('/')
  await fillQuick(page, 'E3-07 Review Museum')
  await enterMuseum(page)
  // Force Low quality to reduce GPU pressure
  await openMenu(page)
  await page.getByTestId('settings-quality-low').click()
  await page.getByTestId('menu-resume-btn').click()

  const privateSeed = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)
  await shot(page, '03-quick-private')

  await openMenu(page)
  await page.getByTestId('menu-share-btn').click()
  await expect(page.getByTestId('share-d014-warning')).toBeVisible()
  await shot(page, '17-share-d014')
  if (await page.getByTestId('share-room-habits').count()) await page.getByTestId('share-room-habits').check()
  const coffeeStat = page.getByTestId('share-stat-coffee.total')
  if (await coffeeStat.count()) await coffeeStat.check()
  await page.getByTestId('share-copy-btn').click()
  const shareUrl = await page.getByTestId('share-generated-url').inputValue()
  expect(shareUrl).toContain('#m=0.2.')
  fs.writeFileSync(path.join(OUT, 'share-url.txt'), shareUrl)
  await page.keyboard.press('Escape')

  const guest = await context.newPage()
  await guest.setViewportSize({ width: 1024, height: 640 })
  await guest.goto(shareUrl)
  await expect(guest.getByTestId('hud-guest-badge')).toBeVisible({ timeout: 60_000 })
  // Pause rendering a bit then shot
  await guest.waitForTimeout(1000)
  const guestShot = await shot(guest, '17-guest-museum')
  await guest.keyboard.press('Escape')
  await expect(guest.getByTestId('menu-guest-notice')).toBeVisible()
  await guest.close()

  await page.reload()
  await expect(page.getByTestId('saved-museums-list')).toContainText('E3-07 Review Museum', {
    timeout: 20_000,
  })
  await shot(page, '14-saved-museums')
  await page.getByRole('button', { name: 'Open' }).first().click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60_000 })
  const seedAfterReload = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)

  await openMenu(page)
  await page.getByTestId('menu-edit-btn').click()
  await expect(page.locator('#museum-name')).toBeVisible({ timeout: 15_000 })
  await page.locator('#museum-name').fill('E3-07 Review Museum Edited')
  for (let i = 0; i < 14; i++) {
    const gen = page.getByRole('button', { name: 'Generate My Museum' })
    if (await gen.isVisible().catch(() => false)) {
      await gen.click()
      break
    }
    const next = page.getByRole('button', { name: 'Next' })
    if (await next.isVisible().catch(() => false)) await next.click()
    else break
  }
  await enterMuseum(page)
  const seedAfterEdit = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)
  await shot(page, '15-edit-seed')

  await page.goto('/#m=0.1.corrupted_fragment!!!')
  await expect(page.getByTestId('hash-error-banner')).toBeVisible()
  await shot(page, 'security-hash-error')

  fs.writeFileSync(
    path.join(OUT, 'part2-results.json'),
    JSON.stringify(
      {
        privateSeed,
        seedAfterReload,
        seedAfterEdit,
        seedPreservedReload: seedAfterReload === privateSeed,
        seedPreservedEdit: seedAfterEdit === privateSeed,
        guestShot,
        shareUrlPrefix: shareUrl.slice(0, 80),
      },
      null,
      2,
    ),
  )

  expect(seedAfterReload).toBe(privateSeed)
  expect(seedAfterEdit).toBe(privateSeed)
})

test('E3-07 part2 mobile reducedMotion', async ({ page }) => {
  test.setTimeout(120_000)
  fs.mkdirSync(OUT, { recursive: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await shot(page, 'mobile-01-landing')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  await enterMuseum(page)
  await openMenu(page)
  await page.getByTestId('settings-quality-low').click()
  await page.getByTestId('menu-resume-btn').click()
  await shot(page, 'mobile-02-museum')
  const hasMobile = (await page.getByTestId('mobile-controls').count()) > 0
  if (hasMobile) await page.getByTestId('mobile-map-button').tap()
  else await page.getByTestId('hud-map-btn').click()
  await expect(page.getByTestId('museum-map')).toBeVisible()
  for (const kind of ['atrium', 'time', 'habits', 'digital', 'future', 'scale']) {
    await expect(page.getByTestId(`map-room-${kind}`)).toBeVisible()
  }
  await page.getByTestId('map-room-habits').click()
  await shot(page, 'mobile-03-habits-reduced')
  fs.writeFileSync(
    path.join(OUT, 'mobile-notes.json'),
    JSON.stringify({ hasMobile, reducedMotion: true }, null, 2),
  )
})
