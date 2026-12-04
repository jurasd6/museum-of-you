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
const STAT_Y = 1.35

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

function rotationForInwardFacing(facing: Cardinal): number {
  // Mesh faces −Z by default; rotate so the panel faces into the atrium.
  switch (facing) {
    case 'N':
      return Math.PI
    case 'S':
      return 0
    case 'E':
      return Math.PI / 2
    case 'W':
      return -Math.PI / 2
  }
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

  const inset = 0.08
  let x = acx
  let z = acz
  switch (facing) {
    case 'N':
      z = atrium.bounds.z + inset
      break
    case 'S':
      z = atrium.bounds.z + atrium.bounds.depth - inset
      break
    case 'E':
      x = atrium.bounds.x + atrium.bounds.width - inset
      break
    case 'W':
      x = atrium.bounds.x + inset
      break
  }
  return { position: [x, TITLE_Y, z], rotationY: rotationForInwardFacing(facing) }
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

  const inset = 0.08
  let x = acx
  let z = acz
  switch (facing) {
    case 'N':
      z = atrium.bounds.z + inset
      x = atrium.bounds.x + atrium.bounds.width * 0.28
      break
    case 'S':
      z = atrium.bounds.z + atrium.bounds.depth - inset
      x = atrium.bounds.x + atrium.bounds.width * 0.72
      break
    case 'E':
      x = atrium.bounds.x + atrium.bounds.width - inset
      z = atrium.bounds.z + atrium.bounds.depth * 0.28
      break
    case 'W':
      x = atrium.bounds.x + inset
      z = atrium.bounds.z + atrium.bounds.depth * 0.28
      break
  }
  return { position: [x, MAP_Y, z], rotationY: rotationForInwardFacing(facing) }
}

/** Tablice Top Stat — po bokach rzeźby (nie nachodzą na 3,6 m footprint). */
export function buildAtriumTopStatPoses(layout: MuseumLayout, count: number): AtriumPanelPose[] {
  const atrium = layout.rooms.find(r => r.kind === 'atrium')
  if (!atrium || count <= 0) return []
  const sculpture = layout.sculpture?.position
  const cx = sculpture?.[0] ?? atrium.bounds.x + atrium.bounds.width / 2
  const cz = sculpture?.[2] ?? atrium.bounds.z + atrium.bounds.depth / 2
  const gap = 4.2
  const slots: AtriumPanelPose[] = [
    { position: [cx - gap, STAT_Y, cz], rotationY: Math.PI / 2 },
    { position: [cx + gap, STAT_Y, cz], rotationY: -Math.PI / 2 },
    { position: [cx, STAT_Y, cz + gap], rotationY: Math.PI },
  ]
  return slots.slice(0, Math.min(count, slots.length))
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
