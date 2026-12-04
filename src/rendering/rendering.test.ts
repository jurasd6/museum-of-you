import { describe, expect, it } from 'vitest'
import { stepPlayer, spawnState } from '../camera'
import type { MovementInput } from '../core/contracts'
import { MuseumLayoutSchema } from '../core/schema'
import { exhibitDefinitions } from '../museum/exhibits/definitions'
import { exhibitViews } from '../museum/exhibits/views'
import { LIGHT_SPECS, MATERIAL_SPECS, disposeMaterials, getMaterials } from '../museum/materials'
import { PLAYER_RADIUS, isPositionFree } from '../museum/physics'
import { nearestExhibit } from '../museum/navigation'
import {
  SPOT_DISTANCE, SPOT_HEIGHT, exhibitSpotPosition, lightCandidates, pickNearestLights, snapToTexel,
} from '../museum/lighting'
import { SKYLIGHT_RATIO, buildArchitectureBoxes, skylightRect } from './architecture-boxes'
import { atriumCenter } from './AtriumSculpture'
import { mergeBoxes } from './boxes'
import { createFixtureLayout, fixtureStatistics } from './fixtures/museum-fixture'
import { DEFAULT_QUALITY, QUALITY_PRESETS } from './quality'
import {
  SCULPTURE_DEFAULT_HEIGHT,
  SCULPTURE_DEFAULT_LEVELS,
  SCULPTURE_MAX_HEIGHT,
  SCULPTURE_MIN_HEIGHT,
  sculpturePlan,
} from './sculpture'

const layout = createFixtureLayout()
const idle: MovementInput = { forward: 0, strafe: 0, lookYaw: 0, lookPitch: 0, sprint: false, interact: false }

