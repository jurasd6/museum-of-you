import { expect, test, type Page } from '@playwright/test'

const capture = process.env.CAPTURE_E3_15
const out = 'docs/handoff/E3-15'

async function enterDemo(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  await page.getByRole('button', { name: 'Enter Museum' }).click({ timeout: 30_000 })
  await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium', { timeout: 60_000 })
  await page.waitForFunction(() => window.__museumAppDebug?.ready && window.__museumAppDebug.stats().triangles > 0)
}

async function representativeDoors(page: Page) {
  return page.evaluate(() => {
    const { doors, rooms } = window.__museumAppDebug!
    const atrium = rooms.find(room => room.kind === 'atrium')!
    const atriumDoor = doors.find(door => door.fromRoomId === atrium.id || door.toRoomId === atrium.id)!
    const otherDoor = doors.find(door => door.fromRoomId !== atrium.id && door.toRoomId !== atrium.id)!
    return [atriumDoor, otherDoor].map(door => {
      const room = door.fromRoomId === atrium.id || door.toRoomId === atrium.id
        ? atrium
        : rooms.find(room => room.id === door.fromRoomId)!
      const { x, z, width, depth } = door.bounds
      const cx = x + width / 2
      const cz = z + depth / 2
      const alongX = width > depth
      const nx = alongX ? 0 : Math.sign(room.bounds.x + room.bounds.width / 2 - cx)
      const nz = alongX ? Math.sign(room.bounds.z + room.bounds.depth / 2 - cz) : 0
      return { id: door.id, cx, cz, nx, nz, tx: alongX ? 1 : 0, tz: alongX ? 0 : 1 }
    })
  })
}

async function placeCamera(page: Page, x: number, z: number, yaw: number) {
  await page.evaluate(([x, z, yaw]) => window.__museumAppDebug!.teleport(x!, z!, yaw), [x, z, yaw])
  await page.waitForFunction(([x, z]) => {
    const player = window.__museumAppDebug!.player
    return Math.hypot(player.x - x!, player.z - z!) < 0.01
  }, [x, z])
}

test('walks through an atrium opening in both directions with keyboard movement', async ({ page }) => {
  test.setTimeout(90_000)
  await enterDemo(page)
  const [door] = await representativeDoors(page)
  const { cx, cz, nx, nz } = door!
  for (const side of [1, -1]) {
    await placeCamera(page, cx + nx * side * 1.2, cz + nz * side * 1.2, Math.atan2(nx * side, nz * side))
    await page.keyboard.down('KeyW')
    try {
      await page.waitForFunction(({ cx, cz, nx, nz, side }) => {
        const { x, z } = window.__museumAppDebug!.player
        return ((x - cx) * nx + (z - cz) * nz) * side < -0.75
      }, { cx, cz, nx, nz, side }, { timeout: 15_000 })
    } finally {
      await page.keyboard.up('KeyW')
    }
  }
})

test('captures public demo start and both sides of representative openings', async ({ page }) => {
  test.skip(capture !== 'before' && capture !== 'after', 'Set CAPTURE_E3_15=before|after')
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await enterDemo(page)
  const shot = (name: string) => page.screenshot({ path: `${out}/${name}-${capture}.png` })
  const start = await page.evaluate(() => window.__museumAppDebug!.player)
  await page.waitForTimeout(700)
  await shot('start')
  await placeCamera(page, start.x, start.z, start.yaw - 0.65)
  await page.waitForTimeout(400)
  await shot('atrium-side')
  const doors = await representativeDoors(page)
  for (const [index, door] of doors.entries()) {
    const { cx, cz, nx, nz, tx, tz } = door
    for (const side of [1, -1]) {
      const dx = nx * side * 3.8 + tx * 1.1
      const dz = nz * side * 3.8 + tz * 1.1
      await placeCamera(page, cx + dx, cz + dz, Math.atan2(dx, dz))
      await page.waitForTimeout(400)
      await shot(`door-${index === 0 ? 'atrium' : 'gallery'}-${side === 1 ? 'a' : 'b'}`)
    }
  }
})
