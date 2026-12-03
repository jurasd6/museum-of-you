import type { Exhibit, MuseumLayout, Room } from '../core/schema'
import { interactionPoint, rectCenter, round4 } from '../museum/layout'

export const DEFAULT_GLIDE_DURATION_MS = 280

export type NavigationTransition = 'teleport' | 'glide'

export type NavigationDestination =
  | { readonly kind: 'room'; readonly id: string }
  | { readonly kind: 'exhibit'; readonly id: string }

export interface NavigationOptions {
  readonly reducedMotion?: boolean
  readonly durationMs?: number
}

export interface NavigationTarget {
  readonly kind: 'room' | 'exhibit'
  readonly id: string
  readonly roomId: string
  readonly position: readonly [x: number, y: number, z: number]
  readonly yaw: number
  readonly pitch: 0
  readonly transition: NavigationTransition
  readonly durationMs: number
}

export interface TourExhibitStop {
  readonly index: number
  readonly exhibit: Exhibit
  readonly room: Room
  readonly interactionPoint: readonly [x: number, z: number]
  readonly target: NavigationTarget
}

export type TourStepDirection = 'next' | 'prev' | 'first' | 'last'

/**
 * Oblicza obrót kamery (`rotation.y` w radianach, przód kamery = −Z) patrzącej z `fromXZ` w stronę `toXZ`.
 */
export function yawLookingAt(
  fromXZ: readonly [number, number],
  toXZ: readonly [number, number],
  fallbackYaw = 0,
): number {
  const dx = toXZ[0] - fromXZ[0]
  const dz = toXZ[1] - fromXZ[1]
  if (Math.hypot(dx, dz) < 1e-6) {
    return Number.isFinite(fallbackYaw) ? round4(fallbackYaw) : 0
  }
  return round4(Math.atan2(-dx, -dz))
}

function buildMotionSpec(options: NavigationOptions = {}): {
  readonly transition: NavigationTransition
  readonly durationMs: number
} {
  if (options.reducedMotion) {
    return { transition: 'teleport', durationMs: 0 }
  }
  const duration =
    options.durationMs !== undefined && Number.isFinite(options.durationMs)
      ? Math.max(0, options.durationMs)
      : DEFAULT_GLIDE_DURATION_MS
  return { transition: 'glide', durationMs: duration }
}

function buildExhibitTarget(exhibit: Exhibit, options: NavigationOptions = {}): NavigationTarget {
  const [ix, iz] = interactionPoint(exhibit)
  const center = rectCenter(exhibit.space.footprint)
  const yaw = yawLookingAt([ix, iz], center, exhibit.yaw)
  const motion = buildMotionSpec(options)
  return {
    kind: 'exhibit',
    id: exhibit.id,
    roomId: exhibit.roomId,
    position: [ix, 0, iz],
    yaw,
    pitch: 0,
    transition: motion.transition,
    durationMs: motion.durationMs,
  }
}

function buildRoomTarget(
  layout: MuseumLayout,
  room: Room,
  options: NavigationOptions = {},
): NavigationTarget {
  const [ex, ey, ez] = room.entrance
  const center = rectCenter(room.bounds)
  const yaw = yawLookingAt([ex, ez], center, layout.spawnYaw ?? 0)
  const motion = buildMotionSpec(options)
  return {
    kind: 'room',
    id: room.id,
    roomId: room.id,
    position: [round4(ex), round4(ey), round4(ez)],
    yaw,
    pitch: 0,
    transition: motion.transition,
    durationMs: motion.durationMs,
  }
}

/**
 * Zwraca cel nawigacji „idź do sali” używając `room.entrance` z `MuseumLayout`.
 * Przy `reducedMotion: true` wymusza natychmiastowy teleport (`durationMs: 0`).
 */
export function navigateToRoom(
  layout: MuseumLayout,
  roomId: string,
  options: NavigationOptions = {},
): NavigationTarget | null {
  const room = layout.rooms.find(r => r.id === roomId)
  if (!room) return null
  return buildRoomTarget(layout, room, options)
}

/**
 * Zwraca cel nawigacji „idź do eksponatu” używając `interactionPoint(exhibit)` z `src/museum/layout`.
 * Przy `reducedMotion: true` wymusza natychmiastowy teleport (`durationMs: 0`).
 */
export function navigateToExhibit(
  layout: MuseumLayout,
  exhibitId: string,
  options: NavigationOptions = {},
): NavigationTarget | null {
  const exhibit = layout.exhibits.find(e => e.id === exhibitId)
  if (!exhibit) return null
  return buildExhibitTarget(exhibit, options)
}

/**
 * Zunifikowana funkcja nawigacji bez FPP do sali lub eksponatu.
 */
export function navigateToTarget(
  layout: MuseumLayout,
  destination: NavigationDestination,
  options: NavigationOptions = {},
): NavigationTarget | null {
  return destination.kind === 'room'
    ? navigateToRoom(layout, destination.id, options)
    : navigateToExhibit(layout, destination.id, options)
}

/**
 * Wyznacza kolejność sal do zwiedzania metodą BFS od Atrium (lub pierwszej sali) po grafie drzwi,
 * z zachowaniem deterministycznej kolejności z `layout.rooms`.
 */
