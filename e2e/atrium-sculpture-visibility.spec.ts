import { expect, test, type Page } from '@playwright/test'

/**
 * E3-13: centralna rzeźba atrium musi być widoczna ze STARTU publicznego dema
 * (Explore a Demo Museum → Enter Museum), bez teleportacji i obracania.
 * Referencja problemu: docs/reviews/E3-07/02-demo-atrium.png (czarny panel zasłania rzeźbę).
 *
 * Metoda: scena i kamera przechwytywane przez hook `__THREE_DEVTOOLS__` (three ≥ r150) —
 * bez zmian w src/. Z kamery wystrzeliwana jest siatka promieni w prostokąt rzutu bryły rzeźby;
 * widoczność = udział promieni, które trafiają rzeźbę, a nie inny obiekt (liczone tylko dla
 * promieni, które w ogóle trafiają rzeźbę przy pominięciu zasłaniających obiektów).
 * Czyli: realna okluzja względem geometrii sceny, nie obecność canvas/mesha.
 */

// Both demo viewports have 100% clear samples. Allow a small margin at geometry edges.
const MIN_VISIBLE_FRACTION = 0.95
const MIN_SAMPLE_RAYS = 20

interface VisibilityReport {
  readonly found: boolean
  readonly reason?: string
  readonly camera: readonly [number, number, number]
  readonly yaw: number
  readonly sculptureCenter: readonly [number, number, number]
  readonly candidateRays: number
  readonly unoccludedHits: number
  readonly fraction: number
  readonly occluders: Readonly<Record<string, number>>
}

async function installSceneProbe(page: Page) {
  await page.addInitScript(() => {
    const target = new EventTarget() as EventTarget & Record<string, unknown>
    const w = window as unknown as Record<string, unknown>
    w.__THREE_DEVTOOLS__ = target
    w.__e3probe = { scene: null as unknown, camera: null as unknown }
    const probe = w.__e3probe as { scene: unknown; camera: unknown }
    target.addEventListener('observe', (event: Event) => {
      const detail = (event as CustomEvent).detail as Record<string, unknown>
      if (detail?.isScene) probe.scene = detail
      if (detail?.isWebGLRenderer && typeof detail.render === 'function') {
        const original = (detail.render as (...a: unknown[]) => unknown).bind(detail)
        detail.render = (scene: Record<string, unknown>, camera: Record<string, unknown>) => {
          if (scene?.isScene) probe.scene = scene
          if (camera?.isCamera) probe.camera = camera
          return original(scene, camera)
        }
      }
    })
  })
}

async function startPublicDemo(page: Page) {
  await installSceneProbe(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  const enter = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enter).toBeEnabled({ timeout: 30_000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60_000 })
  await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium')
  await page.waitForFunction(() => window.__museumAppDebug!.stats().triangles > 0, null, { timeout: 30_000 })
  // Kilka klatek po wejściu, bez żadnego ruchu/obrotu gracza.
  await page.waitForTimeout(1200)
}

