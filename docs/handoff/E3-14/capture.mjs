/* eslint-disable */
// E3-14 review: żywa aplikacja na 127.0.0.1:5174. node docs/handoff/E3-14/capture.mjs <locale:EN|PL> <profile:desktop|mobile> [reduced]
import { chromium } from '@playwright/test'
import fs from 'node:fs'
const [loc = 'EN', prof = 'desktop', rm] = process.argv.slice(2)
const OUT = 'docs/handoff/E3-14'
const tag = `${loc.toLowerCase()}-${prof}${rm ? '-rm' : ''}`
const vp = prof === 'mobile' ? { width: 390, height: 844 } : { width: 1600, height: 900 }
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const ctx = await browser.newContext({ viewport: vp, hasTouch: prof === 'mobile', isMobile: prof === 'mobile', reducedMotion: rm ? 'reduce' : 'no-preference' })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
await page.goto('http://127.0.0.1:5174/')
if (loc === 'PL') await page.getByRole('button', { name: 'PL', exact: true }).first().click()
await page.getByRole('button', { name: loc === 'PL' ? /demo/i : 'Explore a Demo Museum' }).first().click()
const enter = page.getByRole('button', { name: loc === 'PL' ? /Wejd/i : 'Enter Museum' })
await enter.waitFor({ state: 'visible', timeout: 60000 })
await page.waitForFunction(() => !document.querySelector('button[disabled]') || true)
await page.waitForTimeout(1500)
await enter.click({ timeout: 60000 })
await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 120000 })
await page.waitForTimeout(2500)
await page.screenshot({ path: `${OUT}/${tag}-00-start.png` })
const res = { tag, errors: [], rooms: [], exhibits: [], walk: null }
const info = await page.evaluate(() => ({
  ids: [...window.__museumAppDebug.exhibitIds],
  rooms: window.__museumAppDebug.rooms.map(r => ({ id: r.id, kind: r.kind, b: r.bounds, e: r.entrance })),
}))
res.rooms = info.rooms.map(r => r.kind)
// ruch przy reduced-motion: W 1.2 s
const p0 = await page.evaluate(() => ({ ...window.__museumAppDebug.player }))
await page.keyboard.down('w'); await page.waitForTimeout(1200); await page.keyboard.up('w')
const p1 = await page.evaluate(() => ({ ...window.__museumAppDebug.player }))
res.walk = { p0, p1, moved: Math.hypot(p1.x - p0.x, p1.z - p0.z) }
// teleport do każdej sali + zrzut
for (const r of info.rooms) {
  await page.evaluate(([x, z]) => window.__museumAppDebug.teleport(x, z), [r.e[0], r.e[2]])
  await page.waitForTimeout(rm ? 400 : 1500)
  const st = await page.evaluate(() => ({ p: { ...window.__museumAppDebug.player }, label: document.querySelector('[data-testid=hud-room-label]')?.textContent }))
  r.hud = st.label; r.p = st.p
  await page.screenshot({ path: `${OUT}/${tag}-room-${r.kind}.png` })
}
res.teleportHud = info.rooms.map(r => [r.kind, r.hud, r.p.x.toFixed(1), r.p.z.toFixed(1)])
// panele [E]
const bad = /\b[a-z]+(?:[.-][a-z0-9]+)+\b|undefined|NaN|\{\{|\bnull\b|\[object/
for (const id of info.ids) {
  await page.evaluate(i => window.__museumAppDebug.inspect(i), id)
  const dlg = page.locator('aside[role=dialog]')
  try { await dlg.first().waitFor({ state: 'visible', timeout: 5000 }) } catch { res.exhibits.push({ id, error: 'no panel' }); continue }
  const d = await page.evaluate(() => {
    const a = document.querySelector('aside[role=dialog]')
    const clone = a.cloneNode(true)
    clone.querySelectorAll('details').forEach(x => x.remove())
    const calc = a.querySelector('details')?.innerText ?? ''
    return { title: a.querySelector('h2')?.innerText, text: clone.innerText.replace(/\n+/g, ' | '), calc: calc.replace(/\n+/g, ' | '), origin: a.querySelector('[data-testid=exhibit-origin]')?.innerText ?? '' }
  })
  const m = d.text.match(bad)
  res.exhibits.push({ id, title: d.title, text: d.text, calc: d.calc.slice(0, 200), flags: { raw: m?.[0] ?? null, formulaOutside: /[×÷]| = /.test(d.text), noBadge: !/(fact|calculat|estimate|fakt|oblicz|szacun)/i.test(d.text), noOrigin: d.origin.length < 20 } })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(100)
}
res.errors = errors
fs.writeFileSync(`${OUT}/${tag}.json`, JSON.stringify(res, null, 1))
console.log(tag, 'rooms', res.rooms.join(','), 'moved', res.walk.moved.toFixed(2), 'exhibits', res.exhibits.length, 'flagged', res.exhibits.filter(e => e.flags && (e.flags.raw || e.flags.formulaOutside || e.flags.noBadge || e.flags.noOrigin)).length, 'errors', errors.length)
await browser.close()
