import type { Exhibit, MuseumLayout } from '../../core/schema'
import { LIGHT_SPECS } from '../materials/palette'

export { LIGHT_SPECS } from '../materials/palette'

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

export const SPOT_HEIGHT = 3.6
export const SPOT_FRONT_OFFSET = 1.4
/** Zasięg reflektora (m) i odległość, powyżej której pula go nie bierze. */
export const SPOT_DISTANCE = 9
export const SPOT_MAX_PICK_DISTANCE = 16

/** Światło przed eksponatem: na osi jego frontu (lokalne +Z obrócone o yaw), pod sufitem. */
export function exhibitSpotPosition(exhibit: Exhibit, ceilingHeight: number): Vec3 {
  const [x, , z] = exhibit.position
  const front = exhibit.size[2] / 2 + SPOT_FRONT_OFFSET
  return [x + Math.sin(exhibit.yaw) * front, Math.min(SPOT_HEIGHT, ceilingHeight - 0.4), z + Math.cos(exhibit.yaw) * front]
}

/**
 * Kandydaci: światła `point` z layoutu; w salach, które żadnego nie mają, reflektor przed każdym eksponatem.
 * Światła `ambient` z layoutu pomijamy — światło ogólne to półkula (art direction §2).
 */
export function lightCandidates(layout: Layout): LightCandidate[] {
  const points = layout.lights.filter(l => l.type === 'point')
  const lit = new Set(points.map(l => l.roomId))
  const out: LightCandidate[] = points.map((l, i) => ({ id: `layout.${i}`, roomId: l.roomId, position: l.position, color: l.color, intensity: l.intensity }))
  const heightOf = (roomId: string) => layout.modules.find(m => m.roomId === roomId)?.height ?? 4.2
  for (const exhibit of layout.exhibits) {
    if (lit.has(exhibit.roomId)) continue
    out.push({ id: `exhibit.${exhibit.id}`, roomId: exhibit.roomId, position: exhibitSpotPosition(exhibit, heightOf(exhibit.roomId)), color: LIGHT_SPECS.spot, intensity: 1 })
  }
  // Boczny akcent na rzeźbę atrium — czytelniejsze refleksy mosiądzu (E2-10).
  const atrium = layout.rooms.find(r => r.kind === 'atrium')
  if (atrium && !out.some(c => c.id === 'sculpture.atrium')) {
    const module = layout.modules.find(m => m.roomId === atrium.id)
    if (module) {
      const cx = module.bounds.x + module.bounds.width / 2
      const cz = module.bounds.z + module.bounds.depth / 2
      out.push({
        id: 'sculpture.atrium',
        roomId: atrium.id,
        position: [cx + 2.2, Math.min(3.8, (module.height ?? 8) * 0.45), cz + 1.6],
        color: LIGHT_SPECS.spot,
        intensity: 1.15,
      })
    }
  }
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

/** Kierunek światła dziennego: z góry, od strony południowo-zachodniej (stały — render deterministyczny). */
export const SUN_OFFSET: Vec3 = [-9, 16, 11]
