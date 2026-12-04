import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Zrzuty handoff F-15 (sufit/materiały/Scale steps). Uruchom:
 * `$env:CAPTURE_F_15='1'; npx playwright test e2e/f-15-handoff.spec.ts`
 */
test('F-15 handoff: atrium materials + scale steps backdrop', async ({ page }) => {
  test.setTimeout(90_000)
  test.skip(process.env.CAPTURE_F_15 !== '1', 'set CAPTURE_F_15=1 to write docs/handoff/F-15/*.png')
  mkdirSync('docs/handoff/F-15', { recursive: true })
  await page.goto('/harness.html?quality=high&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })

  const atrium = await page.evaluate(() => {
    const room = window.__museumDebug!.rooms.find(r => r.kind === 'atrium')!
    return {
      x: room.bounds.x + room.bounds.width / 2,
      z: room.bounds.z + room.bounds.depth / 2 + 6,
    }
  })
  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y), [atrium.x, atrium.z, 0])
  await page.waitForTimeout(1600)
  await page.screenshot({ path: 'docs/handoff/F-15/atrium-after.png', fullPage: false })

  const scale = await page.evaluate(() => {
    const e = window.__museumDebug!.exhibits.find(x => x.type === 'scale-room')
    return e ?? null
  })
  expect(scale).not.toBeNull()

  const standDist = 7.4
  const yaw = scale!.yaw
  const standX = scale!.position[0]! + standDist * Math.sin(yaw)
  const standZ = scale!.position[2]! + standDist * Math.cos(yaw)
  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y), [standX, standZ, yaw])
  await page.waitForTimeout(1200)

  const selected = await page.evaluate(() => {
    const api = window.__scaleRoom
    if (!api) return null
    if (api.activities.includes('steps')) {
      api.selectActivity('steps')
      return 'steps'
    }
    return api.activity
  })
  expect(selected).toBeTruthy()
  if (selected === 'steps') {
    await page.waitForFunction(() => window.__scaleRoom?.activity === 'steps', null, { timeout: 5_000 })
  }
  await page.waitForTimeout(1400)
  await page.screenshot({ path: 'docs/handoff/F-15/scale-steps-after.png', fullPage: false })

  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y), [standX, standZ, yaw])
  await page.waitForTimeout(400)
  await page.screenshot({ path: 'docs/handoff/F-15/scale-room-backdrop.png', fullPage: false })

  const stats = await page.evaluate(() => window.__museumDebug!.stats())
  expect(stats.triangles).toBeGreaterThan(1000)
})