async function measureSculptureVisibility(page: Page): Promise<VisibilityReport> {
  return page.evaluate(async () => {
    // three z tego samego bundla deva (Raycaster/Vector3/Box3 — działają na obiektach sceny).
    const threeUrl: string = '/node_modules/.vite/deps/three.js'
    const THREE = (await import(/* @vite-ignore */ threeUrl)) as typeof import('three')
    const probe = (window as unknown as { __e3probe: { scene: import('three').Scene | null; camera: import('three').Camera | null } })
      .__e3probe
    const scene = probe.scene
    const camera = probe.camera
    const empty = {
      camera: [0, 0, 0] as const,
      yaw: 0,
      sculptureCenter: [0, 0, 0] as const,
      candidateRays: 0,
      unoccludedHits: 0,
      fraction: 0,
      occluders: {},
    }
    if (!scene || !camera) return { ...empty, found: false, reason: 'brak sceny/kamery z __THREE_DEVTOOLS__' }
    scene.updateMatrixWorld(true)
    camera.updateMatrixWorld(true)

    const isVisibleChain = (o: import('three').Object3D) => {
      for (let p: import('three').Object3D | null = o; p; p = p.parent) if (!p.visible) return false
      return true
    }

    // Rzeźba = Group z plinth (cylinder) + torus + korona (octahedron/box) jako bezpośrednie dzieci.
    const sculptureGroups: import('three').Object3D[] = []
    scene.traverse(obj => {
      if (obj.type !== 'Group' || !isVisibleChain(obj)) return
      const types = obj.children
        .filter(c => (c as import('three').Mesh).isMesh)
        .map(c => (c as import('three').Mesh).geometry.type)
      // Cokół rzeźby: cylinder o średnicy ~3,6 m (PLINTH_DIAMETER) — odróżnia od innych grup eksponatów.
      const hasPlinth = obj.children.some(c => {
        const g = (c as import('three').Mesh).geometry as import('three').CylinderGeometry | undefined
        return g?.type === 'CylinderGeometry' && g.parameters.radiusTop > 1.5
      })
      if (
        hasPlinth &&
        types.includes('CylinderGeometry') &&
        types.includes('TorusGeometry') &&
        (types.includes('OctahedronGeometry') || types.includes('BoxGeometry'))
      ) {
        sculptureGroups.push(obj)
      }
    })
    if (sculptureGroups.length !== 1) {
      return { ...empty, found: false, reason: `znaleziono ${sculptureGroups.length} grup rzeźby (oczekiwano 1): ` + sculptureGroups.map(g => { const v = g.getWorldPosition(new THREE.Vector3()); return `[${v.x.toFixed(1)},${v.y.toFixed(1)},${v.z.toFixed(1)} parent=${g.parent?.type}/${g.parent?.name} children=${g.children.length} id=${g.id}]` }).join(' ') }
    }
    const sculpture = sculptureGroups[0]!
    const own = new Set<import('three').Object3D>()
    sculpture.traverse(o => own.add(o))

    const box = new THREE.Box3()
    sculpture.traverse(o => {
      const mesh = o as import('three').Mesh
      if (mesh.isMesh && isVisibleChain(mesh)) box.expandByObject(mesh)
    })
    const center = box.getCenter(new THREE.Vector3())

    // Wszystkie widoczne, nieprzezroczyste siatki (okludery); sama rzeźba osobno.
    const all: import('three').Object3D[] = []
    const sculptureMeshes: import('three').Object3D[] = []
    scene.traverse(o => {
      const mesh = o as import('three').Mesh
      if (!mesh.isMesh || !isVisibleChain(mesh)) return
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      if (mats.every(m => m.visible === false || (m.transparent && m.opacity < 0.2))) return
      if (own.has(o)) sculptureMeshes.push(o)
      else all.push(o)
    })

    const camPos = new THREE.Vector3()
    camera.getWorldPosition(camPos)
    const camDir = new THREE.Vector3()
    camera.getWorldDirection(camDir)

    // Siatka próbek w kuli/prostokącie rzutu bryły rzeźby na ekran.
    const corners: import('three').Vector3[] = []
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x, y, z))
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    let anyInFront = false
    for (const c of corners) {
      const p = c.clone().project(camera)
      const inFront = c.clone().sub(camPos).dot(camDir) > 0
      if (!inFront) continue
      anyInFront = true
      minX = Math.min(minX, p.x)
      maxX = Math.max(maxX, p.x)
      minY = Math.min(minY, p.y)
      maxY = Math.max(maxY, p.y)
    }
    if (!anyInFront) {
      return {
        ...empty,
        found: true,
        reason: 'rzeźba za kamerą',
        camera: [camPos.x, camPos.y, camPos.z] as const,
        sculptureCenter: [center.x, center.y, center.z] as const,
      }
    }
    // Tylko część mieszcząca się w kadrze.
    minX = Math.max(minX, -1)
    maxX = Math.min(maxX, 1)
    minY = Math.max(minY, -1)
    maxY = Math.min(maxY, 1)
    if (minX >= maxX || minY >= maxY) {
      return { ...empty, found: true, reason: 'rzut rzeźby poza kadrem' }
    }

    const ray = new THREE.Raycaster()
    ray.near = 0.05
    const occluders: Record<string, number> = {}
    let candidate = 0
    let visible = 0
    const N = 24
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const nx = minX + ((maxX - minX) * (i + 0.5)) / N
        const ny = minY + ((maxY - minY) * (j + 0.5)) / N
        ray.setFromCamera(new THREE.Vector2(nx, ny), camera)
        const hitSculpt = ray.intersectObjects(sculptureMeshes, false)[0]
        if (!hitSculpt) continue
        candidate++
        const hitOther = ray.intersectObjects(all, false)[0]
        if (hitOther && hitOther.distance < hitSculpt.distance - 1e-3) {
          const m = hitOther.object as import('three').Mesh
          const key = `${m.geometry.type}@${hitOther.object.getWorldPosition(new THREE.Vector3()).toArray().map(v => v.toFixed(1)).join(',')}`
          occluders[key] = (occluders[key] ?? 0) + 1
        } else visible++
      }
    }
    const e = new THREE.Euler().setFromQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()), 'YXZ')
    return {
      found: true,
      camera: [camPos.x, camPos.y, camPos.z] as const,
      yaw: e.y,
      sculptureCenter: [center.x, center.y, center.z] as const,
      candidateRays: candidate,
      unoccludedHits: visible,
      fraction: candidate ? visible / candidate : 0,
      occluders,
    }
  })
}

