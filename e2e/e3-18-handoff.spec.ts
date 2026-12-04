import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * E3-18: zrzuty nowych tekstów eksponatów (panel [E] EN/PL, mobile 390×844) i tabliczki Scale z 2 m.
 * `$env:CAPTURE_E3_18='1'; npx playwright test e2e/e3-18-handoff.spec.ts`
 */
const OUT = 'docs/handoff/E3-18'
const WANTED = [
  ['wall-coffee', /^exhibit\.object-wall\.coffee\.total$/],
  ['monument-sleep', /^exhibit\.monumental-counter\.sleep\.hours$/],
  ['future-scenario', /^exhibit\.future-scenario\./],
  ['scale-room', /^exhibit\.scale-room/],
] as const

async function enterDemo(page: Page, lang: 'EN' | 'PL') {
  await page.goto('/')
  if (lang === 'PL') await page.getByRole('button', { name: 'PL', exact: true }).first().click()
  await page.getByRole('button', { name: lang === 'PL' ? /demonstracyjne|demo/i : 'Explore a Demo Museum' }).click()
  const enter = page.getByRole('button', { name: lang === 'PL' ? /Wejdź do muzeum|Enter Museum/i : 'Enter Museum' })
  await expect(enter).toBeEnabled({ timeout: 30_000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 90_000 })
  await page.waitForTimeout(800)
}

for (const [lang, viewport, suffix] of [
  ['EN', { width: 1280, height: 800 }, 'en-desktop'],
  ['PL', { width: 1280, height: 800 }, 'pl-desktop'],
  ['EN', { width: 390, height: 844 }, 'en-mobile'],
] as const) {
  test(`E3-18 handoff: panel ${suffix}`, async ({ page }) => {
    test.skip(process.env.CAPTURE_E3_18 !== '1', 'set CAPTURE_E3_18=1 to write docs/handoff/E3-18/*.png')
    test.setTimeout(240_000)
    mkdirSync(OUT, { recursive: true })
    await page.setViewportSize(viewport)
    await enterDemo(page, lang)
    const ids = await page.evaluate(() => window.__museumAppDebug!.exhibitIds)
    for (const [name, pattern] of WANTED) {
      const id = ids.find(x => pattern.test(x))
      if (!id) continue
      await page.evaluate(i => window.__museumAppDebug!.inspect(i), id)
      await expect(page.getByTestId('exhibit-origin')).toBeVisible()
      await page.waitForTimeout(500)
      await page.screenshot({ path: `${OUT}/panel-${name}-${suffix}.png` })
      await page.keyboard.press('Escape')
      await page.waitForTimeout(300)
    }
  })
}

test('E3-18 handoff: scale plaque at 2 m', async ({ page }) => {
  test.skip(process.env.CAPTURE_E3_18 !== '1', 'set CAPTURE_E3_18=1 to write docs/handoff/E3-18/*.png')
  mkdirSync(OUT, { recursive: true })
  await page.goto('/harness.html?quality=high&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })
  const anchor = await page.evaluate(() => {
    const e = window.__museumDebug!.exhibits.find(x => x.type === 'scale-room')
    if (!e) return null
    const c = Math.cos(e.yaw)
    const s = Math.sin(e.yaw)
    const hx = e.position[0]! + 9.5 * s
    const hz = e.position[2]! + 9.5 * c
    return { hx, hz, yaw: e.yaw, c, s, localX: 0.8 / 2 + 0.55 }
  })
  expect(anchor).not.toBeNull()
  const x = anchor!.hx + anchor!.localX * anchor!.c + 2 * anchor!.s
  const z = anchor!.hz - anchor!.localX * anchor!.s + 2 * anchor!.c
  await page.evaluate(([tx, tz, yaw]) => window.__museumDebug!.teleport(tx!, tz!, yaw), [x, z, anchor!.yaw])
  await page.waitForTimeout(1400)
  await page.screenshot({ path: `${OUT}/plaque-scale-2m.png` })
})
