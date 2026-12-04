import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Zrzuty tabliczki Scale z 2 m i 4 m (E3-10).
 * `$env:CAPTURE_E3_10='1'; npx playwright test e2e/e3-10-handoff.spec.ts`
 * `$env:CAPTURE_E3_10_TAG='before'|'after'` (domyślnie after).
 *
 * Kotwica = cokół Hero (jak shot.scale.finale); tabliczka lokalnie ~(+0.95, 0, 0) względem Hero.
 * Kamera na +Z pulpitu, yaw = exhibit.yaw (patrzy w −Z lokalne).
 */
test('E3-10 handoff: plaque at 2m and 4m', async ({ page }) => {
  test.skip(process.env.CAPTURE_E3_10 !== '1', 'set CAPTURE_E3_10=1 to write docs/handoff/E3-10/*.png')
  const tag = process.env.CAPTURE_E3_10_TAG === 'before' ? 'before' : 'after'
  mkdirSync('docs/handoff/E3-10', { recursive: true })
  await page.goto('/harness.html?quality=high&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })

  const plaque = await page.evaluate(() => {
    const e = window.__museumDebug!.exhibits.find(x => x.type === 'scale-room')
    if (!e) return null
    const heroZ = 9.5
    const plaqueLocalX = 0.8 / 2 + 0.55 // heroSize/2 + 0.55
    const yaw = e.yaw
    const c = Math.cos(yaw)
    const s = Math.sin(yaw)
    // Hero origin w świecie (exhibit.pos + lokalne (0,0,heroZ))
    const hx = e.position[0]! + heroZ * s
    const hz = e.position[2]! + heroZ * c
    // Tabliczka: lokalnie (plaqueLocalX, 0, 0) względem Hero
    const px = hx + plaqueLocalX * c
    const pz = hz - plaqueLocalX * s
    return { px, pz, hx, hz, yaw, plaqueLocalX }
  })
  expect(plaque).not.toBeNull()

  for (const dist of [2, 4] as const) {
    // Kamera przed tabliczką na lokalnym +Z Hero (przód ekspozycji).
    const localX = plaque!.plaqueLocalX
    const localZ = dist
    const c = Math.cos(plaque!.yaw)
    const s = Math.sin(plaque!.yaw)
    const x = plaque!.hx + localX * c + localZ * s
    const z = plaque!.hz - localX * s + localZ * c
    await page.evaluate(
      ([tx, tz, yaw]) => window.__museumDebug!.teleport(tx!, tz!, yaw),
      [x, z, plaque!.yaw],
    )
    await page.waitForTimeout(1400)
    await page.screenshot({
      path: `docs/handoff/E3-10/plaque-${dist}m-${tag}.png`,
      fullPage: false,
    })
  }

  const stats = await page.evaluate(() => window.__museumDebug!.stats())
  expect(stats.triangles).toBeGreaterThan(500)
})
