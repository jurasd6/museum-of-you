import type { Exhibit, MuseumLayout } from '../../core/schema'
import { LIGHT_SPECS } from '../materials/palette'
import { ATR_AMBIENT } from './rig'

export { LIGHT_SPECS } from '../materials/palette'
export {
  ATR_AMBIENT,
  ATR_SCULPT_FILL,
  ATR_SCULPT_SPOT,
  GALLERY_KELVIN,
  RIG_CANDELA,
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
} from './rig'
export type { AmbientRoomKind, AmbientSunHemi } from './rig'

type Layout = Pick<MuseumLayout, 'lights' | 'exhibits' | 'modules' | 'rooms'>
export type Vec3 = readonly [x: number, y: number, z: number]

/**
 * Światła miejscowe (reflektory nad eksponatami). Intensywność w layoucie: 1 = nominalny reflektor sufitowy.
 * Rendererowi wystarcza stała, mała pula świateł — przydzielana najbliższym kandydatom — więc koszt nie rośnie z muzeum.
 */
export interface LightCandidate {
  readonly id: string
  readonly roomId: string
  readonly position: Vec3
  readonly color: string
  readonly intensity: number
}

/** Wysokość reflektora nad podłogą — nisko pod sufitem, żeby nie robić plam na tynku (F-15). */
export const SPOT_HEIGHT = 2.9
export const SPOT_FRONT_OFFSET = 1.4
/** Zasięg reflektora (m) i odległość, powyżej której pula go nie bierze. */
export const SPOT_DISTANCE = 7.5
export const SPOT_MAX_PICK_DISTANCE = 16
/** Minimalny prześwit światła punktowego pod sufitem (m) — F-15: mniej plam na tynku. */
export const SPOT_CEILING_CLEARANCE = 1.35

/** Opuszcza Y reflektora pod sufit, żeby PointLight nie wypalał tynku. */
export function clampSpotHeight(y: number, ceilingHeight: number): number {
  const maxY = Math.min(SPOT_HEIGHT, ceilingHeight - SPOT_CEILING_CLEARANCE)
  return Math.min(y, Math.max(1.8, maxY))
}

/** Światło przed eksponatem: na osi jego frontu (lokalne +Z obrócone o yaw), pod sufitem. */
export function exhibitSpotPosition(exhibit: Exhibit, ceilingHeight: number): Vec3 {
  const [x, , z] = exhibit.position
  const front = exhibit.size[2] / 2 + SPOT_FRONT_OFFSET
  return [x + Math.sin(exhibit.yaw) * front, clampSpotHeight(SPOT_HEIGHT, ceilingHeight), z + Math.cos(exhibit.yaw) * front]
}

/**
 * Kandydaci: światła `point` z layoutu; w salach, które żadnego nie mają, reflektor przed każdym eksponatem.
 * Światła `ambient` z layoutu pomijamy — światło ogólne to półkula (art direction §2).
 * F-15: Y layoutu jest opuszczane pod sufit (generator nadal stawia h−0.4).
 */
export function lightCandidates(layout: Layout): LightCandidate[] {
  const points = layout.lights.filter(l => l.type === 'point')
  const lit = new Set(points.map(l => l.roomId))
  const heightOf = (roomId: string) => layout.modules.find(m => m.roomId === roomId)?.height ?? 4.2
  const out: LightCandidate[] = points.map((l, i) => {
    const h = heightOf(l.roomId)
    const [x, y, z] = l.position
    return {
      id: `layout.${i}`,
      roomId: l.roomId,
      position: [x, clampSpotHeight(y, h), z] as Vec3,
      color: l.color,
      // Lekko ciszej przy suficie — mniej jaskrawych plam (F-15).
      intensity: l.intensity * 0.82,
    }
  })
  for (const exhibit of layout.exhibits) {
    if (lit.has(exhibit.roomId)) continue
    out.push({ id: `exhibit.${exhibit.id}`, roomId: exhibit.roomId, position: exhibitSpotPosition(exhibit, heightOf(exhibit.roomId)), color: LIGHT_SPECS.spot, intensity: 0.85 })
  }
  // Rzeźba atrium ma własny rig §6.2 (AtriumSculpture) — nie dublujemy w puli.
  return out
}

const distance2 = (a: Vec3, b: Vec3) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2

/** Do `count` najbliższych świateł w zasięgu; remis rozstrzyga id (deterministycznie). */
export function pickNearestLights(candidates: readonly LightCandidate[], at: Vec3, count: number, maxDistance: number = SPOT_MAX_PICK_DISTANCE): LightCandidate[] {
  const limit = maxDistance * maxDistance
  return candidates
    .map(c => ({ c, d: distance2(c.position, at) }))
    .filter(e => e.d <= limit)
    .sort((a, b) => a.d - b.d || (a.c.id < b.c.id ? -1 : 1))
    .slice(0, Math.max(0, count))
    .map(e => e.c)
}

/** Przyciąga współrzędną do siatki texeli mapy cieni, żeby cienie nie migotały przy ruchu gracza. */
export const snapToTexel = (value: number, texel: number): number => (texel > 0 ? Math.round(value / texel) * texel : value)

/**
 * @deprecated F-12: użyj `ambientForRoomKind(...).sunOffset` (atr.sun / sc.sun z §6.2).
 * Zostawione jako alias atr.sun dla starych importów.
 */
export const SUN_OFFSET: Vec3 = ATR_AMBIENT.sunOffset
