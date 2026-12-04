import { describe, expect, it } from 'vitest'
import { PerspectiveCamera } from 'three'
import {
  PHOTO_SHOTS,
  PHOTO_SHOT_IDS,
  aspectRatio,
  capturePixelSize,
  getPhotoShot,
} from './photo-shots'
import { applyWorldPose, snapshotCamera, restoreCamera } from './capture'
import { localToWorld, worldPoseForShot, type ShotAnchors } from './shot-world'

describe('Foto F — presety §6.4', () => {
  it('ma dokładnie 7 shotów z wymaganymi id', () => {
    expect(PHOTO_SHOTS).toHaveLength(7)
    expect(PHOTO_SHOT_IDS).toHaveLength(7)
    for (const id of PHOTO_SHOT_IDS) {
      expect(getPhotoShot(id)?.id).toBe(id)
    }
    expect(getPhotoShot('nope')).toBeUndefined()
  })

  it('FOV i proporcje zgodne z installations-mvp §6.4', () => {
    expect(getPhotoShot('shot.atr.hero.16x9')).toMatchObject({ fov: 52, aspect: '16:9' })
    expect(getPhotoShot('shot.atr.sculpt.9x16')).toMatchObject({ fov: 58, aspect: '9:16' })
    expect(getPhotoShot('shot.atr.sculpt.detail.16x9')).toMatchObject({ fov: 40 })
    expect(getPhotoShot('shot.scale.finale.9x16')).toMatchObject({
      fov: 72, position: [0.35, 3.4, 7.8], lookAt: [0, 3.2, -9.5],
    })
    expect(getPhotoShot('shot.scale.finale.16x9')).toMatchObject({ fov: 64, position: [0.35, 3.4, 7.4] })
    expect(getPhotoShot('shot.scale.macro.16x9')).toMatchObject({ fov: 36 })
    expect(getPhotoShot('shot.scale.macro.9x16')).toMatchObject({ fov: 42 })
  })
})

describe('capturePixelSize — 9:16 / 1:1 / 16:9 / 4:5', () => {
  it('dłuższa krawędź 1920', () => {
    expect(capturePixelSize('16:9')).toEqual({ width: 1920, height: 1080 })
    expect(capturePixelSize('9:16')).toEqual({ width: 1080, height: 1920 })
    expect(capturePixelSize('1:1')).toEqual({ width: 1920, height: 1920 })
    expect(capturePixelSize('4:5')).toEqual({ width: 1536, height: 1920 })
  })

  it('aspectRatio', () => {
    expect(aspectRatio('16:9')).toBeCloseTo(16 / 9)
    expect(aspectRatio('9:16')).toBeCloseTo(9 / 16)
    expect(aspectRatio('1:1')).toBe(1)
    expect(aspectRatio('4:5')).toBeCloseTo(0.8)
  })
})

describe('shot-world', () => {
  it('localToWorld yaw 0 nie zmienia XZ poza przesunięciem', () => {
    expect(localToWorld([1, 2, 3], [10, 0, 20], 0)).toEqual([11, 2, 23])
  })

  it('worldPoseForShot atrium i scale', () => {
    const anchors: ShotAnchors = {
      atrium: [12, 0, 12],
      scaleHero: { origin: [5, 0, 8], yaw: 0 },
    }
    const atr = getPhotoShot('shot.atr.hero.16x9')!
    const atrPose = worldPoseForShot(atr, anchors)!
    expect(atrPose.position[0]).toBeCloseTo(12)
    expect(atrPose.position[1]).toBeCloseTo(1.65)
    expect(atrPose.position[2]).toBeCloseTo(12 + 8.2)
    expect(atrPose.fov).toBe(52)

    const sc = getPhotoShot('shot.scale.macro.16x9')!
    const scPose = worldPoseForShot(sc, anchors)!
    expect(scPose.position[0]).toBeCloseTo(5.12)
    expect(scPose.lookAt[1]).toBeCloseTo(1.05)

    expect(worldPoseForShot(sc, { atrium: [0, 0, 0], scaleHero: null })).toBeNull()
  })
})

describe('applyWorldPose / snapshot', () => {
  it('ustawia kamerę i przywraca snapshot', () => {
    const cam = new PerspectiveCamera(70, 16 / 9, 0.05, 200)
    const snap = snapshotCamera(cam)
    applyWorldPose(cam, {
      position: [1, 2, 3],
      lookAt: [0, 1.65, 0],
      fov: 52,
      aspect: '16:9',
    })
    expect(cam.fov).toBe(52)
    expect(cam.position.y).toBeCloseTo(2)
    restoreCamera(cam, snap)
    expect(cam.fov).toBe(70)
    expect(cam.position.x).toBeCloseTo(snap.position[0])
  })
})
