import type { MuseumLayout, Room } from '../../core/schema'

export type Cardinal = 'N' | 'E' | 'S' | 'W'

export interface AtriumSignpost {
  readonly roomId: string
  readonly roomKind: Room['kind']
  readonly position: readonly [number, number, number]
  readonly rotationY: number
  readonly facing: Cardinal
}

export interface AtriumPanelPose {
  readonly position: readonly [number, number, number]
  readonly rotationY: number
}

const SIGN_Y = 3.55
const TITLE_Y = 2.35
const MAP_Y = 1.65
/** Połowa szerokości paneli ściennych (tablica tytułowa 3,2 m, mapa 2,6 m). */
const TITLE_HALF_WIDTH = 1.6
const MAP_HALF_WIDTH = 1.3

function moduleRoomId(layout: MuseumLayout, moduleId: string): string | undefined {
  return layout.modules.find(m => m.id === moduleId)?.roomId
}

function facingFromDoor(doorBounds: { x: number; width: number; z: number; depth: number }, atrium: Room): Cardinal {
  const cx = doorBounds.x + doorBounds.width / 2
  const cz = doorBounds.z + doorBounds.depth / 2
  const acx = atrium.bounds.x + atrium.bounds.width / 2
  const acz = atrium.bounds.z + atrium.bounds.depth / 2
  const dx = cx - acx
  const dz = cz - acz
  if (Math.abs(dx) >= Math.abs(dz)) return dx >= 0 ? 'E' : 'W'
  return dz >= 0 ? 'S' : 'N'
}

/**
 * Obrót panelu tak, by jego przód (+Z lokalnie, kierunek (sin θ, cos θ)) patrzył do wnętrza atrium.
 * E3-15: wcześniej znak był odwrócony — tablice stały czołem do ściany, a od wnętrza widać było
 * ciemny tył stalowej ramy (czarne pasy nad przejściami i za rzeźbą).
 */
function rotationForInwardFacing(facing: Cardinal): number {
  switch (facing) {
    case 'N':
      return 0
    case 'S':
      return Math.PI
    case 'E':
      return -Math.PI / 2
    case 'W':
      return Math.PI / 2
  }
}

/** Przedział [a, b] wzdłuż ściany zajęty przez przejścia (z marginesem), dla danej ściany atrium. */
function doorSpansOnWall(
  layout: MuseumLayout,
  atrium: Room,
  facing: Cardinal,
  margin: number,
): [number, number][] {
  const b = atrium.bounds
  const alongX = facing === 'N' || facing === 'S'
  const wallCoord = facing === 'N' ? b.z : facing === 'S' ? b.z + b.depth : facing === 'W' ? b.x : b.x + b.width
  const spans: [number, number][] = []
  for (const door of layout.doors) {
    const d = door.bounds
    // Otwór leży na tej ścianie, gdy jego środek jest w pobliżu linii ściany (prostopadle do niej).
    const doorCoord = alongX ? d.z + d.depth / 2 : d.x + d.width / 2
    if (Math.abs(doorCoord - wallCoord) > 0.5) continue
    spans.push(alongX ? [d.x - margin, d.x + d.width + margin] : [d.z - margin, d.z + d.depth + margin])
  }
  return spans
}

/**
 * Środek panelu wzdłuż ściany: najpierw preferowany, potem przesunięcia, byle panel nie zasłaniał przejścia.
 * Zwraca współrzędną wzdłuż ściany (x dla N/S, z dla E/W).
 */
function clearCenterAlongWall(
  layout: MuseumLayout,
  atrium: Room,
  facing: Cardinal,
  preferred: number,
  halfWidth: number,
): number {
  const b = atrium.bounds
  const alongX = facing === 'N' || facing === 'S'
  const lo = alongX ? b.x : b.z
  const hi = alongX ? b.x + b.width : b.z + b.depth
  const spans = doorSpansOnWall(layout, atrium, facing, 0.3)
  const clamp = (c: number) => Math.min(hi - 1.8 - halfWidth, Math.max(lo + 1.8 + halfWidth, c))
  const offsets = [0, -3.5, 3.5, -7, 7, -10.5, 10.5]
  for (const off of offsets) {
    const c = clamp(preferred + off)
    const a = c - halfWidth
    const z = c + halfWidth
    if (spans.every(([sa, sb]) => z <= sa || a >= sb)) return c
  }
  return clamp(preferred)
}