export function getTourRoomOrder(layout: MuseumLayout): readonly Room[] {
  if (layout.rooms.length === 0) return []

  const roomOrder = new Map(layout.rooms.map((r, i) => [r.id, i]))
  const byId = new Map(layout.rooms.map(r => [r.id, r]))
  const moduleToRoom = new Map(layout.modules.map(m => [m.id, m.roomId]))

  const adjacency = new Map<string, Set<string>>()
  for (const room of layout.rooms) adjacency.set(room.id, new Set())

  for (const door of layout.doors) {
    const a = moduleToRoom.get(door.from.moduleId)
    const b = moduleToRoom.get(door.to.moduleId)
    if (a && b && a !== b && byId.has(a) && byId.has(b)) {
      adjacency.get(a)?.add(b)
      adjacency.get(b)?.add(a)
    }
  }

  const startRoom = layout.rooms.find(r => r.kind === 'atrium') ?? layout.rooms[0]!
  const visited = new Set<string>([startRoom.id])
  const queue: string[] = [startRoom.id]
  const ordered: Room[] = []

  while (queue.length > 0) {
    const currentId = queue.shift()!
    const room = byId.get(currentId)
    if (room) ordered.push(room)

    const neighbors = [...(adjacency.get(currentId) ?? [])].sort(
      (a, b) => (roomOrder.get(a) ?? 0) - (roomOrder.get(b) ?? 0),
    )
    for (const nextId of neighbors) {
      if (!visited.has(nextId)) {
        visited.add(nextId)
        queue.push(nextId)
      }
    }
  }

  for (const room of layout.rooms) {
    if (!visited.has(room.id)) {
      visited.add(room.id)
      ordered.push(room)
    }
  }

  return ordered
}

/**
 * Zwraca deterministyczną listę eksponatów w kolejności zwiedzania (sala po sali od Atrium,
 * wewnątrz sali po najbliższych punktach interakcji od wejścia sali) do przechodzenia klawiaturą.
 */
export function getExhibitTourOrder(
  layout: MuseumLayout,
  options: NavigationOptions = {},
): readonly TourExhibitStop[] {
  const orderedRooms = getTourRoomOrder(layout)
  const byRoom = new Map<string, Exhibit[]>()
  for (const exhibit of layout.exhibits) {
    const list = byRoom.get(exhibit.roomId)
    if (list) list.push(exhibit)
    else byRoom.set(exhibit.roomId, [exhibit])
  }

  const stops: TourExhibitStop[] = []

  for (const room of orderedRooms) {
    const remaining = [...(byRoom.get(room.id) ?? [])]
    let cursor: readonly [number, number] = [room.entrance[0], room.entrance[2]]

    while (remaining.length > 0) {
      let bestIdx = 0
      let bestDist = Infinity
      let bestPoint: readonly [number, number] = interactionPoint(remaining[0]!)

      for (let i = 0; i < remaining.length; i++) {
        const candidate = remaining[i]!
        const pt = interactionPoint(candidate)
        const dist = Math.hypot(pt[0] - cursor[0], pt[1] - cursor[1])
        if (
          dist < bestDist - 1e-6 ||
          (Math.abs(dist - bestDist) <= 1e-6 && candidate.id.localeCompare(remaining[bestIdx]!.id) < 0)
        ) {
          bestIdx = i
          bestDist = dist
          bestPoint = pt
        }
      }

      const chosen = remaining.splice(bestIdx, 1)[0]!
      stops.push({
        index: stops.length,
        exhibit: chosen,
        room,
        interactionPoint: bestPoint,
        target: buildExhibitTarget(chosen, options),
      })
      cursor = bestPoint
    }
  }

  return stops
}

export function getNextExhibitIndex(
  currentIndex: number,
  direction: TourStepDirection,
  total: number,
  wrap = true,
): number {
  if (total <= 0) return -1

  if (direction === 'first') return 0
  if (direction === 'last') return total - 1

  if (currentIndex < 0 || currentIndex >= total) {
    return direction === 'next' ? 0 : total - 1
  }

  if (direction === 'next') {
    if (currentIndex + 1 < total) return currentIndex + 1
    return wrap ? 0 : total - 1
  }

  if (currentIndex - 1 >= 0) return currentIndex - 1
  return wrap ? total - 1 : 0
}

/**
 * Przesuwa fokus zwiedzania po liście eksponatów dla klawiszy Tab / Shift+Tab / strzałek / Home / End.
 */
export function stepExhibitTour(
  stops: readonly TourExhibitStop[],
  currentIndex: number,
  key: string,
  options: { readonly shiftKey?: boolean; readonly wrap?: boolean } = {},
): number {
  if (stops.length === 0) return -1
  const wrap = options.wrap ?? true

  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return getNextExhibitIndex(currentIndex, 'next', stops.length, wrap)
    case 'ArrowLeft':
    case 'ArrowUp':
      return getNextExhibitIndex(currentIndex, 'prev', stops.length, wrap)
    case 'Tab':
      return getNextExhibitIndex(currentIndex, options.shiftKey ? 'prev' : 'next', stops.length, wrap)
    case 'Home':
      return getNextExhibitIndex(currentIndex, 'first', stops.length, wrap)
    case 'End':
      return getNextExhibitIndex(currentIndex, 'last', stops.length, wrap)
    default:
      return currentIndex
  }
}
