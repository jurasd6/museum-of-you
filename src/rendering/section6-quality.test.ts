import { describe, expect, it } from 'vitest'
import {
  ATR_SCULPT_FILL,
  ATR_SCULPT_SPOT,
  SC_HERO_FILL,
  SC_HERO_SPOT,
  SC_MATRIX_FILL,
  SC_MATRIX_SPOT_A,
  SC_MATRIX_SPOT_B,
  TRIS_CAP,
  atriumLocalLights,
  scaleLocalLights,
} from '../museum/lighting'
import { objectModelTris } from '../museum/exhibits/views/objects'
import {
  estimateSculptureTris,
  sculptureLod,
  sculpturePlan,
  sculptureTrisCap,
} from './sculpture'
import { LIGHT_SPECS } from '../museum/materials'

describe('E2-18 §6.2 rig świateł', () => {
  it('Atrium: Low=fill, Med/High=spot z kątem/penumbrą z kontraktu', () => {
    expect(atriumLocalLights('low')).toBe('fill')
    expect(atriumLocalLights('medium')).toBe('spot')
    expect(atriumLocalLights('high')).toBe('spot')
    expect(ATR_SCULPT_SPOT).toMatchObject({
      position: [3.2, 6.5, 2.8],
      target: [0, 2.4, 0],
      angle: 0.42,
      penumbra: 0.45,
      distance: 14,
      intensity: 1.2,
    })
    expect(ATR_SCULPT_FILL).toMatchObject({
      position: [2.0, 3.5, 2.0],
      distance: 8,
      intensity: 0.55,
    })
  })

  it('Scale Room: Low=fill, Med=spot+fill, High=spot+matrix', () => {
    expect(scaleLocalLights('low')).toBe('fill')
    expect(scaleLocalLights('medium')).toBe('spot+fill')
    expect(scaleLocalLights('high')).toBe('spot+matrix')
    expect(SC_HERO_SPOT.angle).toBe(0.35)
    expect(SC_HERO_SPOT.penumbra).toBe(0.55)
    expect(SC_HERO_SPOT.distance).toBe(6)
    expect(SC_HERO_FILL.distance).toBe(5)
    expect(SC_MATRIX_SPOT_A.angle).toBe(0.55)
    expect(SC_MATRIX_SPOT_B.color).toBe('#FFF8EE')
    expect(SC_MATRIX_FILL.intensity).toBe(0.45)
  })

  it('shadow bias Directional z §6.2', () => {
    expect(LIGHT_SPECS.shadowBias).toBe(-0.00015)
  })
})

describe('E2-18 §6.3 capy tris', () => {
  it('rzeźba atrium Low ≤ 2000 (szacunek LOD)', () => {
    const plan = sculpturePlan(42, 40)
    expect(estimateSculptureTris(plan, 'low')).toBeLessThanOrEqual(sculptureTrisCap('low'))
    expect(estimateSculptureTris(plan, 'medium')).toBeLessThanOrEqual(sculptureTrisCap('medium'))
    expect(estimateSculptureTris(plan, 'high')).toBeLessThanOrEqual(sculptureTrisCap('high'))
    expect(sculptureLod('low').halo).toBe(false)
    expect(sculptureLod('low').crown).toBe('box')
    expect(sculptureLod('high').plinthRadial).toBe(32)
  })

  it('matryca Scale Low: 1000×LOD cup ≤ 45k instalacji', () => {
    const per = objectModelTris('cup', 'low')
    expect(per).toBeLessThanOrEqual(36)
    expect(1000 * per).toBeLessThanOrEqual(TRIS_CAP.scaleInstallation.low)
    expect(objectModelTris('cup', 'high')).toBeGreaterThan(per)
  })
})