describe('fixture MuseumLayout', () => {
  it('przechodzi MuseumLayoutSchema (także po round-trip JSON) i jest deterministyczny', () => {
    expect(MuseumLayoutSchema.safeParse(layout).success).toBe(true)
    expect(MuseumLayoutSchema.parse(JSON.parse(JSON.stringify(layout)))).toEqual(layout)
    expect(createFixtureLayout()).toEqual(layout)
  })
  it('atrium + 3 sale, drzwi 3,2 m, po jednym eksponacie każdego typu', () => {
    expect(layout.rooms.map(r => r.kind).sort()).toEqual(['atrium', 'digital', 'habits', 'time'])
    expect(layout.modules.find(m => m.roomId === 'atrium')!.height).toBe(8)
    expect(layout.modules.filter(m => m.roomId !== 'atrium').every(m => m.height === 4.2)).toBe(true)
    expect(layout.doors).toHaveLength(3)
    for (const d of layout.doors) expect(Math.max(d.bounds.width, d.bounds.depth)).toBeCloseTo(3.2)
    for (const def of exhibitDefinitions) expect(layout.exhibits.some(e => e.type === def.type)).toBe(true)
    for (const e of layout.exhibits) expect(exhibitViews[e.type]).toBeDefined()
  })
  it('statystyki z prawdziwego calculateStatistics, a eksponaty zamrażają ich egzemplarz', () => {
    const stats = fixtureStatistics()
    expect(stats.values.length).toBeGreaterThan(10)
    for (const e of layout.exhibits) expect(stats.values).toContainEqual(e.statistic)
  })
  it('pokrywa progi skali: grupy po 10 + reszta, 1:1, bloki + reszta, bloki + model częściowy', () => {
    const scales = layout.exhibits.filter(e => e.type === 'object-wall').map(e => e.scale!)
    expect(scales.map(s => s.unitsPerModel).sort((a, b) => a - b)).toEqual([1, 10, 1000, 100000])
    for (const s of scales) expect(s.remainder).toBeLessThan(s.unitsPerModel)
  })
  it('spawn jest wolny, a gracz dochodzi pieszo do każdej sali i każdego eksponatu (BFS po siatce 0,25 m)', () => {
    const c = layout.collision
    expect(isPositionFree(c, [layout.spawn[0], layout.spawn[2]], PLAYER_RADIUS)).toBe(true)
    const step = 0.25
    const minX = c.origin[0], minZ = c.origin[1]
    const nx = Math.floor((c.width * c.cellSize) / step), nz = Math.floor((c.depth * c.cellSize) / step)
    const index = (i: number, j: number) => j * nx + i
    const free = new Uint8Array(nx * nz)
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) free[index(i, j)] = isPositionFree(c, [minX + (i + 0.5) * step, minZ + (j + 0.5) * step], PLAYER_RADIUS) ? 1 : 0
    const seen = new Uint8Array(nx * nz)
    const start = [Math.floor((layout.spawn[0] - minX) / step), Math.floor((layout.spawn[2] - minZ) / step)] as const
    const queue = [index(start[0], start[1])]
    seen[queue[0]!] = 1
    for (let q = 0; q < queue.length; q++) {
      const cur = queue[q]!, i = cur % nx, j = Math.floor(cur / nx)
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const ni = i + di, nj = j + dj
        if (ni < 0 || nj < 0 || ni >= nx || nj >= nz) continue
        const k = index(ni, nj)
        if (free[k] && !seen[k]) { seen[k] = 1; queue.push(k) }
      }
    }
    const reachable = (x: number, z: number) => seen[index(Math.floor((x - minX) / step), Math.floor((z - minZ) / step))] === 1
    // środek atrium zajmuje rzeźba, więc dla atrium sprawdzamy spawn (jest w BFS z definicji)
    for (const room of layout.rooms.filter(r => r.kind !== 'atrium')) expect(reachable(room.bounds.x + room.bounds.width / 2, room.bounds.z + room.bounds.depth / 2), room.id).toBe(true)
    // przed każdym eksponatem (na jego froncie, w odległości 1,6 m od środka) da się stanąć i go wskazać
    for (const e of layout.exhibits) {
      const front = e.size[2] / 2 + 1.6
      const x = e.position[0] + Math.sin(e.yaw) * front, z = e.position[2] + Math.cos(e.yaw) * front
      expect(reachable(x, z), e.id).toBe(true)
    }
  })
  it('idąc na północ przez drzwi atrium wchodzi się do sali Czas i staje przed licznikiem (sprint, bez tunelowania)', () => {
    let s = { x: 12, z: 9, yaw: 0, pitch: 0 } // na północ od rzeźby (która zajmuje z 10,2..13,8), na osi drzwi
    for (let i = 0; i < 600; i++) s = stepPlayer(s, { ...idle, forward: 1, sprint: true }, 1 / 60, layout.collision, spawnState(layout)).state
    expect(s.z).toBeLessThan(-5) // minęliśmy próg sali Czas (z = 0)
    expect(s.z).toBeGreaterThan(-13) // i zatrzymaliśmy się przed licznikiem snu / ścianą
    expect(s.x).toBeCloseTo(12, 1)
  })
  it('idąc prosto na rzeźbę gracz zatrzymuje się przed postumentem', () => {
    let s = { x: 12, z: 20, yaw: 0, pitch: 0 }
    for (let i = 0; i < 600; i++) s = stepPlayer(s, { ...idle, forward: 1 }, 1 / 60, layout.collision, spawnState(layout)).state
    expect(s.z).toBeCloseTo(13.8 + PLAYER_RADIUS, 1)
  })
  it('wybór najbliższego eksponatu działa na rzeczywistym layoucie', () => {
    const coffee = layout.exhibits.find(e => e.id.includes('coffee'))!
    const front = coffee.size[2] / 2 + 2
    const viewer = { x: coffee.position[0], z: coffee.position[2] + front, yaw: 0 }
    expect(nearestExhibit(layout.exhibits, viewer)?.id).toBe(coffee.id)
    expect(nearestExhibit(layout.exhibits, { x: 12, z: 21, yaw: 0 })).toBeUndefined() // atrium nie ma eksponatów
  })
})