function inwardOffset(facing: Cardinal, meters: number): [number, number] {
  switch (facing) {
    case 'N':
      return [0, meters]
    case 'S':
      return [0, -meters]
    case 'E':
      return [-meters, 0]
    case 'W':
      return [meters, 0]
  }
}

/** Drogowskazy dla każdej sali z layout.rooms (nie na sztywno); portal atrium gdy jest. */
export function buildAtriumSignposts(layout: MuseumLayout): AtriumSignpost[] {
  const atrium = layout.rooms.find(r => r.kind === 'atrium')
  if (!atrium) return []
  const byDoor = new Map<string, AtriumSignpost>()

  for (const door of layout.doors) {
    const fromRoom = moduleRoomId(layout, door.from.moduleId)
    const toRoom = moduleRoomId(layout, door.to.moduleId)
    if (!fromRoom || !toRoom) continue
    const atriumSide = fromRoom === atrium.id ? 'from' : toRoom === atrium.id ? 'to' : null
    if (!atriumSide) continue
    const destId = atriumSide === 'from' ? toRoom : fromRoom
    if (destId === atrium.id || byDoor.has(destId)) continue
    const dest = layout.rooms.find(r => r.id === destId)
    if (!dest || dest.kind === 'atrium') continue

    const facing = facingFromDoor(door.bounds, atrium)
    const [ox, oz] = inwardOffset(facing, 0.12)
    const cx = door.bounds.x + door.bounds.width / 2 + ox
    const cz = door.bounds.z + door.bounds.depth / 2 + oz
    byDoor.set(destId, {
      roomId: dest.id,
      roomKind: dest.kind,
      position: [cx, SIGN_Y, cz],
      rotationY: rotationForInwardFacing(facing),
      facing,
    })
  }

  const acx = atrium.bounds.x + atrium.bounds.width / 2
  const acz = atrium.bounds.z + atrium.bounds.depth / 2
  const out: AtriumSignpost[] = []

  for (const room of layout.rooms) {
    if (room.kind === 'atrium') continue
    const fromDoor = byDoor.get(room.id)
    if (fromDoor) {
      out.push(fromDoor)
      continue
    }
    // Sala bez bezpośredniego portalu (np. Future za łącznikiem): drogowskaz na ścianie w jej stronę.
    const rcx = room.bounds.x + room.bounds.width / 2
    const rcz = room.bounds.z + room.bounds.depth / 2
    const dx = rcx - acx
    const dz = rcz - acz
    const facing: Cardinal =
      Math.abs(dx) >= Math.abs(dz) ? (dx >= 0 ? 'E' : 'W') : dz >= 0 ? 'S' : 'N'
    const inset = 0.12
    let x = acx
    let z = acz
    switch (facing) {
      case 'N':
        z = atrium.bounds.z + inset
        x = acx + Math.max(-6, Math.min(6, dx * 0.15))
        break
      case 'S':
        z = atrium.bounds.z + atrium.bounds.depth - inset
        x = acx + Math.max(-6, Math.min(6, dx * 0.15))
        break
      case 'E':
        x = atrium.bounds.x + atrium.bounds.width - inset
        z = acz + Math.max(-6, Math.min(6, dz * 0.15))
        break
      case 'W':
        x = atrium.bounds.x + inset
        z = acz + Math.max(-6, Math.min(6, dz * 0.15))
        break
    }
    out.push({
      roomId: room.id,
      roomKind: room.kind,
      position: [x, SIGN_Y, z],
      rotationY: rotationForInwardFacing(facing),
      facing,
    })
  }

  return out.sort((a, b) => a.roomId.localeCompare(b.roomId))
}

