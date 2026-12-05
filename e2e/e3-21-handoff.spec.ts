import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Kadry E3-21 (W-3 lampy, D-4 Ściana dni, Scale: cokół Hero i kiosk) — harness, profil example-full, High, 1600×900.
 * Eksponat: e.position + dist·(sin yaw, cos yaw), widok yaw = e.yaw, oko 1,7 m.
 * `$env:CAPTURE_E3_21='after'; npx playwright test e2e/e3-21-handoff.spec.ts` (lub 'before').
 */
const TAG = process.env.CAPTURE_E3_21 ?? ''
const SHOT = process.env.CAPTURE_E3_21_SHOT
const OUT = 'docs/handoff/E3-21'

async function settle(page: Page) {
  await page.waitForTimeout(1300)
}

/** Eksponat danego typu (opcjonalnie w sali danego rodzaju) z odległości zwiedzania. */
async function standAt(page: Page, type: string, dist: number, roomKind?: string) {
  const e = await page.evaluate(([t, k]) => {
    const d = window.__museumDebug!
    const ids = k ? new Set(d.rooms.filter(r => r.kind === k).map(r => r.id)) : null
    return d.exhibits.find(x => x.type === t && (!ids || ids.has(x.roomId))) ?? null
  }, [type, roomKind ?? ''] as const)
  if (!e) return false
  for (const [front, side] of [[dist, 0], [dist, 1], [dist, -1], [dist + 1, 0], [dist - 1, 0]] as const) {
    const dx = front * Math.sin(e.yaw) + side * Math.cos(e.yaw)
    const dz = front * Math.cos(e.yaw) - side * Math.sin(e.yaw)
    const pose = [e.position[0]! + dx, e.position[2]! + dz, e.yaw + Math.atan2(side, front)] as const
    await page.evaluate(([x, z, yaw]) => window.__museumDebug!.teleport(x, z, yaw), pose)
    await settle(page)
    const { x, z, yaw } = await page.evaluate(() => window.__museumDebug!.player)
    if (x === pose[0] && z === pose[1] && yaw === pose[2]) return true
  }
  return false
}

test('E3-21 handoff: lampy, Ściana dni, Scale (cokół Hero, kiosk)', async ({ page }) => {
  test.skip(TAG !== 'before' && TAG !== 'after', 'set CAPTURE_E3_21=before|after')
  test.setTimeout(300_000)
  mkdirSync(OUT, { recursive: true })
  await page.setViewportSize({ width: 1600, height: 900 })
  await page.goto('/harness.html?quality=high&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })

  for (const [type, dist, kind, name] of [
    ['wall-of-days', 2.8, '', 'wall-of-days-2.8m'],
    ['hourglass', 4.0, '', 'time-hourglass'],
    ['week-168', 4.0, '', 'time-week-168'],
    ['cinema-screen', 5.0, '', 'digital-cinema'],
    ['spatial-chart', 4.0, '', 'digital-spatial-chart'],
    ['object-stack', 4.0, '', 'habits-object-stack'],
    ['future-scenario', 4.5, '', 'future-scenario'],
    ['method-kiosk', 2.6, 'scale', 'scale-kiosk'],
    ['scale-room', 9.5 + 3.2, '', 'scale-hero-from-3.2m'],
    ['scale-room', 12, '', 'scale-room-12m'],
  ] as const) {
    if (SHOT && !name.startsWith(SHOT)) continue
    expect(await standAt(page, type, dist, kind || undefined), `${type}`).toBe(true)
    await page.screenshot({ path: `${OUT}/${name}-${TAG}.png` })
  }
})

async function enterDemo(page: Page, locale: 'en' | 'pl') {
  await page.goto('/')
  if (locale === 'pl') await page.getByRole('button', { name: 'PL', exact: true }).first().click()
  await page.getByRole('button', { name: locale === 'pl' ? /demonstracyjne|demo/i : 'Explore a Demo Museum' }).click()
  await page.getByRole('button', { name: locale === 'pl' ? /Wejdź do muzeum/i : 'Enter Museum' }).click({ timeout: 30_000 })
  await page.waitForFunction(() => window.__museumAppDebug?.ready, null, { timeout: 60_000 })
  await page.waitForFunction(() => (window.__museumAppDebug?.stats().triangles ?? 0) > 0)
}

test.describe('E3-21 mobile', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })

  test('kadr startowy atrium w demie', async ({ page }) => {
    test.skip(TAG !== 'before' && TAG !== 'after', 'set CAPTURE_E3_21=before|after')
    test.setTimeout(120_000)
    mkdirSync(OUT, { recursive: true })
    await enterDemo(page, 'en')
    await settle(page)
    await page.screenshot({ path: `${OUT}/mobile-atrium-${TAG}.png` })
  })

  test('Reveal PL uruchamia się dotykiem i pokazuje dwa statyczne kroki', async ({ page }) => {
    test.setTimeout(120_000)
    await enterDemo(page, 'pl')
    await page.getByTestId('mobile-map-button').tap()
    await page.getByTestId('map-room-scale').tap()
    const reveal = page.getByTestId('scale-reveal-toggle')
    await expect(reveal).toHaveText('Odtwórz skalę')
    await reveal.tap({ timeout: 10_000 })
    const caption = page.getByTestId('scale-caption')
    await expect(caption).toHaveText('Jeden krok.')
    await expect(caption).toHaveText(/1 model =/)
    if (TAG === 'after') {
      mkdirSync(OUT, { recursive: true })
      await page.screenshot({ path: `${OUT}/mobile-scale-reveal-pl-after.png` })
    }
    await expect(caption).toHaveCount(0, { timeout: 15_000 })
    await expect(reveal).toHaveText('Odtwórz skalę')
  })
})

test('Reveal EN uruchamia się klawiszem i wraca do widoku gracza po Escape', async ({ page }) => {
  test.setTimeout(120_000)
  await enterDemo(page, 'en')
  await page.getByTestId('hud-map-btn').click()
  await page.getByTestId('map-room-scale').click()
  await expect(page.getByTestId('hud-room-label')).toHaveText('The Scale Room')
  const pose = await page.evaluate(() => window.__museumAppDebug!.player)
  await page.keyboard.press('v')
  const caption = page.getByTestId('scale-caption')
  await expect(caption).toHaveText(/^One /)
  await expect(caption).toHaveText('Behind it — the rest.')
  await expect(caption).toHaveText(/^(?:≈\s*)?\d.*\.$/)
  await expect(caption).toHaveText(/1 model =/)
  await page.keyboard.press('Escape')
  await expect(caption).toHaveCount(0)
  await expect(page.getByTestId('hud-room-label')).toHaveText('The Scale Room')
  expect(await page.evaluate(() => window.__museumAppDebug!.player)).toEqual(pose)
  await page.getByTestId('hud-map-btn').click()
  await page.getByTestId('map-room-time').click()
  await expect(page.getByTestId('hud-room-label')).toHaveText('Hall of Time')
})
