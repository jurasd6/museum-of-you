/* eslint-disable */
// E3-14: zrzuty każdej ekspozycji z 2.8 m (pozycje z harnessu, zrzut w prawdziwej aplikacji). node capture2.mjs EN|PL
import { chromium } from '@playwright/test'
import fs from 'node:fs'
const loc = process.argv[2] ?? 'EN'
const OUT = 'docs/handoff/E3-14/ex-' + loc.toLowerCase()
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const h = await (await browser.newContext({ viewport: { width: 800, height: 450 } })).newPage()
await h.goto('http://127.0.0.1:5174/harness.html?quality=low&profile=example-full')
await h.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 90000 })
const pos = await h.evaluate(() => window.__museumDebug.exhibits)
await h.close()
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } })
const page = await ctx.newPage()
await page.goto('http://127.0.0.1:5174/')
if (loc === 'PL') await page.getByRole('button', { name: 'PL', exact: true }).first().click()
await page.getByRole('button', { name: loc === 'PL' ? /demo/i : 'Explore a Demo Museum' }).first().click()
const enter = page.getByRole('button', { name: loc === 'PL' ? /Wejd/i : 'Enter Museum' })
await enter.waitFor({ state: 'visible', timeout: 60000 }); await page.waitForTimeout(1500)
await enter.click({ timeout: 60000 })
await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 120000 })
const ids = await page.evaluate(() => [...window.__museumAppDebug.exhibitIds])
console.log('ids match', JSON.stringify(ids.slice().sort()) === JSON.stringify(pos.map(p => p.id).sort()), ids.length, pos.length)
for (const e of pos) {
  const s = Math.sin(e.yaw), c = Math.cos(e.yaw), d = 2.8
  await page.evaluate(([x, z, y]) => window.__museumAppDebug.teleport(x, z, y), [e.position[0] + d * s, e.position[2] + d * c, e.yaw])
  await page.waitForTimeout(1300)
  await page.screenshot({ path: `${OUT}/${e.id.replace('exhibit.', '').replace(/[^a-z0-9.-]/gi, '_')}.png` })
}
await browser.close()
