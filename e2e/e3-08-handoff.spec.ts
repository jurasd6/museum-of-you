import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Zrzuty handoff E3-08 (korekta jasności + P1 tekstury/detal). Eksponat w kadrze:
 * stanowisko = e.position + dist·(sin yaw, cos yaw), yaw = e.yaw.
 * `$env:CAPTURE_E3_08='1'; npx playwright test e2e/e3-08-handoff.spec.ts`
 */
test('E3-08 handoff: atrium, scale, future, nawyki', async ({ page }) => {
  test.skip(process.env.CAPTURE_E3_08 !== '1', 'set CAPTURE_E3_08=1 to write docs/handoff/E3-08/*.png')
  test.setTimeout(120_000)
  mkdirSync('docs/handoff/E3-08', { recursive: true })
  await page.goto('/harness.html?quality=high&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })

  const atrium = await page.evaluate(() => {
    const room = window.__museumDebug!.rooms.find(r => r.kind === 'atrium')!
    return { x: room.bounds.x + room.bounds.width / 2, z: room.bounds.z + room.bounds.depth / 2 + 6 }
  })
  await page.evaluate(([x, z, yaw]) => window.__museumDebug!.teleport(x!, z!, yaw), [atrium.x, atrium.z, 0])
  await page.waitForTimeout(1400)
  await page.screenshot({ path: 'docs/handoff/E3-08/atrium-after.png' })

  const shots: [string, string, number][] = [
    ['scale-room', 'scale-after', 7.4],
    ['future-scenario', 'future-after', 4.6],
    ['object-stack', 'habits-stack-after', 4.6],
    ['object-wall', 'habits-wall-after', 4.6],
  ]
  for (const [type, name, dist] of shots) {
    const e = await page.evaluate(t => window.__museumDebug!.exhibits.find(x => x.type === t) ?? null, type)
    if (!e) continue
    const yaw = e.yaw
    await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y!), [
      e.position[0]! + dist * Math.sin(yaw), e.position[2]! + dist * Math.cos(yaw), yaw,
    ])
    await page.waitForTimeout(1400)
    await page.screenshot({ path: `docs/handoff/E3-08/${name}.png` })
  }
  const stats = await page.evaluate(() => window.__museumDebug!.stats())
  expect(stats.triangles).toBeGreaterThan(1000)
})
