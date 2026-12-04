import { expect, test, type Page } from '@playwright/test'

const PLAYER_RADIUS = 0.45

async function openHarness(page: Page, errors: string[]) {
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/harness.html?quality=low')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })
}

const player = (page: Page) => page.evaluate(() => window.__museumDebug!.player)

test('harness loads the generated museum on a live WebGL canvas without console errors', async ({ page }) => {
  const errors: string[] = []
  await openHarness(page, errors)

  const canvas = page.locator('canvas[data-engine]')
  await expect(canvas).toBeVisible()
  const webgl = await page.evaluate(() => {
    const el = document.querySelector('canvas[data-engine]') as HTMLCanvasElement | null
    const gl = el?.getContext('webgl2') ?? null
    return { hasContext: gl !== null, lost: gl?.isContextLost() ?? true, width: el?.width ?? 0, height: el?.height ?? 0 }
  })
  expect(webgl.hasContext).toBe(true)
  expect(webgl.lost).toBe(false)
  expect(webgl.width).toBeGreaterThan(0)

  await page.waitForTimeout(500) // kilka klatek
  const stats = await page.evaluate(() => window.__museumDebug!.stats())
  expect(stats.drawCalls).toBeGreaterThan(0)
  expect(stats.triangles).toBeGreaterThan(0)
  const rooms = await page.evaluate(() => window.__museumDebug!.rooms.map(r => r.kind))
  expect(rooms).toContain('atrium')
  expect(errors).toEqual([])
})

test('holding W for ~1 s moves the camera; releasing stops it', async ({ page }) => {
  const errors: string[] = []
  await openHarness(page, errors)
  const atrium = await page.evaluate(() => window.__museumDebug!.rooms.find(r => r.kind === 'atrium')!.bounds)
  await page.evaluate(([x, z]) => window.__museumDebug!.teleport(x!, z!, 0), [atrium.x + 4, atrium.z + atrium.depth - 4]) // wolny róg atrium, z dala od rzeźby i drzwi
  const before = await player(page)
  await page.waitForTimeout(500)
  await page.keyboard.down('KeyW')
  await page.waitForTimeout(1200)
  await page.keyboard.up('KeyW')
  const after = await player(page)
  const moved = Math.hypot(after.x - before.x, after.z - before.z)
  expect(moved).toBeGreaterThan(0.5) // marsz ≈ 2.5 m/s; margines na wolne klatki w software GL
  expect(after.z).toBeLessThan(before.z) // yaw 0 = północ (−Z)

  await page.waitForTimeout(300)
  const settled = await player(page)
  expect(settled.z).toBeCloseTo(after.z, 1)
  expect(errors).toEqual([])
})

test('walking into a wall does not cross it', async ({ page }) => {
  const errors: string[] = []
  await openHarness(page, errors)
  const atrium = await page.evaluate(() => window.__museumDebug!.rooms.find(r => r.kind === 'atrium')!.bounds)
  // przy zachodniej ścianie atrium, z dala od drzwi (środek ściany), patrząc na zachód (yaw +π/2 = w lewo od północy)
  await page.evaluate(([x, z]) => window.__museumDebug!.teleport(x!, z!, Math.PI / 2), [atrium.x + 1.5, atrium.z + atrium.depth - 3])

  await page.keyboard.down('KeyW')
  await page.keyboard.down('ShiftLeft')
  await page.waitForTimeout(2500)
  await page.keyboard.up('ShiftLeft')
  await page.keyboard.up('KeyW')

  const after = await player(page)
  expect(after.x).toBeGreaterThanOrEqual(atrium.x + PLAYER_RADIUS - 0.02) // nie wnika w ścianę
  expect(after.x).toBeLessThan(atrium.x + 1.5) // ale ruszyliśmy się w jej stronę
  expect(errors).toEqual([])
})

test('Home returns to the atrium spawn; focus loss clears held keys', async ({ page }) => {
  const errors: string[] = []
  await openHarness(page, errors)
  const spawn = await player(page)
  await page.evaluate(() => window.__museumDebug!.teleport(8, 8, 1))
  await page.keyboard.press('Home')
  await page.waitForTimeout(200)
  const home = await player(page)
  expect(home.x).toBeCloseTo(spawn.x, 1)
  expect(home.z).toBeCloseTo(spawn.z, 1)

  await page.keyboard.down('KeyW')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  const before = await player(page)
  await page.waitForTimeout(500)
  const after = await player(page)
  expect(Math.hypot(after.x - before.x, after.z - before.z)).toBeLessThan(0.3) // wejście wyzerowane po utracie fokusu
  await page.keyboard.up('KeyW')
  expect(errors).toEqual([])
})

test('profile without data for a room (senior, empty Digital) still renders cleanly', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/harness.html?quality=low&profile=example-senior')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })
  expect(await page.evaluate(() => window.__museumDebug!.profileId)).toBe('example-senior')
  const digital = await page.evaluate(() => window.__museumDebug!.rooms.find(r => r.kind === 'digital')!)
  const hasExhibits = await page.evaluate(id => window.__museumDebug!.exhibits.some(e => e.roomId === id), digital.id)
  expect(hasExhibits).toBe(false)
  await page.evaluate(([x, z]) => window.__museumDebug!.teleport(x!, z!, 0), [digital.bounds.x + digital.bounds.width / 2, digital.bounds.z + digital.bounds.depth - 1.5])
  await page.waitForTimeout(1000)
  const stats = await page.evaluate(() => window.__museumDebug!.stats())
  expect(stats.drawCalls).toBeGreaterThan(0)
  expect(errors).toEqual([])
})
