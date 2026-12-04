import { describe, expect, it } from 'vitest'
import { TRIS_CAP } from '../museum/lighting'
import { objectModelTris } from '../museum/exhibits/views/objects'
import { estimateSculptureTris, sculpturePlan, sculptureTrisCap } from './sculpture'
import {
  ATRIUM_SCULPTURE_TRIS,
  FRAME_BUDGETS,
  INSTANCE_CAPS,
  ROOM_BUDGETS,
  SCALE_INSTALLATION_TRIS,
  frameBudget,
  isRoomKindBudget,
} from './budgets'
import { QUALITY_PRESETS, type Quality } from './quality'

const QUALITIES: readonly Quality[] = ['low', 'medium', 'high']

describe('FRAME_BUDGETS (§1.3 / §46)', () => {
  it('DPR i limity rosną Low → Medium → High', () => {
    expect(FRAME_BUDGETS.low.maxDpr).toBe(1)
    expect(FRAME_BUDGETS.medium.maxDpr).toBe(1.5)
    expect(FRAME_BUDGETS.high.maxDpr).toBe(2)
    expect(FRAME_BUDGETS.low.maxDrawCalls).toBe(90)
    expect(FRAME_BUDGETS.medium.maxDrawCalls).toBe(160)
    expect(FRAME_BUDGETS.high.maxDrawCalls).toBe(250)
    expect(FRAME_BUDGETS.low.maxTriangles).toBe(120_000)
    expect(FRAME_BUDGETS.medium.maxTriangles).toBe(350_000)
    expect(FRAME_BUDGETS.high.maxTriangles).toBe(800_000)
  })

  it('QUALITY_PRESETS.dpr[1] = FRAME_BUDGETS.maxDpr', () => {
    for (const q of QUALITIES) {
      expect(QUALITY_PRESETS[q].dpr[1]).toBe(FRAME_BUDGETS[q].maxDpr)
      expect(QUALITY_PRESETS[q].maxInstances).toBe(INSTANCE_CAPS[q])
    }
  })

  it('frametime: Low ≤33.3 ms (30 FPS), High ≤16.7 ms (60 FPS)', () => {
    expect(FRAME_BUDGETS.low.targetFrameMs).toBeCloseTo(1000 / 30, 5)
    expect(FRAME_BUDGETS.high.targetFrameMs).toBeCloseTo(1000 / 60, 5)
    expect(FRAME_BUDGETS.medium.targetFrameMs).toBeLessThanOrEqual(FRAME_BUDGETS.low.targetFrameMs)
  })

  it('tabliczki: Low 256, Med/High 512 (§1.3)', () => {
    expect(frameBudget('low').maxPlaqueTextureEdge).toBe(256)
    expect(frameBudget('medium').maxPlaqueTextureEdge).toBe(512)
    expect(frameBudget('high').maxPlaqueTextureEdge).toBe(512)
  })
})

describe('ROOM_BUDGETS (§2 / §6.3)', () => {
  it('Atrium i Scale mają twarde capy §6.3', () => {
    expect(ROOM_BUDGETS.atrium.maxTriangles).toEqual({ low: 6500, medium: 12_000, high: 18_000 })
    expect(ROOM_BUDGETS.scale.maxTriangles).toEqual({ low: 55_000, medium: 140_000, high: 250_000 })
    expect(ROOM_BUDGETS.atrium.maxDrawCalls.low).toBe(22)
    expect(ROOM_BUDGETS.scale.maxDrawCalls.low).toBe(25)
  })

  it('SCALE_INSTALLATION_TRIS = TRIS_CAP.scaleInstallation', () => {
    for (const q of QUALITIES) {
      expect(SCALE_INSTALLATION_TRIS[q]).toBe(TRIS_CAP.scaleInstallation[q])
      expect(ATRIUM_SCULPTURE_TRIS[q]).toBe(TRIS_CAP.atriumSculpture[q])
    }
  })

  it('isRoomKindBudget rozpoznaje 6 sal MVP', () => {
    for (const kind of Object.keys(ROOM_BUDGETS)) expect(isRoomKindBudget(kind)).toBe(true)
    expect(isRoomKindBudget('lobby')).toBe(false)
  })
})

describe('Audyt LOD / instancingu (szacunek)', () => {
  it('rzeźba atrium trzyma cap §6.3 na każdym presecie', () => {
    const plan = sculpturePlan(42, 40)
    for (const q of QUALITIES) {
      expect(estimateSculptureTris(plan, q)).toBeLessThanOrEqual(sculptureTrisCap(q))
      expect(sculptureTrisCap(q)).toBe(ATRIUM_SCULPTURE_TRIS[q])
    }
  })

  it('matryca Scale Low: ≤1000×LOD cup ≤ 45k instalacji (§6.3)', () => {
    const per = objectModelTris('cup', 'low')
    expect(INSTANCE_CAPS.low * per).toBeLessThanOrEqual(SCALE_INSTALLATION_TRIS.low)
  })

  it('Low cup ≤ 36 tris (LOD cylinder), High bogatszy', () => {
    const low = objectModelTris('cup', 'low')
    const high = objectModelTris('cup', 'high')
    expect(low).toBeLessThanOrEqual(36)
    expect(high).toBeGreaterThan(low)
  })
})
