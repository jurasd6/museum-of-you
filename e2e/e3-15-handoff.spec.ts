import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * Kadry E3-15: atrium ze spawnu, 6 sal (wejście, portal od strony sali, eksponat) + Scale z kilkoma nawykami, powtarzalnie (profil example-full, High, 1600×900).
 * Sala: wejście (`room.entrance`) + 1,5 m, widok na środek; pierwszy eksponat sali z 4,2 m. Oko 1,7 m.
 * Eksponat: e.position + dist·(sin yaw, cos yaw), yaw = e.yaw.
 * `$env:CAPTURE_E3_15='after'; npx playwright test e2e/e3-15-handoff.spec.ts` (lub 'before').
 */
const TAG = process.env.CAPTURE_E3_15 ?? ''
const OUT = 'docs/handoff/E3-15'
const ROOMS = ['atrium', 'time', 'habits', 'digital', 'future', 'scale'] as const

async function settle(page: Page) {
  await page.waitForTimeout(1300)
}

/** Wejście do sali (`room.entrance`) + 1,5 m w głąb, widok na środek sali — jak zwiedzający po przejściu portalu. */
async function standInRoom(page: Page, kind: string) {
  const pose = await page.evaluate(k => {
    const r = window.__museumDebug!.rooms.find(x => x.kind === k)
    if (!r) return null
    const cx = r.bounds.x + r.bounds.width / 2, cz = r.bounds.z + r.bounds.depth / 2
    const ex = r.entrance[0]!, ez = r.entrance[2]!
    const len = Math.hypot(cx - ex, cz - ez) || 1
    const x = ex + ((cx - ex) / len) * 1.5, z = ez + ((cz - ez) / len) * 1.5
    return { x, z, yaw: Math.atan2(-(cx - x), -(cz - z)) }
  }, kind)
  if (!pose) return false
  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y!), [pose.x, pose.z, pose.yaw])
  await settle(page)
  return true
}

/** Portal wejściowy od strony sali: 4 m w głąb od wejścia, widok z powrotem na drzwi (paski nad drzwiami, E3-15). */
async function lookAtEntrance(page: Page, kind: string) {
  const pose = await page.evaluate(k => {
    const r = window.__museumDebug!.rooms.find(x => x.kind === k)
    if (!r) return null
    const cx = r.bounds.x + r.bounds.width / 2, cz = r.bounds.z + r.bounds.depth / 2
    const ex = r.entrance[0]!, ez = r.entrance[2]!
    const len = Math.hypot(cx - ex, cz - ez) || 1
    const x = ex + ((cx - ex) / len) * 4, z = ez + ((cz - ez) / len) * 4
    return { x, z, yaw: Math.atan2(-(ex - x), -(ez - z)) }
  }, kind)
  if (!pose) return false
  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y!), [pose.x, pose.z, pose.yaw])
  await settle(page)
  return true
}

/** Pierwszy eksponat sali z odległości zwiedzania. */
async function standAtRoomExhibit(page: Page, kind: string, dist: number) {
  const e = await page.evaluate(k => {
    const d = window.__museumDebug!
    const ids = new Set(d.rooms.filter(r => r.kind === k).map(r => r.id))
    return d.exhibits.find(x => ids.has(x.roomId)) ?? null
  }, kind)
  if (!e) return false
  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y!), [
    e.position[0]! + dist * Math.sin(e.yaw), e.position[2]! + dist * Math.cos(e.yaw), e.yaw,
  ])
  await settle(page)
  return true
}
async function standAt(page: Page, type: string, dist: number) {
  const e = await page.evaluate(t => window.__museumDebug!.exhibits.find(x => x.type === t) ?? null, type)
  if (!e) return false
  await page.evaluate(([x, z, y]) => window.__museumDebug!.teleport(x!, z!, y!), [
    e.position[0]! + dist * Math.sin(e.yaw), e.position[2]! + dist * Math.cos(e.yaw), e.yaw,
  ])
  await settle(page)
  return true
}

