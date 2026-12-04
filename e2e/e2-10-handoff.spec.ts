import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Zrzuty handoff E2-10 (Scale Room WOW + atrium). Uruchom:
 * `$env:CAPTURE_E2_10='1'; npx playwright test e2e/e2-10-handoff.spec.ts`
 */
test('E2-10 handoff: scale-room + atrium sculpture', async ({ page }) => {
  test.skip(process.env.CAPTURE_E2_10 !== '1', 'set CAPTURE_E2_10=1 to write docs/handoff/E2-10/*.png')
  mkdirSync('docs/handoff/E2-10', { recursive: true })
  await page.goto('/harness.html?quality=medium&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })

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
  await page.screenshot({ path: 'docs/handoff/E2-10/scale-room-wow.png', fullPage: false })

  const atrium = await page.evaluate(() => {
    const room = window.__museumDebug!.rooms.find(r => r.kind === 'atrium')!
    return {
      x: room.bounds.x + room.bounds.width / 2,
      z: room.bounds.z + room.bounds.depth / 2 + 6,
    }
  })
  await page.evaluate(([x, z, yaw]) => window.__museumDebug!.teleport(x!, z!, yaw), [atrium.x, atrium.z, 0])
  await page.waitForTimeout(1400)
  await page.screenshot({ path: 'docs/handoff/E2-10/atrium-sculpture.png', fullPage: false })

  const stats = await page.evaluate(() => window.__museumDebug!.stats())
  expect(stats.triangles).toBeGreaterThan(1000)
})