async function expectSculptureVisible(page: Page, label: string) {
  const startPlayer = await page.evaluate(() => ({ ...window.__museumAppDebug!.player }))
  const report = await measureSculptureVisibility(page)
  const endPlayer = await page.evaluate(() => ({ ...window.__museumAppDebug!.player }))
  // Start nietknięty: pomiar nie może poruszać graczem.
  expect(endPlayer.x).toBeCloseTo(startPlayer.x, 3)
  expect(endPlayer.z).toBeCloseTo(startPlayer.z, 3)
  expect(endPlayer.yaw).toBeCloseTo(startPlayer.yaw, 3)

  const topOccluders = Object.entries(report.occluders)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k, v]) => `${k}×${v}`)
    .join('; ')
  const summary =
    `${label}: widoczność rzeźby ${(report.fraction * 100).toFixed(0)}% ` +
    `(${report.unoccludedHits}/${report.candidateRays} promieni), kamera=${report.camera.map(v => v.toFixed(2)).join(',')}, ` +
    `yaw=${report.yaw.toFixed(2)}, zasłaniają: ${topOccluders || '—'}`
  test.info().annotations.push({ type: 'sculpture-visibility', description: summary })
  console.log(summary)

  expect(report.found, report.reason ?? 'nie znaleziono rzeźby').toBe(true)
  expect(report.candidateRays, `${summary}\nrzeźba poza kadrem startowym`).toBeGreaterThanOrEqual(MIN_SAMPLE_RAYS)
  expect(report.fraction, summary).toBeGreaterThanOrEqual(MIN_VISIBLE_FRACTION)
}

/** E3-15: w scenie brak stojących tablic Top Stat (lico 1,1×1,4) i pasków-drogowskazów nad portalami (3,2×0,32). */
async function countRemovedBoards(page: Page): Promise<{ topStat: number; signpost: number }> {
  return page.evaluate(() => {
    const probe = (window as unknown as { __e3probe: { scene: import('three').Scene | null } }).__e3probe
    const out = { topStat: 0, signpost: 0 }
    probe.scene?.traverse(o => {
      const g = (o as import('three').Mesh).geometry as import('three').PlaneGeometry | undefined
      if (g?.type !== 'PlaneGeometry') return
      const { width, height } = g.parameters
      if (Math.abs(width - 1.1) < 1e-6 && Math.abs(height - 1.4) < 1e-6) out.topStat++
      if (Math.abs(width - 3.2) < 1e-6 && Math.abs(height - 0.32) < 1e-6) out.signpost++
    })
    return out
  })
}

test.describe('E3-13 centralna rzeźba widoczna ze startu publicznego dema', () => {
  test('desktop 1600×900', async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width: 1600, height: 900 })
    await startPublicDemo(page)
    await expectSculptureVisible(page, 'desktop 1600×900')
    expect(await countRemovedBoards(page)).toEqual({ topStat: 0, signpost: 0 })
  })

  test.describe('mobile 390×844', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

    test('mobile 390×844', async ({ page }) => {
      test.setTimeout(120_000)
      await startPublicDemo(page)
      await expectSculptureVisible(page, 'mobile 390×844')
    })
  })
})
