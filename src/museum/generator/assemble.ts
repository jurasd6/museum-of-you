import { SculptureParametersSchema, type MuseumConfig, type MuseumLayout } from '../../core/schema'
import { PORTAL_HEIGHT, PORTAL_WIDTH, WALL_THICKNESS, oppositeFacing, portalBounds, type Facing, type Rect, type Socket } from '../architecture'
import { exhibitSolids, facingVector, interactionPoint, interiorOf, rectCenter, round4, roundRect, subtractIntervals } from '../layout'
import { buildCollisionGrid } from '../physics'
import type { RoomKind } from '../rooms'
import { buildExhibit } from './exhibits'
import { sculptureParameters } from './mvp'
import type { Draft } from './plan'

export const EMPTY_ROOM_NOTICE = 'room.notice.empty'
/** Część instalacji pominięta, bo nie zmieściła się w największym szablonie sali. */
export const PARTIAL_ROOM_NOTICE = 'room.notice.partial'

/** Rozdzielczość siatki kolizji (m). */
export const COLLISION_CELL = 0.5
/** Postument rzeźby centralnej atrium (art direction §5: średnica 3,6 m) — przeszkoda w kolizjach. */
export const ATRIUM_SCULPTURE_SIZE = 3.6
/** Spawn: tyle metrów od środka atrium w stronę wejścia (między rzeźbą a ścianą). */
export const SPAWN_OFFSET = 6
/** Punkt wejścia sali: tyle metrów za osią drzwi, w głąb sali. */
export const ENTRANCE_DEPTH = 1.5
/** Najwięcej świateł punktowych na salę (art direction §2: lekkie reflektory nad eksponatami). */
export const MAX_POINT_LIGHTS_PER_ROOM = 4
export const WALL_MATERIAL = 'gallery-wall'

const LIGHT = {
  ambient: { color: '#fffdf8', intensity: 0.65 },
  skylight: { color: '#fff8ee', intensity: 1.1 },
  spot: { color: '#ffe6c7', intensity: 1 },
} as const

interface Interval { a: number; b: number; h: number }

/** Scala odcinki jednej linii: wysokość = maksimum nakładających się, sąsiednie o równej wysokości łączone. */
function mergeLine(items: readonly Interval[]): Interval[] {
  const points = [...new Set(items.flatMap(i => [i.a, i.b]))].sort((x, y) => x - y)
  const out: Interval[] = []
  for (let k = 0; k + 1 < points.length; k++) {
    const p = points[k] as number, q = points[k + 1] as number
    let h = 0
    for (const i of items) if (i.a <= p + 1e-9 && i.b >= q - 1e-9) h = Math.max(h, i.h)
    if (h === 0) continue
    const last = out[out.length - 1]
    if (last && Math.abs(last.b - p) < 1e-9 && last.h === h) last.b = q
    else out.push({ a: p, b: q, h })
  }
  return out
}

function groupByCoord<T extends { coord: number }>(items: readonly T[]): [number, T[]][] {
  const coords = [...new Set(items.map(i => i.coord))].sort((x, y) => x - y)
  return coords.map(c => [c, items.filter(i => i.coord === c)])
}

/**
 * Krok §11.8–9: segmenty ścian po osiach krawędzi modułów, scalone na wspólnych liniach, z wyciętymi portalami.
 * Ściany poziome sięgają narożników (±½ grubości), pionowe kończą się na nich; styk T przycina ścianę poziomą.
 */
