import { expect, test, type Page } from '@playwright/test'

/**
 * E3-04: przejście Quick → muzeum → inna sala przy prefers-reduced-motion: reduce.
 * Pilnuje regresji 2226b69 (reducedMotion nie może blokować chodzenia).
 */

async function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

async function enableReducedMotion(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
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

/** Stawia gracza w atrium tuż przed portalem do Hall of Habits, twarzą do drzwi. */
async function placeAtHabitsPortal(page: Page) {
  return page.evaluate(() => {
    const dbg = window.__museumAppDebug!
    const atrium = dbg.rooms.find(r => r.kind === 'atrium')
    const habits = dbg.rooms.find(r => r.kind === 'habits')
    if (!atrium || !habits) throw new Error('brak atrium lub habits w layout')
    const door = dbg.doors.find(
      d =>
        (d.fromRoomId === atrium.id && d.toRoomId === habits.id) ||
        (d.fromRoomId === habits.id && d.toRoomId === atrium.id),
    )
    if (!door) throw new Error('brak drzwi atrium↔habits')

    const doorCx = door.bounds.x + door.bounds.width / 2
    const doorCz = door.bounds.z + door.bounds.depth / 2
    const ax = atrium.bounds.x + atrium.bounds.width / 2
    const az = atrium.bounds.z + atrium.bounds.depth / 2
    const awayX = ax - doorCx
    const awayZ = az - doorCz
    const awayLen = Math.hypot(awayX, awayZ) || 1
    // 1,6 m w głąb atrium od środka portalu — poza kolizją ściany, w zasięgu przejścia
    const startX = doorCx + (awayX / awayLen) * 1.6
    const startZ = doorCz + (awayZ / awayLen) * 1.6
    const yaw = Math.atan2(-(doorCx - startX), -(doorCz - startZ))
    dbg.teleport(startX, startZ, yaw)
    return { startX, startZ, yaw }
  })
}

async function holdForwardUntilRoomLeavesAtrium(page: Page, holdMs = 4_000) {
  await page.keyboard.down('KeyW')
  await page.keyboard.down('ShiftLeft')
  try {
    await expect(page.getByTestId('hud-room-label')).not.toHaveText('Atrium', { timeout: holdMs + 8_000 })
  } finally {
    await page.keyboard.up('ShiftLeft')
    await page.keyboard.up('KeyW')
  }
}

async function dragJoystickForward(page: Page, holdMs = 4_500) {
  const joystick = page.getByTestId('mobile-joystick')
  await expect(joystick).toBeVisible()
  const box = await joystick.boundingBox()
  expect(box).not.toBeNull()
  const startX = box!.x + box!.width / 2
  const startY = box!.y + box!.height / 2
  await page.mouse.move(startX, startY)
  await page.mouse.down()
  await page.mouse.move(startX, startY - 48, { steps: 6 })
  try {
    await expect(page.getByTestId('hud-room-label')).not.toHaveText('Atrium', { timeout: holdMs + 8_000 })
  } finally {
    await page.mouse.up()
  }
}

async function assertReducedMotionApplied(page: Page, via: 'keyboard' | 'tap') {
  if (via === 'keyboard') {
    await page.keyboard.press('Escape')
  } else {
    await page.getByTestId('mobile-menu-button').tap()
  }
  await expect(page.getByTestId('museum-menu')).toBeVisible()
  await expect(page.getByTestId('settings-reduced-motion')).toHaveAttribute('aria-checked', 'true')
  if (via === 'keyboard') {
    await page.getByTestId('menu-resume-btn').click()
  } else {
    await page.getByTestId('menu-resume-btn').tap()
  }
  await expect(page.getByTestId('museum-menu')).toHaveCount(0)
}

test.describe('prefers-reduced-motion: reduce — przejście sal (desktop)', () => {
  test('Quick → atrium → portal WASD do Hall of Habits; mapa M teleport z powrotem i znów dalej', async ({
    page,
  }) => {
    const errors = await collectErrors(page)
    await enableReducedMotion(page)
    await skipQuickToBuilding(page)
    await enterMuseumFromBuilding(page)

    await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium')
    await assertReducedMotionApplied(page, 'keyboard')

    // (1) Ruch klawiaturą przez portal — regresja 2226b69
    await placeAtHabitsPortal(page)
    await page.waitForTimeout(300)
    const before = await page.evaluate(() => {
      const p = window.__museumAppDebug!.player
      return { x: p.x, z: p.z }
    })
    await holdForwardUntilRoomLeavesAtrium(page)
    await expect(page.getByTestId('hud-room-label')).toHaveText('Hall of Habits')
    const afterWalk = await page.evaluate(() => {
      const p = window.__museumAppDebug!.player
      return { x: p.x, z: p.z }
    })
    expect(Math.hypot(afterWalk.x - before.x, afterWalk.z - before.z)).toBeGreaterThan(0.8)

    // Powrót Home → atrium, potem (2) mapa M → teleport
    await page.keyboard.press('Home')
    await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium', { timeout: 10_000 })

    await page.keyboard.press('m')
    await expect(page.getByTestId('museum-map')).toBeVisible()
    await page.getByTestId('map-room-habits').click()
    await expect(page.getByTestId('hud-room-label')).toHaveText('Hall of Habits')

    expect(errors).toEqual([])
  })
})

test.describe('prefers-reduced-motion: reduce — przejście sal (mobile 390×844)', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })

  test('Quick → atrium → joystick przez portal; mapa teleport', async ({ page }) => {
    const errors = await collectErrors(page)
    await enableReducedMotion(page)
    await skipQuickToBuilding(page)
    await enterMuseumFromBuilding(page)

    await expect(page.getByTestId('mobile-controls')).toBeVisible()
    await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium')
    await assertReducedMotionApplied(page, 'tap')

    // (1) Joystick przez portal
    await placeAtHabitsPortal(page)
    await page.waitForTimeout(300)
    const before = await page.evaluate(() => {
      const p = window.__museumAppDebug!.player
      return { x: p.x, z: p.z }
    })
    await dragJoystickForward(page)
    await expect(page.getByTestId('hud-room-label')).toHaveText('Hall of Habits')
    const afterWalk = await page.evaluate(() => {
      const p = window.__museumAppDebug!.player
      return { x: p.x, z: p.z }
    })
    expect(Math.hypot(afterWalk.x - before.x, afterWalk.z - before.z)).toBeGreaterThan(0.8)

    // Reset pozycji (teleport atrium entrance) — Home może nie być na mobile HUD
    await page.evaluate(() => window.__museumAppDebug!.returnToAtrium())
    await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium', { timeout: 10_000 })

    // (2) Mapa → teleport
    await page.getByTestId('mobile-map-button').tap()
    await expect(page.getByTestId('museum-map')).toBeVisible()
    await page.getByTestId('map-room-habits').tap()
    await expect(page.getByTestId('hud-room-label')).toHaveText('Hall of Habits')

    expect(errors).toEqual([])
  })
})
