import type { Exhibit, MuseumLayout } from '../../core/schema'
import { forwardVector } from '../../camera'

type Rect = Exhibit['space']['footprint']

/** Zasięg interakcji `E`: odległość od obrysu eksponatu (m). Zwiedzający stoi na prześwicie ≥ 2,2 m od ściany, więc ≥ 3 m. */
export const INTERACT_RANGE = 3.2
/** Połowa pola widzenia interakcji (rad, ≈ 50°): eksponat musi leżeć w stożku wokół kierunku patrzenia. */
export const INTERACT_HALF_FOV = 0.87

export interface Viewer { readonly x: number; readonly z: number; readonly yaw: number }

export function nearestPointOnRect(rect: Rect, x: number, z: number): [number, number] {
  return [Math.min(rect.x + rect.width, Math.max(rect.x, x)), Math.min(rect.z + rect.depth, Math.max(rect.z, z))]
}

export function distanceToRect(rect: Rect, x: number, z: number): number {
  const [px, pz] = nearestPointOnRect(rect, x, z)
  return Math.hypot(px - x, pz - z)
}

/**
 * Najbliższy eksponat w zasięgu i polu widzenia (kierunek do najbliższego punktu jego obrysu). Wewnątrz obrysu
 * (np. oś życia, po której się idzie) eksponat jest zawsze w polu widzenia. Remis rozstrzyga id.
 */
export function nearestExhibit(
  exhibits: readonly Exhibit[],
  viewer: Viewer,
  range: number = INTERACT_RANGE,
  halfFov: number = INTERACT_HALF_FOV,
): Exhibit | undefined {
  const [fx, fz] = forwardVector(viewer.yaw)
  let best: { exhibit: Exhibit; d: number } | undefined
  for (const exhibit of exhibits) {
    if (exhibit.interaction !== 'inspect' && exhibit.interaction !== 'activate') continue
    const rect = exhibit.space.footprint
    const [px, pz] = nearestPointOnRect(rect, viewer.x, viewer.z)
    const dx = px - viewer.x, dz = pz - viewer.z
    const d = Math.hypot(dx, dz)
    if (d > range) continue
    if (d > 1e-6) {
      const cos = (dx * fx + dz * fz) / d
      if (Math.acos(Math.min(1, Math.max(-1, cos))) > halfFov) continue
    }
    if (!best || d < best.d - 1e-9 || (Math.abs(d - best.d) <= 1e-9 && exhibit.id < best.exhibit.id)) best = { exhibit, d }
  }
  return best?.exhibit
}

/** Sala, w której stoi punkt (po obrysach modułów, granice półotwarte); bez trafienia: undefined. */
export function roomAt(layout: Pick<MuseumLayout, 'modules'>, x: number, z: number): string | undefined {
  return layout.modules.find(m => x >= m.bounds.x && x < m.bounds.x + m.bounds.width && z >= m.bounds.z && z < m.bounds.z + m.bounds.depth)?.roomId
}

/** Sale bez żadnego eksponatu (poza atrium) = brak danych; renderer pokazuje w nich tabliczkę `room.empty`. */
export function findEmptyRooms(layout: MuseumLayout): MuseumLayout['rooms'] {
  const occupied = new Set(layout.exhibits.map(e => e.roomId))
  return layout.rooms.filter(room => room.kind !== 'atrium' && !occupied.has(room.id))
}