export function buildWalls(modules: readonly { bounds: Rect; height: number }[], portals: readonly Socket[]): MuseumLayout['walls'] {
  const half = WALL_THICKNESS / 2
  const hs: (Interval & { coord: number })[] = [], vs: (Interval & { coord: number })[] = []
  for (const { bounds: b, height: h } of modules) {
    for (const coord of [b.z, b.z + b.depth]) hs.push({ coord, a: b.x - half, b: b.x + b.width + half, h })
    for (const coord of [b.x, b.x + b.width]) vs.push({ coord, a: b.z + half, b: b.z + b.depth - half, h })
  }
  const cutsOn = (horizontal: boolean, coord: number): [number, number][] => portals
    .filter(s => (s.facing === 'N' || s.facing === 'S') === horizontal && Math.abs((horizontal ? s.at[1] : s.at[0]) - coord) < 1e-9)
    .map(s => { const c = horizontal ? s.at[0] : s.at[1]; return [c - PORTAL_WIDTH / 2, c + PORTAL_WIDTH / 2] })

  const vertical: { coord: number; a: number; b: number; h: number }[] = []
  for (const [coord, items] of groupByCoord(vs)) {
    for (const seg of mergeLine(items)) {
      for (const [a, b] of subtractIntervals([seg.a, seg.b], cutsOn(false, coord))) vertical.push({ coord, a, b, h: seg.h })
    }
  }
  const horizontal: { coord: number; a: number; b: number; h: number }[] = []
  for (const [coord, items] of groupByCoord(hs)) {
    const crossings = vertical.filter(v => v.a <= coord - half + 1e-9 && v.b >= coord + half - 1e-9)
      .map((v): [number, number] => [v.coord - half, v.coord + half])
    for (const seg of mergeLine(items)) {
      for (const [a, b] of subtractIntervals([seg.a, seg.b], [...cutsOn(true, coord), ...crossings])) horizontal.push({ coord, a, b, h: seg.h })
    }
  }
  const walls: MuseumLayout['walls'] = []
  for (const w of horizontal) walls.push({ id: `wall-${walls.length}`, bounds: roundRect({ x: w.a, z: w.coord - half, width: w.b - w.a, depth: WALL_THICKNESS }), height: w.h, material: WALL_MATERIAL })
  for (const w of vertical) walls.push({ id: `wall-${walls.length}`, bounds: roundRect({ x: w.coord - half, z: w.a, width: WALL_THICKNESS, depth: w.b - w.a }), height: w.h, material: WALL_MATERIAL })
  return walls
}

const at3 = (x: number, y: number, z: number): [number, number, number] => [round4(x), round4(y), round4(z)]
const roundSocket = (s: Socket): Socket => ({ id: s.id, at: [round4(s.at[0]), round4(s.at[1])], facing: s.facing, width: s.width })

/** `spawnYaw` = rotation.y kamery (przód −Z): 0 → N, π/2 → W, π → S, 3π/2 → E. */
export function cameraYawFacing(f: Facing): number {
  return ({ N: 0, W: 1, S: 2, E: 3 } as const)[f] * (Math.PI / 2)
}

