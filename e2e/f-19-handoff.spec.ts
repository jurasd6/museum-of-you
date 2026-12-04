import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Zrzuty handoff F-19 (contact shadow, oprawa vs świetlik, ślad stopy w Future).
 * `$env:CAPTURE_F_19='1'; npx playwright test e2e/f-19-handoff.spec.ts`
 */
test('F-19 handoff: atrium + future', async ({ page }) => {
  test.skip(process.env.CAPTURE_F_19 !== '1', 'set CAPTURE_F_19=1 to write docs/handoff/F-19/*.png')
  test.setTimeout(120_000)
  mkdirSync('docs/handoff/F-19', { recursive: true })
  await page.goto('/harness.html?quality=high&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })

  const atrium = await page.evaluate(() => {
    const room = window.__museumDebug!.rooms.find(r => r.kind === 'atrium')!
    return { x: room.bounds.x + room.bounds.width / 2, z: room.bounds.z + room.bounds.depth / 2 + 6 }
  })
  await page.evaluate(([x, z, yaw]) => window.__museumDebug!.teleport(x!, z!, yaw), [atrium.x, atrium.z, 0])
  await page.waitForTimeout(1400)
  await page.screenshot({ path: 'docs/handoff/F-19/atrium-after.png' })

  const e = await page.evaluate(() => window.__museumDebug!.exhibits.find(x => x.type === 'future-scenario') ?? null)
  expect(e).not.toBeNull()
  const dist = 3.6
  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y!), [
    e!.position[0]! + dist * Math.sin(e!.yaw), e!.position[2]! + dist * Math.cos(e!.yaw), e!.yaw,
  ])
  await page.waitForTimeout(1400)
  await page.screenshot({ path: 'docs/handoff/F-19/future-after.png' })
})
