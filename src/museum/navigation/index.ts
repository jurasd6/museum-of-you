import type { Exhibit, MuseumLayout } from '../../core/schema'
import { forwardVector, spawnState } from '../../camera'
import { PLAYER_RADIUS, isPositionFree } from '../physics'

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

export interface TravelDestination { readonly x: number; readonly z: number; readonly yaw: number }

const TRAVEL_SEARCH_RADIUS = 6
const TRAVEL_SEARCH_STEP = 0.25

/**
 * Miejsce teleportu do sali (mapa 2D): wejście sali `room.entrance`, a gdy zajęte — najbliższa wolna pozycja
 * (siatka co 0,25 m, rosnące promienie, bez wychodzenia poza obrys sali). Kierunek: do środka sali.
 * Atrium → spawn. Nieznana sala lub brak wolnego miejsca → undefined.
 */
export function travelDestination(layout: MuseumLayout, roomId: string): TravelDestination | undefined {
  const room = layout.rooms.find(r => r.id === roomId)
  if (!room) return undefined
  if (room.kind === 'atrium') {
    const s = spawnState(layout)
    return { x: s.x, z: s.z, yaw: s.yaw }
  }
  const b = room.bounds
  const centre = { x: b.x + b.width / 2, z: b.z + b.depth / 2 }
  const inside = (x: number, z: number) => x > b.x && x < b.x + b.width && z > b.z && z < b.z + b.depth
  const [ex, , ez] = room.entrance
  const yawToward = (x: number, z: number) => {
    const dx = centre.x - x, dz = centre.z - z
    return Math.hypot(dx, dz) < 1e-6 ? 0 : Math.atan2(-dx, -dz) // yaw 0 = północ (−Z), dodatni = w lewo
  }
  const free = (x: number, z: number) => inside(x, z) && isPositionFree(layout.collision, [x, z], PLAYER_RADIUS)
  if (free(ex, ez)) return { x: ex, z: ez, yaw: yawToward(ex, ez) }
  let best: { x: number; z: number; d: number } | undefined
  const n = Math.ceil(TRAVEL_SEARCH_RADIUS / TRAVEL_SEARCH_STEP)
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const x = ex + i * TRAVEL_SEARCH_STEP, z = ez + j * TRAVEL_SEARCH_STEP
      const d = Math.hypot(x - ex, z - ez)
      if (d > TRAVEL_SEARCH_RADIUS || (best && d >= best.d) || !free(x, z)) continue
      best = { x, z, d }
    }
  }
  return best && { x: best.x, z: best.z, yaw: yawToward(best.x, best.z) }
}
