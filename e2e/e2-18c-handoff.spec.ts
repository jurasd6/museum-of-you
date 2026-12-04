import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Zrzuty handoff E2-18c (Scale Room + atrium po §6 PBR/światłach). Uruchom:
 * `$env:CAPTURE_E2_18C='1'; npx playwright test e2e/e2-18c-handoff.spec.ts`
 *
 * Kadr Scale: stój lokalnie na +Z pedestalu (jak shot.scale.finale), yaw = exhibit.yaw
 * (patrzysz w −Z lokalne). Stary teleport `z+7.2` + `Math.PI` psuje się przy yaw ≠ 0.
 */
test('E2-18c handoff: scale-room hero + transform + atrium sculpture', async ({ page }) => {
  test.setTimeout(90_000)
  test.skip(process.env.CAPTURE_E2_18C !== '1', 'set CAPTURE_E2_18C=1 to write docs/handoff/E2-18c/*.png')
  mkdirSync('docs/handoff/E2-18c', { recursive: true })
  await page.goto('/harness.html?quality=high&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })

  const scale = await page.evaluate(() => {
    const e = window.__museumDebug!.exhibits.find(x => x.type === 'scale-room')
    return e ?? null
  })
  expect(scale).not.toBeNull()

  // Lokalny offset (0, 0, 7.4) jak shot.scale.finale.16x9 → świat przy yaw ekspozycji.
  const standDist = 7.4
  const yaw = scale!.yaw
  const standX = scale!.position[0]! + standDist * Math.sin(yaw)
  const standZ = scale!.position[2]! + standDist * Math.cos(yaw)
  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y), [standX, standZ, yaw])
  await page.waitForTimeout(2000)
  await page.screenshot({ path: 'docs/handoff/E2-18c/scale-room-hero.png', fullPage: false })

  // Wyraźnie inny nawyk (nie następny na liście) → inna geometria Hero/matrycy.
  const transformed = await page.evaluate(() => {
    const api = window.__scaleRoom
    if (!api || api.activities.length < 2) return false
    // Unikaj coffee/tea gdy hero i tak wygląda jak kubki (fallback geometrii steps).
    const preferred = ['water', 'reading-pages', 'sleep', 'screen', 'music']
    const next = preferred.find(a => api.activities.includes(a) && a !== api.activity)
      ?? api.activities.find(a => a !== api.activity)
    if (!next) return false
    api.selectActivity(next)
    return next
  })
  expect(transformed).toBeTruthy()
  await page.waitForFunction(
    (want) => window.__scaleRoom?.activity === want,
    transformed,
    { timeout: 5_000 },
  )
  await page.waitForTimeout(1200)
  await page.screenshot({ path: 'docs/handoff/E2-18c/scale-room-transformed.png', fullPage: false })

  const atrium = await page.evaluate(() => {
    const room = window.__museumDebug!.rooms.find(r => r.kind === 'atrium')!
    return {
      x: room.bounds.x + room.bounds.width / 2,
      z: room.bounds.z + room.bounds.depth / 2 + 6,
    }
  })
  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y), [atrium.x, atrium.z, 0])
  await page.waitForTimeout(1600)
  await page.screenshot({ path: 'docs/handoff/E2-18c/atrium-sculpture.png', fullPage: false })

  const stats = await page.evaluate(() => window.__museumDebug!.stats())
  expect(stats.triangles).toBeGreaterThan(1000)
})
