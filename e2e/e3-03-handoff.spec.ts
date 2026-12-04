import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Zrzuty handoff E3-03 P0 (atrium totem, Scale półki, Future sylwetki).
 * `$env:CAPTURE_E3_03='1'; npx playwright test e2e/e3-03-handoff.spec.ts`
 */
test('E3-03 handoff: atrium + scale + future', async ({ page }) => {
  test.skip(process.env.CAPTURE_E3_03 !== '1', 'set CAPTURE_E3_03=1 to write docs/handoff/E3-03/*.png')
  mkdirSync('docs/handoff/E3-03', { recursive: true })
  await page.goto('/harness.html?quality=medium&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })

  const atrium = await page.evaluate(() => {
    const room = window.__museumDebug!.rooms.find(r => r.kind === 'atrium')!
    return {
      x: room.bounds.x + room.bounds.width / 2,
      z: room.bounds.z + room.bounds.depth / 2 + 6,
    }
  })
  await page.evaluate(([x, z, yaw]) => window.__museumDebug!.teleport(x!, z!, yaw), [atrium.x, atrium.z, 0])
  await page.waitForTimeout(1400)
  await page.screenshot({ path: 'docs/handoff/E3-03/atrium-totem-after.png', fullPage: false })

  const scale = await page.evaluate(() => {
    const e = window.__museumDebug!.exhibits.find(x => x.type === 'scale-room')
    return e ?? null
  })
  expect(scale).not.toBeNull()
  await page.evaluate(([x, z, yaw]) => window.__museumDebug!.teleport(x!, z!, yaw), [
    scale!.position[0],
    scale!.position[2]! + 7.2,
    Math.PI,
  ])
  await page.waitForTimeout(1400)
  await page.screenshot({ path: 'docs/handoff/E3-03/scale-shelves-after.png', fullPage: false })

  const future = await page.evaluate(() => {
    const e = window.__museumDebug!.exhibits.find(x => x.type === 'future-scenario')
    return e ?? null
  })
  expect(future).not.toBeNull()
  await page.evaluate(([x, z, yaw]) => window.__museumDebug!.teleport(x!, z!, yaw), [
    future!.position[0],
    future!.position[2]! + 3.2,
    Math.PI,
  ])
  await page.waitForTimeout(1400)
  await page.screenshot({ path: 'docs/handoff/E3-03/future-silhouettes-after.png', fullPage: false })

  const stats = await page.evaluate(() => window.__museumDebug!.stats())
  expect(stats.triangles).toBeGreaterThan(1000)
})
