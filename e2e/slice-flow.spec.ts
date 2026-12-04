import { expect, test, type Page } from '@playwright/test'

async function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

async function skipQuickToBuilding(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Build My Museum' }).click()
  for (let step = 1; step <= 8; step++) {
    await page.getByRole('button', { name: step % 2 === 0 ? 'Skip' : 'Next' }).click()
  }
  await page.getByRole('button', { name: 'Generate My Museum' }).click()
  await expect(page.getByRole('heading', { name: 'Building your museum' })).toBeVisible()
}

async function enterMuseumFromBuilding(page: Page) {
  const enter = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enter).toBeEnabled({ timeout: 20_000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60_000 })
  await page.waitForTimeout(800)
}

test('Quick (all skipped) → museum renders 3D geometry in the app', async ({ page }) => {
  const errors = await collectErrors(page)
  await skipQuickToBuilding(page)
  await enterMuseumFromBuilding(page)

  const canvas = page.locator('canvas[data-engine]')
  await expect(canvas).toBeVisible()

  await expect
    .poll(() => page.evaluate(() => window.__museumAppDebug!.stats().triangles), { timeout: 15_000 })
    .toBeGreaterThan(500)

  const drawCalls = await page.evaluate(() => window.__museumAppDebug!.stats().drawCalls)
  expect(drawCalls).toBeGreaterThan(5)

  expect(errors).toEqual([])
})

test('demo profile → museum with real triangles', async ({ page }) => {
  const errors = await collectErrors(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  await enterMuseumFromBuilding(page)
  await expect
    .poll(() => page.evaluate(() => window.__museumAppDebug!.stats().triangles))
    .toBeGreaterThan(1000)
  if (process.env.SCREENSHOT_HANDOFF) {
    await page.screenshot({ path: 'docs/handoff/E1-06/app-demo-museum.png', fullPage: false })
  }
  expect(errors).toEqual([])
})

test('demo museum → inspect coffee exhibit panel (EN) shows value and method', async ({ page }) => {
  const errors = await collectErrors(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  await enterMuseumFromBuilding(page)

  const coffeeId = await page.evaluate(() =>
    window.__museumAppDebug!.exhibitIds.find(id => id.includes('coffee')) ?? null,
  )
  expect(coffeeId).toBeTruthy()
  await page.evaluate(id => window.__museumAppDebug!.inspect(id!), coffeeId)

  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/calculation method/i)).toBeVisible()
  await expect(page.locator('.font-mono-data').first()).toBeVisible()

  expect(errors).toEqual([])
})

test('map teleport to Hall of Habits and Home returns to Atrium', async ({ page }) => {
  const errors = await collectErrors(page)
  await skipQuickToBuilding(page)
  await enterMuseumFromBuilding(page)

  await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium')

  await page.keyboard.press('m')
  await expect(page.getByTestId('museum-map')).toBeVisible()
  await page.getByTestId('map-room-habits').click()
  await expect(page.getByTestId('hud-room-label')).toHaveText('Hall of Habits')

  await page.keyboard.press('Escape')
  await page.getByTestId('menu-atrium-btn').click()
  await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium')

  expect(errors).toEqual([])
})