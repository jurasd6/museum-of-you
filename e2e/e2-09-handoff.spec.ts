import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Zrzuty handoff E2-09 (Scale Room + Habity). Uruchom:
 * `$env:CAPTURE_E2_09='1'; npx playwright test e2e/e2-09-handoff.spec.ts`
 */
test('E2-09 handoff screenshots: scale-room + object-wall', async ({ page }) => {
  test.skip(process.env.CAPTURE_E2_09 !== '1', 'set CAPTURE_E2_09=1 to write docs/handoff/E2-09/*.png')
  mkdirSync('docs/handoff/E2-09', { recursive: true })
  await page.goto('/harness.html?quality=low&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })

  const scale = await page.evaluate(() => {
    const e = window.__museumDebug!.exhibits.find(x => x.type === 'scale-room')
    return e ?? null
  })
  expect(scale).not.toBeNull()
  await page.evaluate(([x, z, yaw]) => window.__museumDebug!.teleport(x!, z!, yaw), [
    scale!.position[0],
    scale!.position[2]! + 6.5,
    Math.PI,
  ])
  await page.waitForTimeout(1200)
  await page.screenshot({ path: 'docs/handoff/E2-09/scale-room.png', fullPage: false })

  const wall = await page.evaluate(() => {
    const e = window.__museumDebug!.exhibits.find(x => x.type === 'object-wall')
    return e ?? null
  })
  expect(wall).not.toBeNull()
  await page.evaluate(([x, z, yaw]) => window.__museumDebug!.teleport(x!, z!, yaw), [
    wall!.position[0],
    wall!.position[2]! + 3.2,
    Math.PI,
  ])
  await page.waitForTimeout(1200)
  await page.screenshot({ path: 'docs/handoff/E2-09/habits-object-wall.png', fullPage: false })

  const stats = await page.evaluate(() => window.__museumDebug!.stats())
  expect(stats.triangles).toBeGreaterThan(1000)
})