describe('architektura z layoutu', () => {
  const boxes = buildArchitectureBoxes(layout)
  it('podłoga i sufit z obrysów modułów (wysokość z modułu)', () => {
    expect(boxes.floors).toHaveLength(layout.modules.length)
    const atrium = layout.modules.find(m => m.roomId === 'atrium')!
    expect(boxes.ceilings.some(b => b.minY === atrium.height)).toBe(true)
    expect(boxes.ceilings.some(b => b.minY === 4.2)).toBe(true)
    for (const f of boxes.floors) expect(f.maxY).toBe(0)
  })
  it('świetlik w atrium (otwór w suficie i emisyjna płyta), galerie bez świetlika', () => {
    expect(boxes.skylights).toHaveLength(1)
    const atrium = layout.modules.find(m => m.roomId === 'atrium')!
    const hole = skylightRect(atrium.bounds)
    expect(hole.width).toBeCloseTo(atrium.bounds.width * SKYLIGHT_RATIO)
    expect(boxes.skylightCenters[0]).toMatchObject({ x: 12, z: 12, y: 8 })
    // pasy sufitu nie zakrywają otworu
    const covering = boxes.ceilings.filter(b => b.minY === 8 && b.minX < 12 && b.maxX > 12 && b.minZ < 12 && b.maxZ > 12)
    expect(covering).toHaveLength(0)
  })
  it('ściany z listy walls, listwy przypodłogowe 0,12 m, ramy portali i nadproża nad otworami', () => {
    expect(boxes.wallsPlaster.length + boxes.wallsConcrete.length).toBeGreaterThanOrEqual(layout.walls.length)
    expect(boxes.wallsConcrete.length).toBeGreaterThan(0) // beton akcentowy w atrium
    expect(boxes.skirting).toHaveLength(layout.walls.length)
    for (const s of boxes.skirting) expect(s.maxY).toBe(0.12)
    expect(boxes.steel).toHaveLength(layout.doors.length * 3)
    for (const door of layout.doors) {
      const lintel = boxes.wallsPlaster.find(b => b.minY > door.height && b.minX <= door.bounds.x + 1e-6 && b.maxX >= door.bounds.x + door.bounds.width - 1e-6 && b.minZ <= door.bounds.z + 1e-6)
      expect(lintel, door.id).toBeDefined()
      expect(lintel!.maxY).toBe(8) // wyższy z łączonych modułów (atrium)
    }
  })
  it('otwory drzwi są wolne od ścian (szerokość przejścia ≥ 3,2 m)', () => {
    for (const door of layout.doors) {
      const b = door.bounds
      const cx = b.x + b.width / 2, cz = b.z + b.depth / 2
      for (const w of layout.walls) {
        const inside = cx > w.bounds.x && cx < w.bounds.x + w.bounds.width && cz > w.bounds.z && cz < w.bounds.z + w.bounds.depth
        expect(inside, `${door.id} vs ${w.id}`).toBe(false)
      }
    }
  })
})

