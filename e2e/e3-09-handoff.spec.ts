import { expect, test } from '@playwright/test'
import { copyFileSync, mkdirSync, existsSync } from 'node:fs'

/**
 * Zrzuty handoff E3-09 (contact shadows przed/po).
 * `$env:CAPTURE_E3_09='1'; npx playwright test e2e/e3-09-handoff.spec.ts`
 * `before` kopiowane z E3-03 atrium-before gdy brak lokalnego.
 */
test('E3-09 handoff: atrium + scale contact shadows', async ({ page }) => {
  test.skip(process.env.CAPTURE_E3_09 !== '1', 'set CAPTURE_E3_09=1 to write docs/handoff/E3-09/*.png')
  mkdirSync('docs/handoff/E3-09', { recursive: true })

  const beforeSrc = 'docs/handoff/E3-03/atrium-before.png'
  if (existsSync(beforeSrc) && !existsSync('docs/handoff/E3-09/atrium-before.png')) {
    copyFileSync(beforeSrc, 'docs/handoff/E3-09/atrium-before.png')
  }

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
  await page.waitForTimeout(1600)
  await page.screenshot({ path: 'docs/handoff/E3-09/atrium-after.png', fullPage: false })

  const scale = await page.evaluate(() => {
    const e = window.__museumDebug!.exhibits.find(x => x.type === 'scale-room')
    return e ?? null
  })
  expect(scale).not.toBeNull()
  // Jak E2-18c: lokalny +Z przed Hero, yaw ekspozycji (nie Math.PI na z+7.2).
  const standDist = 7.4
  const yaw = scale!.yaw
  const standX = scale!.position[0]! + standDist * Math.sin(yaw)
  const standZ = scale!.position[2]! + standDist * Math.cos(yaw)
  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y), [standX, standZ, yaw])
  await page.waitForTimeout(2000)
  await page.screenshot({ path: 'docs/handoff/E3-09/scale-hero-after.png', fullPage: false })

  const stats = await page.evaluate(() => window.__museumDebug!.stats())
  expect(stats.triangles).toBeGreaterThan(1000)
})