/** Kroki §11.8–14: moduły, drzwi, ściany, eksponaty, rzeźba, światła, mapa, kolizje i spawn — serializowalny MuseumLayout. */
export function assembleLayout(config: MuseumConfig, draft: Draft, fallback: boolean, omitted: (kind: RoomKind) => number = () => 0): MuseumLayout {
  const byId = new Map(draft.modules.map(m => [m.id, m]))
  const modules: MuseumLayout['modules'] = draft.modules.map(m => ({
    id: m.id, roomId: m.roomId, template: m.placed.template, bounds: roundRect(m.placed.bounds), height: m.placed.height,
    rotation: m.placed.rotation, sockets: m.placed.sockets.map(roundSocket),
  }))
  const doors: MuseumLayout['doors'] = draft.links.map(l => ({
    id: `door.${l.from.moduleId}.${l.to.moduleId}`, from: { ...l.from }, to: { ...l.to },
    bounds: roundRect(portalBounds(l.socket)), height: PORTAL_HEIGHT,
  }))
  const walls = buildWalls(modules, draft.links.map(l => l.socket))

  const atrium = byId.get('atrium.main')
  if (!atrium) throw new Error('assembleLayout: brak atrium')
  const [acx, acz] = rectCenter(atrium.placed.bounds)
  const [svx, svz] = facingVector(draft.entranceSide)
  const spawn = at3(acx + svx * SPAWN_OFFSET, 0, acz + svz * SPAWN_OFFSET)

  const order = (kind: string) => config.rooms.indexOf(kind as MuseumConfig['rooms'][number])
  const roomDrafts = [...draft.rooms].sort((a, b) => order(a.kind) - order(b.kind))
  const rooms: MuseumLayout['rooms'] = []
  const exhibits: MuseumLayout['exhibits'] = []
  const lights: MuseumLayout['lights'] = []
  for (const r of roomDrafts) {
    const main = byId.get(r.mainId)
    if (!main) throw new Error(`assembleLayout: brak modułu ${r.mainId}`)
    const bounds = roundRect(main.placed.bounds)
    let entrance = spawn
    if (r.doorSocket) {
      const [vx, vz] = facingVector(oppositeFacing(r.doorSocket.facing))
      entrance = at3(r.doorSocket.at[0] + vx * ENTRANCE_DEPTH, 0, r.doorSocket.at[1] + vz * ENTRANCE_DEPTH)
    }
    const notice = r.kind === 'atrium' ? undefined : r.exhibits.length === 0 ? EMPTY_ROOM_NOTICE : omitted(r.kind) > 0 ? PARTIAL_ROOM_NOTICE : undefined
    rooms.push({
      schemaVersion: 1, id: r.kind, kind: r.kind, bounds, entrance, privacy: 'private', titleKey: `room.kind.${r.kind}`,
      ...(notice && { notice }),
    })
    const h = main.placed.height
    const [cx, cz] = rectCenter(bounds)
    lights.push({ roomId: r.kind, type: 'ambient', position: at3(cx, h - 0.5, cz), ...LIGHT.ambient })
    const built = r.exhibits.map(p => buildExhibit(p.plan, r.kind, p.center, p.facing))
    exhibits.push(...built)
    if (r.kind === 'atrium') lights.push({ roomId: r.kind, type: 'point', position: at3(cx, h - 1, cz), ...LIGHT.skylight })
    else if (built.length === 0) lights.push({ roomId: r.kind, type: 'point', position: at3(cx, h - 0.4, cz), ...LIGHT.spot })
    for (const e of built.slice(0, MAX_POINT_LIGHTS_PER_ROOM)) {
      const [fx, fz] = rectCenter(e.space.footprint)
      const [ix, iz] = interactionPoint(e)
      lights.push({ roomId: r.kind, type: 'point', position: at3((fx + ix) / 2, h - 0.4, (fz + iz) / 2), ...LIGHT.spot })
    }
  }

  const sculptureFootprint = roundRect({ x: acx - ATRIUM_SCULPTURE_SIZE / 2, z: acz - ATRIUM_SCULPTURE_SIZE / 2, width: ATRIUM_SCULPTURE_SIZE, depth: ATRIUM_SCULPTURE_SIZE })
  const sculpture: NonNullable<MuseumLayout['sculpture']> = {
    ...SculptureParametersSchema.parse(config.mvp?.sculpture ?? sculptureParameters(config.statistics, config.seed)),
    position: at3(acx, 0, acz), footprint: sculptureFootprint,
  }
  const collision = buildCollisionGrid({
    walkable: [...modules.map(m => interiorOf(m.bounds)), ...doors.map(d => d.bounds)],
    solids: [...walls.map(w => w.bounds), ...exhibits.flatMap(exhibitSolids), sculptureFootprint],
    cellSize: COLLISION_CELL,
  })
  const map: MuseumLayout['map'] = {
    rooms: rooms.map(r => ({ roomId: r.id, bounds: { ...r.bounds } })),
    passages: doors.map(d => { const [x, z] = rectCenter(d.bounds); return { doorId: d.id, at: [round4(x), round4(z)] } }),
  }
  return {
    schemaVersion: 1, generatorVersion: config.generatorVersion, seed: config.seed, style: config.style,
    spawn, spawnYaw: cameraYawFacing(oppositeFacing(draft.entranceSide)), sculpture, rooms, modules, walls, doors, exhibits, lights, map, collision, fallback,
  }
}