test('E3-15 handoff: atrium, 6 sal, portale, Scale nawyki', async ({ page }) => {
  test.skip(TAG !== 'before' && TAG !== 'after', 'set CAPTURE_E3_15=before|after')
  test.setTimeout(360_000)
  mkdirSync(OUT, { recursive: true })
  await page.setViewportSize({ width: 1600, height: 900 })
  await page.goto('/harness.html?quality=high&profile=example-full')
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })
  await settle(page)
  await page.screenshot({ path: `${OUT}/atrium-spawn-${TAG}.png` }) // start bez ruchu kamery

  for (const [i, kind] of ROOMS.entries()) {
    if (await standInRoom(page, kind)) await page.screenshot({ path: `${OUT}/room-${i + 1}-${kind}-entry-${TAG}.png` })
    if (kind !== 'atrium' && (await lookAtEntrance(page, kind))) {
      await page.screenshot({ path: `${OUT}/room-${i + 1}-${kind}-door-${TAG}.png` })
    }
    if (kind !== 'atrium' && (await standAtRoomExhibit(page, kind, 4.2))) {
      await page.screenshot({ path: `${OUT}/room-${i + 1}-${kind}-exhibit-${TAG}.png` })
    }
  }

  for (const [type, name, dist] of [
    ['object-stack', 'exhibit-habits-stack', 4.0],
    ['future-scenario', 'exhibit-future', 3.6],
  ] as const) {
    if (await standAt(page, type, dist)) await page.screenshot({ path: `${OUT}/${name}-${TAG}.png` })
  }

  // Scale: kilka nawyków — przegląd zza Hero (12 m) i półki z bliska (3,2 m).
  expect(await standAt(page, 'scale-room', 12)).toBe(true)
  const activities = await page.evaluate(() => window.__scaleRoom?.activities ?? [])
  for (const activity of activities.slice(0, 4)) {
    await page.evaluate(a => window.__scaleRoom!.selectActivity(a), activity)
    await page.waitForTimeout(1600)
    await standAt(page, 'scale-room', 12)
    await page.screenshot({ path: `${OUT}/scale-${activity}-12m-${TAG}.png` })
    await standAt(page, 'scale-room', 3.2)
    await page.screenshot({ path: `${OUT}/scale-${activity}-3m-${TAG}.png` })
  }
})

/**
 * Atrium §15 i portale w aplikacji (publiczne demo, MuseumView z AtriumOrientation — harness ich nie ma):
 * start bez ruchu kamery oraz każdy portal atrium z obu stron (6 m od atrium, 4 m od sali), widok na drzwi.
 */
test('E3-15 handoff: demo — atrium ze startu i portale z obu stron', async ({ page }) => {
  test.skip(TAG !== 'before' && TAG !== 'after', 'set CAPTURE_E3_15=before|after')
  test.setTimeout(240_000)
  mkdirSync(OUT, { recursive: true })
  await page.setViewportSize({ width: 1600, height: 900 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  const enter = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enter).toBeEnabled({ timeout: 30_000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60_000 })
  await page.waitForFunction(() => window.__museumAppDebug!.stats().triangles > 0, null, { timeout: 30_000 })
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${OUT}/demo-atrium-start-${TAG}.png` })

  const views = await page.evaluate(() => {
    const d = window.__museumAppDebug!
    const atrium = d.rooms.find(r => r.kind === 'atrium')!
    const acx = atrium.bounds.x + atrium.bounds.width / 2, acz = atrium.bounds.z + atrium.bounds.depth / 2
    const out: { name: string; x: number; z: number; yaw: number }[] = []
    for (const door of d.doors) {
      const other = door.fromRoomId === atrium.id ? door.toRoomId : door.toRoomId === atrium.id ? door.fromRoomId : null
      if (!other) continue
      const kind = d.rooms.find(r => r.id === other)?.kind ?? other
      const dx = door.bounds.x + door.bounds.width / 2, dz = door.bounds.z + door.bounds.depth / 2
      let ux = dx - acx, uz = dz - acz
      if (Math.abs(ux) >= Math.abs(uz)) { ux = Math.sign(ux); uz = 0 } else { uz = Math.sign(uz); ux = 0 }
      const look = (x: number, z: number) => Math.atan2(-(dx - x), -(dz - z))
      const ax = dx - ux * 6, az = dz - uz * 6
      const rx = dx + ux * 4, rz = dz + uz * 4
      out.push({ name: `portal-${kind}-from-atrium`, x: ax, z: az, yaw: look(ax, az) })
      out.push({ name: `portal-${kind}-from-room`, x: rx, z: rz, yaw: look(rx, rz) })
    }
    return out
  })
  for (const v of views) {
    await page.evaluate(([x, z, y]) => window.__museumAppDebug!.teleport(x!, z!, y!), [v.x, v.z, v.yaw])
    await page.waitForTimeout(1200)
    await page.screenshot({ path: `${OUT}/${v.name}-${TAG}.png` })
  }
})