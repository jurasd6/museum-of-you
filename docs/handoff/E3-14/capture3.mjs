/* eslint-disable */
// E3-14: panel [E] rzeźby atrium (desktop EN/PL) + mobile 390x844 reduced-motion: start, mapa, teleport, panel wystawy.
import { chromium } from '@playwright/test'
import fs from 'node:fs'
const OUT = 'docs/handoff/E3-14'
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const browser = await chromium.launch({ args })
async function boot(ctx, loc) {
  const page = await ctx.newPage(); const errors = []
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto('http://127.0.0.1:5174/')
  if (loc === 'PL') await page.getByRole('button', { name: 'PL', exact: true }).first().click()
  await page.getByRole('button', { name: loc === 'PL' ? /demo/i : 'Explore a Demo Museum' }).first().click()
  const enter = page.getByRole('button', { name: loc === 'PL' ? /Wejd/i : 'Enter Museum' })
  await enter.waitFor({ state: 'visible', timeout: 60000 }); await page.waitForTimeout(1500)
  await enter.click({ timeout: 60000 })
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 120000 })
  await page.waitForTimeout(2000)
  return { page, errors }
}
const out = {}
for (const loc of ['EN', 'PL']) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } })
  const { page, errors } = await boot(ctx, loc)
  const c = await page.evaluate(() => { const r = window.__museumAppDebug.rooms.find(r => r.kind === 'atrium').bounds; return { x: r.x + r.width / 2, z: r.z + r.depth / 2 } })
  await page.evaluate(([x, z]) => window.__museumAppDebug.teleport(x, z + 2.7, Math.PI), [c.x, c.z])
  await page.waitForTimeout(1500)
  await page.keyboard.press('e'); await page.waitForTimeout(800)
  const panel = page.getByTestId('sculpture-panel')
  const ok = await panel.isVisible().catch(() => false)
  out['sculpture-' + loc] = { ok, text: ok ? (await panel.innerText()).replace(/\n+/g, ' | ') : null, errors }
  await page.screenshot({ path: `${OUT}/${loc.toLowerCase()}-desktop-sculpture-panel.png` })
  await ctx.close()
}
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
const { page, errors } = await boot(ctx, 'EN')
await page.screenshot({ path: `${OUT}/en-mobile-rm-00-start.png` })
const hasCtl = await page.getByTestId('mobile-controls').count()
await page.getByTestId('mobile-map-button').tap().catch(() => {})
await page.waitForTimeout(800)
const mapOpen = await page.getByTestId('museum-map').count()
await page.screenshot({ path: `${OUT}/en-mobile-rm-01-map.png` })
let tele = null
if (mapOpen) { await page.getByTestId('map-room-scale').tap(); await page.waitForTimeout(2500); tele = await page.evaluate(() => ({ hud: document.querySelector('[data-testid=hud-room-label]')?.textContent, p: window.__museumAppDebug.player })) }
await page.screenshot({ path: `${OUT}/en-mobile-rm-02-scale.png` })
const id = 'exhibit.scale-room.steps.total'
await page.evaluate(i => window.__museumAppDebug.inspect(i), id); await page.waitForTimeout(800)
await page.screenshot({ path: `${OUT}/en-mobile-rm-03-panel.png` })
const sw = await page.evaluate(() => { const a = document.querySelector('aside[role=dialog]'); return a ? { w: a.scrollWidth, cw: a.clientWidth, docOverflowX: document.documentElement.scrollWidth > innerWidth } : null })
out.mobile = { hasCtl, mapOpen, tele, sw, errors }
fs.writeFileSync(`${OUT}/capture3.json`, JSON.stringify(out, null, 1))
console.log(JSON.stringify(out, null, 1).slice(0, 3500))
await browser.close()