describe('mergeBoxes', () => {
  const unit = { minX: 0, minY: 0, minZ: 0, maxX: 1, maxY: 2, maxZ: 3 }
  it('24 wierzchołki i 36 indeksów na bryłę; obwiednia zgodna', () => {
    const g = mergeBoxes([unit, { ...unit, minX: 5, maxX: 6 }])
    expect(g.getAttribute('position').count).toBe(48)
    expect(g.index!.count).toBe(72)
    g.computeBoundingBox()
    expect(g.boundingBox!.min.toArray()).toEqual([0, 0, 0])
    expect(g.boundingBox!.max.toArray()).toEqual([6, 2, 3])
  })
  it('pomija dolną/górną ścianę na życzenie; UV w metrach świata', () => {
    const g = mergeBoxes([unit], { skip: ['down'], uvMeters: 2 })
    expect(g.getAttribute('position').count).toBe(20)
    const uv = g.getAttribute('uv')
    expect(Math.max(...Array.from({ length: uv.count }, (_, i) => uv.getX(i)))).toBeLessThanOrEqual(1.5)
  })
  it('normalne wskazują na zewnątrz bryły', () => {
    const g = mergeBoxes([unit])
    const p = g.getAttribute('position'), n = g.getAttribute('normal')
    for (let i = 0; i < p.count; i++) {
      const outward = (p.getX(i) - 0.5) * n.getX(i) + (p.getY(i) - 1) * n.getY(i) + (p.getZ(i) - 1.5) * n.getZ(i)
      expect(outward).toBeGreaterThan(0)
    }
  })
  it('winding trójkątów zgodny z normalnymi', () => {
    const g = mergeBoxes([unit])
    const p = g.getAttribute('position'), n = g.getAttribute('normal'), idx = g.index!
    for (let t = 0; t < idx.count; t += 3) {
      const [a, b, c] = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)] as [number, number, number]
      const e1 = [p.getX(b) - p.getX(a), p.getY(b) - p.getY(a), p.getZ(b) - p.getZ(a)] as const
      const e2 = [p.getX(c) - p.getX(a), p.getY(c) - p.getY(a), p.getZ(c) - p.getZ(a)] as const
      const cross = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]] as const
      expect(cross[0] * n.getX(a) + cross[1] * n.getY(a) + cross[2] * n.getZ(a)).toBeGreaterThan(0)
    }
  })
})

describe('światło Modern Gallery', () => {
  it('wartości z art direction §2', () => {
    expect(LIGHT_SPECS).toMatchObject({
      hemisphereSky: '#FFFDF8', hemisphereGround: '#D9D4CB', hemisphereSkyIntensity: 0.65, hemisphereGroundIntensity: 0.35,
      sun: '#FFF8EE', sunIntensity: 1.1, spot: '#FFF0DC',
    })
  })
  it('kandydaci: światła point z layoutu; w salach bez nich reflektor przed eksponatem (rzeźba ma własny rig §6.2)', () => {
    const only = { ...layout, lights: layout.lights.filter(l => l.type === 'point' && l.roomId === 'atrium') }
    const candidates = lightCandidates(only)
    expect(candidates.filter(c => c.id.startsWith('layout.'))).toHaveLength(4)
    expect(candidates.filter(c => c.id.startsWith('exhibit.'))).toHaveLength(layout.exhibits.length)
    expect(candidates.some(c => c.id === 'sculpture.atrium')).toBe(false)
    const full = lightCandidates(layout)
    expect(full.filter(c => c.id.startsWith('layout.')).length).toBe(layout.lights.filter(l => l.type === 'point').length)
    expect(lightCandidates({ ...layout, lights: layout.lights.filter(l => l.type === 'ambient') }).length)
      .toBe(layout.exhibits.length)
  })
  it('reflektor na froncie eksponatu, pod sufitem (F-15: prześwit od tynku)', () => {
    const e = layout.exhibits[0]!
    const p = exhibitSpotPosition(e, 4.2)
    expect(p[1]).toBeCloseTo(Math.min(SPOT_HEIGHT, 4.2 - 1.35))
    expect(p[1]).toBeLessThanOrEqual(4.2 - 1.35)
    expect(Math.hypot(p[0] - e.position[0], p[2] - e.position[2])).toBeCloseTo(e.size[2] / 2 + 1.4)
  })

  it('F-15: światła layoutu blisko sufitu są opuszczane', () => {
    const tall = {
      ...layout,
      lights: [{ roomId: 'atrium', type: 'point' as const, position: [12, 7.6, 12] as [number, number, number], color: '#fff', intensity: 1 }],
    }
    const [c] = lightCandidates(tall)
    expect(c!.position[1]).toBeLessThan(7.6)
    expect(c!.position[1]).toBeLessThanOrEqual(SPOT_HEIGHT)
  })
  it('pula: najbliższe w zasięgu, deterministycznie, ograniczona liczebnością', () => {
    const c = lightCandidates(layout)
    const picks = pickNearestLights(c, [12, 1.65, 12], QUALITY_PRESETS.high.spotLights)
    expect(picks.length).toBeLessThanOrEqual(QUALITY_PRESETS.high.spotLights)
    expect(picks.slice(0, 4).every(p => p.roomId === 'atrium')).toBe(true) // najpierw cztery światła atrium
    expect(pickNearestLights(c, [12, 1.65, 12], 2)).toHaveLength(2)
    expect(pickNearestLights(c, [500, 1.65, 500], 4)).toEqual([])
    expect(pickNearestLights(c, [12, 1.65, 12], 0)).toEqual([])
    expect(pickNearestLights(c, [12, 1.65, 12], 4)).toEqual(pickNearestLights([...c].reverse(), [12, 1.65, 12], 4))
    expect(SPOT_DISTANCE).toBeGreaterThan(0)
  })
  it('snapToTexel przyciąga do siatki', () => {
    expect(snapToTexel(10.03, 0.1)).toBeCloseTo(10)
    expect(snapToTexel(10.06, 0.1)).toBeCloseTo(10.1)
    expect(snapToTexel(3.3, 0)).toBe(3.3)
  })
})