/** Płyta z nazwą/datą/symbolem — na ścianie przeciwległej do spawnu (oś wejścia). */
export function buildAtriumTitlePose(layout: MuseumLayout): AtriumPanelPose | null {
  const atrium = layout.rooms.find(r => r.kind === 'atrium')
  if (!atrium) return null
  const [sx, , sz] = layout.spawn
  const acx = atrium.bounds.x + atrium.bounds.width / 2
  const acz = atrium.bounds.z + atrium.bounds.depth / 2
  const dx = acx - sx
  const dz = acz - sz
  // Wall beyond the sculpture, opposite the visitor.
  let facing: Cardinal
  if (Math.abs(dx) >= Math.abs(dz)) facing = dx >= 0 ? 'E' : 'W'
  else facing = dz >= 0 ? 'S' : 'N'

  const along = clearCenterAlongWall(
    layout,
    atrium,
    facing,
    facing === 'N' || facing === 'S' ? acx : acz,
    TITLE_HALF_WIDTH,
  )
  const [x, z] = wallPoint(atrium, facing, along, 0.08)
  return { position: [x, TITLE_Y, z], rotationY: rotationForInwardFacing(facing) }
}

/** Punkt na ścianie: `along` wzdłuż ściany, `inset` od jej płaszczyzny do wnętrza. */
function wallPoint(atrium: Room, facing: Cardinal, along: number, inset: number): [number, number] {
  const b = atrium.bounds
  switch (facing) {
    case 'N':
      return [along, b.z + inset]
    case 'S':
      return [along, b.z + b.depth - inset]
    case 'E':
      return [b.x + b.width - inset, along]
    case 'W':
      return [b.x + inset, along]
  }
}

/** Mapa ścienna — lewy bok względem kierunku wejścia (z spawnu na środek). */
export function buildAtriumWallMapPose(layout: MuseumLayout): AtriumPanelPose | null {
  const atrium = layout.rooms.find(r => r.kind === 'atrium')
  if (!atrium) return null
  const [sx, , sz] = layout.spawn
  const acx = atrium.bounds.x + atrium.bounds.width / 2
  const acz = atrium.bounds.z + atrium.bounds.depth / 2
  const enterDx = acx - sx
  const enterDz = acz - sz
  // Left wall relative to walking toward the centre.
  const facing: Cardinal =
    Math.abs(enterDx) >= Math.abs(enterDz)
      ? enterDx >= 0
        ? 'N'
        : 'S'
      : enterDz >= 0
        ? 'W'
        : 'E'

  const b = atrium.bounds
  const preferred =
    facing === 'N'
      ? b.x + b.width * 0.28
      : facing === 'S'
        ? b.x + b.width * 0.72
        : b.z + b.depth * 0.28
  const along = clearCenterAlongWall(layout, atrium, facing, preferred, MAP_HALF_WIDTH)
  const [x, z] = wallPoint(atrium, facing, along, 0.08)
  return { position: [x, MAP_Y, z], rotationY: rotationForInwardFacing(facing) }
}

/** Deterministic brass emblem (seed + interests) — 3 overlapping primitives. */
export function museumSymbolParams(seed: number, interests: readonly string[] = []): {
  readonly ringScale: number
  readonly frameRot: number
  readonly wedgeRot: number
  readonly accent: number
} {
  const mix = interests.slice(0, 3).join('|')
  let h = (seed >>> 0) ^ 0x9e3779b9
  for (let i = 0; i < mix.length; i++) h = Math.imul(h ^ mix.charCodeAt(i), 0x85ebca6b)
  h = (h ^ (h >>> 13)) >>> 0
  return {
    ringScale: 0.85 + ((h & 0xff) / 255) * 0.25,
    frameRot: ((h >>> 8) & 0xff) / 255 * Math.PI,
    wedgeRot: ((h >>> 16) & 0xff) / 255 * Math.PI * 2,
    accent: ((h >>> 24) & 0xff) / 255,
  }
}
