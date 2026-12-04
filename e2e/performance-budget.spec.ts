import { expect, test, type Page } from '@playwright/test'
import { FRAME_BUDGETS, type RoomKindBudget } from '../src/rendering/budgets'
import type { Quality } from '../src/rendering/quality'

const PROFILE = 'example-full'
const QUALITIES: readonly Quality[] = ['low', 'medium', 'high']
const ROOM_KINDS: readonly RoomKindBudget[] = [
  'atrium',
  'time',
  'habits',
  'digital',
  'future',
  'scale',
]

async function openHarness(page: Page, quality: Quality) {
  await page.goto(`/harness.html?quality=${quality}&profile=${PROFILE}`)
  await page.waitForFunction(() => window.__museumDebug?.ready === true, null, { timeout: 60_000 })
  expect(await page.evaluate(() => window.__museumDebug!.quality)).toBe(quality)
  expect(await page.evaluate(() => window.__museumDebug!.profileId)).toBe(PROFILE)
}

/** Środek sali, yaw w stronę typowego frontu instalacji (północ −Z). */
async function teleportToRoom(page: Page, kind: RoomKindBudget) {
  const pose = await page.evaluate(roomKind => {
    const room = window.__museumDebug!.rooms.find(r => r.kind === roomKind)
    if (!room) return null
    const { x, z, width, depth } = room.bounds
    return {
      x: x + width / 2,
      z: z + depth * 0.72,
      yaw: Math.PI,
    }
  }, kind)
  expect(pose, `brak sali ${kind}`).not.toBeNull()
  await page.evaluate(
    ([x, z, yaw]) => window.__museumDebug!.teleport(x!, z!, yaw),
    [pose!.x, pose!.z, pose!.yaw],
  )
}

/**
 * Po teleporcie culling sal (§1.3) aktualizuje się w `useFrame` + re-render React.
 * Czekamy aż tris się ustabilizują (2 kolejne odczyty równe).
 */
async function measureStable(page: Page) {
  let last = -1
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(100)
    const stats = await page.evaluate(() => window.__museumDebug!.stats())
    if (stats.triangles === last && stats.triangles > 0) return stats
    last = stats.triangles
  }
  return page.evaluate(() => window.__museumDebug!.stats())
}

test.describe('E3-05 performance budgets (example-full)', () => {
  for (const quality of QUALITIES) {
    test(`frame budget holds in every room @ ${quality}`, async ({ page }) => {
      test.setTimeout(120_000)
      const budget = FRAME_BUDGETS[quality]
      await openHarness(page, quality)

      const rows: { kind: string; drawCalls: number; triangles: number; textures: number }[] = []

      for (const kind of ROOM_KINDS) {
        const rooms = await page.evaluate(() => window.__museumDebug!.rooms.map(r => r.kind))
        if (!rooms.includes(kind)) continue

        await teleportToRoom(page, kind)
        const stats = await measureStable(page)
        rows.push({
          kind,
          drawCalls: stats.drawCalls,
          triangles: stats.triangles,
          textures: stats.textures,
        })

        expect(
          stats.drawCalls,
          `${quality}/${kind} drawCalls ${stats.drawCalls} > ${budget.maxDrawCalls}`,
        ).toBeLessThanOrEqual(budget.maxDrawCalls)
        expect(
          stats.triangles,
          `${quality}/${kind} tris ${stats.triangles} > ${budget.maxTriangles}`,
        ).toBeLessThanOrEqual(budget.maxTriangles)
      }

      // ROOM_BUDGETS (§2/§6) to cele treści sali; w atrium widać 4 sąsiadów — assert tylko FRAME (§1.3).
      console.log(`E3-05 MEASURE ${quality}: ${JSON.stringify(rows)}`)
    })
  }
})