describe('presety jakości', () => {
  it('low bez cieni, medium/high z cieniem od jednego źródła; liczba świateł, DPR i instancje rosną', () => {
    expect(QUALITY_PRESETS.low.shadows).toBe(false)
    expect(QUALITY_PRESETS.medium.shadows && QUALITY_PRESETS.high.shadows).toBe(true)
    expect(QUALITY_PRESETS.low.maxLights).toBe(QUALITY_PRESETS.low.spotLights)
    expect(QUALITY_PRESETS.low.spotLights).toBeLessThan(QUALITY_PRESETS.medium.spotLights)
    expect(QUALITY_PRESETS.medium.spotLights).toBeLessThan(QUALITY_PRESETS.high.spotLights)
    expect(QUALITY_PRESETS.low.dpr[1]).toBeLessThanOrEqual(QUALITY_PRESETS.medium.dpr[1])
    expect(QUALITY_PRESETS.medium.dpr[1]).toBeLessThanOrEqual(QUALITY_PRESETS.high.dpr[1])
    expect(QUALITY_PRESETS.low.maxInstances).toBe(1000)
    expect(QUALITY_PRESETS.medium.maxInstances).toBe(2000)
    expect(QUALITY_PRESETS[DEFAULT_QUALITY]).toBeDefined()
  })
})

