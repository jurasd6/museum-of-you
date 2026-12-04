import type { Exhibit, MuseumLayout } from '../../core/schema'
import { atriumCenter } from '../AtriumSculpture'
import type { PhotoShot, Vec3 } from './photo-shots'

export interface ShotAnchors {
  /** Środek atrium (podłoga Y=0). */
  readonly atrium: Vec3
  /** Środek cokołu Hero Scale Room + yaw ekspozycji. */
  readonly scaleHero: { readonly origin: Vec3; readonly yaw: number } | null
}

/** Lokalne (x,z) → świat przy yaw Object3D (przód lokalny = +Z). */
export function localToWorld(local: Vec3, origin: Vec3, yaw: number): Vec3 {
  const c = Math.cos(yaw)
  const s = Math.sin(yaw)
  const x = local[0] * c + local[2] * s
  const z = -local[0] * s + local[2] * c
  return [origin[0] + x, origin[1] + local[1], origin[2] + z]
}

export function scaleHeroAnchor(layout: Pick<MuseumLayout, 'exhibits'>): ShotAnchors['scaleHero'] {
  const exhibit = layout.exhibits.find(e => e.type === 'scale-room') as Exhibit | undefined
  const ped = exhibit?.space.pedestalFootprint
  if (!exhibit || !ped) return null
  return {
    origin: [ped.x + ped.width / 2, 0, ped.z + ped.depth / 2],
    yaw: exhibit.yaw,
  }
}

export function shotAnchors(layout: MuseumLayout): ShotAnchors | null {
  const atr = atriumCenter(layout)
  if (!atr) return null
  return {
    atrium: [atr.x, 0, atr.z],
    scaleHero: scaleHeroAnchor(layout),
  }
}

export interface WorldCameraPose {
  readonly position: Vec3
  readonly lookAt: Vec3
  readonly fov: number
  readonly aspect: PhotoShot['aspect']
}

/** Lokalny preset §6.4 → pozycja/lookAt w świecie muzeum. */
export function worldPoseForShot(shot: PhotoShot, anchors: ShotAnchors): WorldCameraPose | null {
  if (shot.room === 'atrium') {
    return {
      position: localToWorld(shot.position, anchors.atrium, 0),
      lookAt: localToWorld(shot.lookAt, anchors.atrium, 0),
      fov: shot.fov,
      aspect: shot.aspect,
    }
  }
  if (!anchors.scaleHero) return null
  const { origin, yaw } = anchors.scaleHero
  return {
    position: localToWorld(shot.position, origin, yaw),
    lookAt: localToWorld(shot.lookAt, origin, yaw),
    fov: shot.fov,
    aspect: shot.aspect,
  }
}
