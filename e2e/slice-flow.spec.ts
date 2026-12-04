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

/** Wypełnia kluczowe pola Quick (nie sam Skip) — title, wiek, sen, kawa, styl. */
async function fillQuickToBuilding(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Build My Museum' }).click()

  // 1 title
  await page.locator('#museum-name').fill('E1-07 Slice Museum')
  await page.getByRole('button', { name: 'Next' }).click()

  // 2 age range 25–34
  await page.getByRole('option', { name: '25–34' }).click()
  await page.getByRole('button', { name: 'Next' }).click()

  // 3 sleep — leave slider / Next (optional)
  await page.getByRole('button', { name: 'Next' }).click()

  // 4 work — Next
  await page.getByRole('button', { name: 'Next' }).click()

  // 5 screen — Next
  await page.getByRole('button', { name: 'Next' }).click()

  // 6 habits — set coffee via first number-ish control if present, else Next
  const coffeeLabel = page.getByText('Coffee', { exact: true })
  if (await coffeeLabel.count()) {
    const habitInput = page.locator('input[type="range"]').first()
    if (await habitInput.count()) {
      await habitInput.fill('2')
    }
  }
  await page.getByRole('button', { name: 'Next' }).click()

  // 7 music/movement
  await page.getByRole('button', { name: 'Next' }).click()

  // 8 travel + interest
  await page.getByRole('option', { name: 'A few times a year' }).click()
  await page.getByRole('button', { name: 'Books' }).click()
  await page.getByRole('button', { name: 'Next' }).click()

  // 9 style → generate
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

async function assertLiveAtriumGeometry(page: Page) {
  await expect(page.getByTestId('museum-empty-canvas')).toHaveCount(0)
  const canvas = page.locator('canvas[data-engine]')
  await expect(canvas).toBeVisible()
  await expect
    .poll(() => page.evaluate(() => window.__museumAppDebug!.stats().triangles), { timeout: 15_000 })
    .toBeGreaterThan(0)
  const triangles = await page.evaluate(() => window.__museumAppDebug!.stats().triangles)
  expect(triangles).not.toBe(0)
}

test('Quick (all skipped) → atrium with live geometry (not EmptyDevCanvas)', async ({ page }) => {
  const errors = await collectErrors(page)
  await skipQuickToBuilding(page)
  await enterMuseumFromBuilding(page)

  await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium')
  await assertLiveAtriumGeometry(page)

  const drawCalls = await page.evaluate(() => window.__museumAppDebug!.stats().drawCalls)
  expect(drawCalls).toBeGreaterThan(5)

  expect(errors).toEqual([])
})

test('Quick (filled answers) → building → atrium with triangles ≠ 0', async ({ page }) => {
  const errors = await collectErrors(page)
  await fillQuickToBuilding(page)
  await enterMuseumFromBuilding(page)

  await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium')
  await assertLiveAtriumGeometry(page)
  await expect
    .poll(() => page.evaluate(() => window.__museumAppDebug!.stats().triangles))
    .toBeGreaterThan(500)

  expect(errors).toEqual([])
})

test('demo profile → museum with real triangles', async ({ page }) => {
  const errors = await collectErrors(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  await enterMuseumFromBuilding(page)
  await assertLiveAtriumGeometry(page)
  await expect
    .poll(() => page.evaluate(() => window.__museumAppDebug!.stats().triangles))
    .toBeGreaterThan(1000)
  // E3-01: demo też na MVP_ROOMS
  await page.keyboard.press('m')
  await expect(page.getByTestId('museum-map')).toBeVisible()
  for (const room of ['atrium', 'time', 'habits', 'digital', 'future', 'scale']) {
    await expect(page.getByTestId(`map-room-${room}`)).toBeVisible()
  }
  await page.getByTestId('map-close-btn').click()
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
  await expect(page.getByTestId('exhibit-origin')).toBeVisible()
  await expect(page.getByText(/where this number comes from/i)).toBeVisible()
  await expect(page.getByText(/calculation details/i)).toBeVisible()
  await expect(page.getByTestId('exhibit-origin')).not.toContainText(/[×÷=]/)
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
  // E3-01: Quick → MVP_ROOMS (6 sal na mapie)
  for (const room of ['atrium', 'time', 'habits', 'digital', 'future', 'scale']) {
    await expect(page.getByTestId(`map-room-${room}`)).toBeVisible()
  }
  await page.getByTestId('map-room-habits').click()
  await expect(page.getByTestId('hud-room-label')).toHaveText('Hall of Habits')

  // Home (DesktopControls) → atrium spawn; HUD room updates via live player
  await page.keyboard.press('Home')
  await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium', { timeout: 10_000 })

  expect(errors).toEqual([])
})

test('Esc opens and closes museum menu', async ({ page }) => {
  const errors = await collectErrors(page)
  await skipQuickToBuilding(page)
  await enterMuseumFromBuilding(page)

  await page.keyboard.press('Escape')
  await expect(page.getByTestId('museum-menu')).toBeVisible()
  await page.getByTestId('menu-resume-btn').click()
  await expect(page.getByTestId('museum-menu')).toHaveCount(0)

  await page.keyboard.press('Escape')
  await expect(page.getByTestId('museum-menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('museum-menu')).toHaveCount(0)

  expect(errors).toEqual([])
})

test('Foto (F) opens photo mode overlay and exits', async ({ page }) => {
  const errors = await collectErrors(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  await enterMuseumFromBuilding(page)
  await assertLiveAtriumGeometry(page)

  await page.keyboard.press('f')
  await expect(page.getByTestId('photo-mode')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('photo-toolbar')).toBeVisible()
  await expect(page.getByTestId('photo-capture-btn')).toBeVisible()
  await expect(page.getByTestId('photo-fov-slider')).toBeVisible()

  await page.getByTestId('photo-exit-btn').click()
  await expect(page.getByTestId('photo-mode')).toHaveCount(0)
  await expect(page.getByTestId('museum-hud')).toBeVisible()

  expect(errors).toEqual([])
})

test('Esc menu toggles reducedMotion; tour Tab still teleports', async ({ page }) => {
  test.setTimeout(120_000) // pod obciążeniem (WebGL) przekraczał 30 s także na bazie
  const errors = await collectErrors(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  await enterMuseumFromBuilding(page)
  await assertLiveAtriumGeometry(page)

  const before = await page.evaluate(() => {
    const p = window.__museumAppDebug!.player
    return { x: p.x, z: p.z }
  })

  await page.keyboard.press('Escape')
  await expect(page.getByTestId('museum-menu')).toBeVisible()
  const toggle = page.getByTestId('settings-reduced-motion')
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  await page.getByTestId('menu-resume-btn').click()
  await expect(page.getByTestId('museum-menu')).toHaveCount(0)

  // Tour bez FPP: Tab → następny eksponat (teleport)
  await page.keyboard.press('Tab')
  await expect
    .poll(async () => {
      const p = await page.evaluate(() => {
        const pl = window.__museumAppDebug!.player
        return { x: pl.x, z: pl.z }
      })
      return Math.hypot(p.x - before.x, p.z - before.z)
    }, { timeout: 10_000 })
    .toBeGreaterThan(0.5)

  expect(errors).toEqual([])
})

test.describe('museum mobile HUD (390×844, hasTouch)', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })

  test('touch museum shows MobileControls; joystick and map/menu do not overlap', async ({ page }) => {
    const errors = await collectErrors(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
    await enterMuseumFromBuilding(page)

    await assertLiveAtriumGeometry(page)
    await expect(page.getByTestId('museum-empty-canvas')).toHaveCount(0)
    // E2-07b + F-06: coarse pointer → MobileControls zamiast desktop HUD
    await expect(page.getByTestId('mobile-controls')).toBeVisible()
    await expect(page.getByTestId('museum-hud')).toHaveCount(0)

    const mapBtn = page.getByTestId('mobile-map-button')
    const menuBtn = page.getByTestId('mobile-menu-button')
    const joystick = page.getByTestId('mobile-joystick')
    await expect(mapBtn).toBeVisible()
    await expect(menuBtn).toBeVisible()
    await expect(joystick).toBeVisible()

    const mapBox = await mapBtn.boundingBox()
    const menuBox = await menuBtn.boundingBox()
    const joyBox = await joystick.boundingBox()
    expect(mapBox).not.toBeNull()
    expect(menuBox).not.toBeNull()
    expect(joyBox).not.toBeNull()
    expect(mapBox!.width).toBeGreaterThanOrEqual(44)
    expect(mapBox!.height).toBeGreaterThanOrEqual(44)
    expect(menuBox!.width).toBeGreaterThanOrEqual(44)
    expect(menuBox!.height).toBeGreaterThanOrEqual(44)
    // Map/Menu (góra) nie nachodzą na joystick (dół-lewo)
    expect(mapBox!.y + mapBox!.height).toBeLessThan(joyBox!.y)
    expect(menuBox!.y + menuBox!.height).toBeLessThan(joyBox!.y)

    await mapBtn.tap()
    await expect(page.getByTestId('museum-map')).toBeVisible()
    await page.getByTestId('map-close-btn').click()
    await expect(page.getByTestId('museum-map')).toHaveCount(0)

    // Menu → reducedMotion toggle (smoke a11y na mobile)
    await menuBtn.tap()
    await expect(page.getByTestId('museum-menu')).toBeVisible()
    await page.getByTestId('settings-reduced-motion').tap()
    await expect(page.getByTestId('settings-reduced-motion')).toHaveAttribute('aria-checked', 'true')
    await page.getByTestId('menu-resume-btn').tap()
    await expect(page.getByTestId('museum-menu')).toHaveCount(0)
    await expect(page.getByTestId('mobile-controls')).toBeVisible()

    expect(errors).toEqual([])
  })
})