describe('materiały', () => {
  it('paleta zgodna z installations-mvp §6.1 (PBR + envMapIntensity)', () => {
    expect(MATERIAL_SPECS.wall).toMatchObject({ color: '#EDEBE6', roughness: 0.9, metalness: 0, envMapIntensity: 0.35 })
    expect(MATERIAL_SPECS.floor).toMatchObject({ color: '#CFCBC4', roughness: 0.82, metalness: 0.02, envMapIntensity: 0.35 })
    expect(MATERIAL_SPECS.concrete.color).toBe('#B8B3AA')
    expect(MATERIAL_SPECS.ceiling).toMatchObject({
      color: '#E3E0D9', roughness: 0.95, envMapIntensity: 0.5, emissive: '#E8E5DE', emissiveIntensity: 0.14,
    })
    expect(MATERIAL_SPECS.oak).toMatchObject({ color: '#B08B5E', roughness: 0.62, envMapIntensity: 0.55 })
    expect(MATERIAL_SPECS.steel).toMatchObject({ color: '#242422', roughness: 0.45, metalness: 0.65, envMapIntensity: 0.7 })
    expect(MATERIAL_SPECS.brass).toMatchObject({ color: '#A8844A', roughness: 0.32, metalness: 0.85, envMapIntensity: 0.9 })
    expect(MATERIAL_SPECS.glass).toMatchObject({ color: '#E8F0F2', roughness: 0.08, transparent: true, opacity: 0.24, envMapIntensity: 1.1 })
    expect(MATERIAL_SPECS.skylight).toMatchObject({ emissive: '#FFFDF7', emissiveIntensity: 0.85, envMapIntensity: 0 })
    expect(MATERIAL_SPECS.ceramic).toMatchObject({ color: '#F2EFE9', roughness: 0.38, envMapIntensity: 0.45 })
    expect(MATERIAL_SPECS.tea).toMatchObject({ color: '#6E5A3E', roughness: 0.42, envMapIntensity: 0.4 })
    expect(MATERIAL_SPECS.water).toMatchObject({
      color: '#9AC2D6',
      roughness: 0.1,
      metalness: 0.05,
      transparent: true,
      opacity: 0.55,
      envMapIntensity: 0.85,
    })
    expect(MATERIAL_SPECS.waterLow).toMatchObject({ color: '#9AC2D6', roughness: 0.35, envMapIntensity: 0.85 })
    expect('transparent' in MATERIAL_SPECS.waterLow).toBe(false)
    expect(MATERIAL_SPECS.screen.color).toBe('#1C232B')
    expect(MATERIAL_SPECS.plaque.color).toBe('#F7F6F2')
  })
  it('getMaterials zwraca wspólny zestaw z envMapIntensity, dispose pozwala zbudować od nowa', () => {
    const a = getMaterials()
    expect(getMaterials()).toBe(a)
    expect(a.wall.color.getHexString()).toBe('edebe6')
    expect(a.wall.envMapIntensity).toBe(0.35)
    expect(a.brass.envMapIntensity).toBe(0.9)
    expect(a.glass.transparent).toBe(true)
    expect(a.glass.depthWrite).toBe(false)
    expect(a.water.transparent).toBe(true)
    expect(a.waterLow.transparent).toBe(false)
    disposeMaterials()
    expect(getMaterials()).not.toBe(a)
    disposeMaterials()
  })
})

describe('rzeźba atrium', () => {
  it('deterministyczna, wysokość 2,2–4,8 m rośnie z wiekiem', () => {
    expect(sculpturePlan(42, 30)).toEqual(sculpturePlan(42, 30))
    expect(sculpturePlan(42, 30)).not.toEqual(sculpturePlan(43, 30))
    expect(sculpturePlan(1, 1).height).toBeGreaterThanOrEqual(SCULPTURE_MIN_HEIGHT)
    expect(sculpturePlan(1, 500).height).toBe(SCULPTURE_MAX_HEIGHT)
    expect(sculpturePlan(1, 60).height).toBeGreaterThan(sculpturePlan(1, 20).height)
    expect(sculpturePlan(7, undefined).height).toBe(SCULPTURE_DEFAULT_HEIGHT)
    expect(sculpturePlan(7, undefined).pieces).toHaveLength(SCULPTURE_DEFAULT_LEVELS)
    expect(sculpturePlan(7, 30).pieces.every(p => p.shape === 'cylinder')).toBe(true)
    expect(sculpturePlan(7, 30).pieces.every(p => p.material === 'oak' || p.material === 'concrete')).toBe(true)
    expect(sculpturePlan(7, 30).rings.length).toBeGreaterThanOrEqual(2)
    expect(sculpturePlan(7, 30).rings.length).toBeLessThanOrEqual(3)
  })
  it('stoi w środku modułu atrium', () => {
    expect(atriumCenter(layout)).toEqual({ x: 12, z: 12 })
    expect(atriumCenter({ rooms: [], modules: [] })).toBeNull()
  })
})

