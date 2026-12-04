import { describe, expect, it } from 'vitest'
import {
  ATR_AMBIENT,
  ATR_SCULPT_FILL,
  ATR_SCULPT_SPOT,
  SC_AMBIENT,
  SC_HERO_FILL,
  SC_HERO_SPOT,
  SC_MATRIX_FILL,
  SC_MATRIX_SPOT_A,
  SC_MATRIX_SPOT_B,
  TRIS_CAP,
  ambientForRoomKind,
  atriumLocalLights,
  scaleLocalLights,
  sunIntensityFor,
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

  it('F-12: atr.sun/hemi i sc.sun/hemi — pozycje i Low vs Med/High', () => {
    expect(ATR_AMBIENT).toMatchObject({
      sunOffset: [2.5, 10, 4],
      sunIntensityLow: 0.95,
      sunIntensityMedHigh: 1.1,
      hemiSkyIntensity: 0.65,
      hemiGroundIntensity: 0.35,
      sunColor: '#FFF8EE',
    })
    expect(SC_AMBIENT).toMatchObject({
      sunOffset: [-1.5, 9.5, 6],
      sunIntensityLow: 0.9,
      sunIntensityMedHigh: 1.05,
      hemiSkyIntensity: 0.6,
      hemiGroundIntensity: 0.32,
    })
    expect(ambientForRoomKind('atrium')).toBe(ATR_AMBIENT)
    expect(ambientForRoomKind('habits')).toBe(ATR_AMBIENT)
    expect(ambientForRoomKind('scale')).toBe(SC_AMBIENT)
    expect(sunIntensityFor(ATR_AMBIENT, 'low')).toBe(0.95)
    expect(sunIntensityFor(ATR_AMBIENT, 'high')).toBe(1.1)
    expect(sunIntensityFor(SC_AMBIENT, 'low')).toBe(0.9)
    expect(sunIntensityFor(SC_AMBIENT, 'medium')).toBe(1.05)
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
