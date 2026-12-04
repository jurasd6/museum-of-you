import type { ValidateLayout } from '../../core/contracts'
import { MuseumLayoutSchema, type MuseumLayout } from '../../core/schema'
import {
  MIN_PASSAGE, getModuleTemplate, portalBounds, rotatedSize, socketOnEdge, socketsConnect, type Facing, type Rect, type Socket,
} from '../architecture'
import { PLAYER_RADIUS, isPositionFree } from '../physics'
import {
  GEOMETRY_EPS as EPS, clearanceZone, facingForYaw, facingVector, footprintFor, interactionPoint, interiorOf, pointInRect, rectCenter,
  rectContains, rectsOverlap,
} from './geometry'
import { FIXED_FOOTPRINTS, PARAMS_REQUIRED, SCALE_HERO_PEDESTAL, exhibitBodies, exhibitSolids } from './installations'
import { canReach, explore, latticeDimensions, segmentFree } from './reachability'

type Module = MuseumLayout['modules'][number]

function duplicates(ids: readonly string[]): string[] {
  const seen = new Set<string>(), dup = new Set<string>()
  for (const id of ids) (seen.has(id) ? dup : seen).add(id)
  return [...dup].sort()
}

const sameRect = (a: Rect, b: Rect) =>
  Math.abs(a.x - b.x) < EPS && Math.abs(a.z - b.z) < EPS && Math.abs(a.width - b.width) < EPS && Math.abs(a.depth - b.depth) < EPS

const xz = (p: readonly [number, number, number]): [number, number] => [p[0], p[2]]

/** Ściana (krawędź wnętrza), do której przylega tył eksponatu ściennego zwróconego przodem w `facing`. */
function backEdgeTouches(interior: Rect, footprint: Rect, facing: Facing): boolean {
  switch (facing) {
    case 'S': return Math.abs(footprint.z - interior.z) < EPS
    case 'N': return Math.abs(footprint.z + footprint.depth - (interior.z + interior.depth)) < EPS
    case 'E': return Math.abs(footprint.x - interior.x) < EPS
    case 'W': return Math.abs(footprint.x + footprint.width - (interior.x + interior.width)) < EPS
  }
}

/**
 * Walidacja layoutu: najpierw MuseumLayoutSchema, potem reguły świata (ARCHITECTURE §4).
 * Zwraca listę czytelnych błędów `kod: szczegóły`; pusta lista = layout poprawny.
 */
export const validateLayout: ValidateLayout = input => {
  const parsed = MuseumLayoutSchema.safeParse(input)
  if (!parsed.success) return parsed.error.issues.map(i => `schema: ${i.path.join('.') || '(root)'} ${i.message}`)
  const layout = parsed.data
  if (!latticeDimensions(layout.collision)) return ['grid-node-limit']
  const issues: string[] = []
  const add = (message: string) => { issues.push(message) }

  // 1. Unikalne identyfikatory.
  for (const [name, ids] of [
    ['rooms', layout.rooms.map(r => r.id)], ['modules', layout.modules.map(m => m.id)], ['walls', layout.walls.map(w => w.id)],
    ['doors', layout.doors.map(d => d.id)], ['exhibits', layout.exhibits.map(e => e.id)],
  ] as const) for (const id of duplicates(ids)) add(`duplicate-id: ${name} ${id}`)
  for (const m of layout.modules) for (const id of duplicates(m.sockets.map(s => s.id))) add(`duplicate-id: socket ${m.id}/${id}`)
  for (const kind of duplicates(layout.rooms.map(r => r.kind))) add(`duplicate-room-kind: ${kind}`)

  const rooms = new Map(layout.rooms.map(r => [r.id, r]))
  const modules = new Map(layout.modules.map(m => [m.id, m]))
  const atrium = layout.rooms.find(r => r.kind === 'atrium')
  if (!atrium) add('missing-atrium')

  // 2. Moduły: sala, szablon katalogu, wymiary po obrocie, gniazda na krawędziach, brak przecięć.
  for (const m of layout.modules) {
    if (!rooms.has(m.roomId)) add(`module-room: ${m.id} → ${m.roomId}`)
    const template = getModuleTemplate(m.template)
    if (!template) { add(`module-template: ${m.id} ${m.template}`); continue }
    const size = rotatedSize(template.footprint, m.rotation)
    if (Math.abs(size.width - m.bounds.width) > EPS || Math.abs(size.depth - m.bounds.depth) > EPS) add(`module-size: ${m.id}`)
    if (m.sockets.length !== template.sockets.length || template.sockets.some(t => !m.sockets.some(s => s.id === t.id))) add(`module-sockets: ${m.id}`)
    for (const s of m.sockets) if (!socketOnEdge(m.bounds, s)) add(`socket-edge: ${m.id}/${s.id}`)
  }
  for (let a = 0; a < layout.modules.length; a++) {
    for (let b = a + 1; b < layout.modules.length; b++) {
      const ma = layout.modules[a] as Module, mb = layout.modules[b] as Module
      if (rectsOverlap(ma.bounds, mb.bounds, EPS)) add(`module-overlap: ${ma.id} × ${mb.id}`)
    }
  }
  for (const r of layout.rooms) {
    const own = layout.modules.filter(m => m.roomId === r.id)
    if (own.length === 0) add(`room-modules: ${r.id}`)
    else if (!own.some(m => sameRect(m.bounds, r.bounds))) add(`room-bounds: ${r.id} nie odpowiada głównemu modułowi`)
  }

  // 3. Mapa zgodna z salami i drzwiami.
  const mapRooms = layout.map.rooms
  if (mapRooms.length !== layout.rooms.length) add('map-rooms: liczba sal')
  for (const r of layout.rooms) {
    const m = mapRooms.find(x => x.roomId === r.id)
    if (!m || !sameRect(m.bounds, r.bounds)) add(`map-room: ${r.id}`)
  }

  // 4. Drzwi: istniejące gniazda, połączone (współśrodkowe, przeciwne), otwór bez ściany.
  const socketOf = (ref: { moduleId: string; socketId: string }): Socket | undefined =>
    modules.get(ref.moduleId)?.sockets.find(s => s.id === ref.socketId)
  const usedSockets = new Set<string>()
  const edges: [string, string][] = []
  for (const d of layout.doors) {
    const from = socketOf(d.from), to = socketOf(d.to)
    if (!from || !to) { add(`door-ref: ${d.id}`); continue }
    for (const ref of [d.from, d.to]) {
      const key = `${ref.moduleId}/${ref.socketId}`
      if (usedSockets.has(key)) add(`door-socket-reused: ${d.id} ${key}`)
      usedSockets.add(key)
    }
    if (d.from.moduleId === d.to.moduleId) add(`door-self: ${d.id}`)
    if (!socketsConnect(from, to)) add(`door-into-wall: ${d.id} gniazda nie są połączone`)
    if (!sameRect(d.bounds, portalBounds(from))) add(`door-bounds: ${d.id}`)
    for (const w of layout.walls) if (rectsOverlap(w.bounds, d.bounds, EPS)) add(`door-into-wall: ${d.id} zasłania ${w.id}`)
    const passage = layout.map.passages.find(p => p.doorId === d.id)
    const [cx, cz] = rectCenter(d.bounds)
    if (!passage || Math.abs(passage.at[0] - cx) > EPS || Math.abs(passage.at[1] - cz) > EPS) add(`map-passage: ${d.id}`)
    edges.push([d.from.moduleId, d.to.moduleId])
  }
  for (const p of layout.map.passages) if (!layout.doors.some(d => d.id === p.doorId)) add(`map-passage-ref: ${p.doorId}`)

  // 5. BFS po grafie modułów (drzwi) od atrium — każda sala i każdy moduł osiągalne.
  if (atrium) {
    const seen = new Set(layout.modules.filter(m => m.roomId === atrium.id).map(m => m.id))
    const queue = [...seen]
    while (queue.length > 0) {
      const id = queue.shift() as string
      for (const [a, b] of edges) {
        const next = a === id ? b : b === id ? a : null
        if (next !== null && !seen.has(next)) { seen.add(next); queue.push(next) }
      }
    }
    for (const m of layout.modules) if (!seen.has(m.id)) add(`graph-unreachable-module: ${m.id}`)
    // Sala jest osiągalna, gdy osiągalny jest jej główny moduł (obrys = obrys sali), nie tylko łącznik.
    for (const r of layout.rooms) {
      if (!layout.modules.some(m => m.roomId === r.id && sameRect(m.bounds, r.bounds) && seen.has(m.id))) add(`graph-unreachable-room: ${r.id}`)
    }
  }

  // Kolejność prostokątów nie ma znaczenia, liczba kopii ma.
  const rectKey = (r: Rect) => [r.x, r.z, r.width, r.depth].join(',')
  const remaining = new Map<string, number>()
  for (const solid of layout.collision.solids) {
    const key = rectKey(solid)
    remaining.set(key, (remaining.get(key) ?? 0) + 1)
  }
  const requireSolid = (solid: Rect, owner: string) => {
    const key = rectKey(solid), count = remaining.get(key) ?? 0
    if (!count) add(`collision-missing: ${owner}`)
    else if (count === 1) remaining.delete(key)
    else remaining.set(key, count - 1)
  }
  for (const wall of layout.walls) requireSolid(wall.bounds, wall.id)

  // 6. Eksponaty: obrys zgodny z rozmiarem i yaw, w wnętrzu własnej sali, bez nakładania, prześwit, ściana dla 'wall'.
  for (const e of layout.exhibits) {
    const room = rooms.get(e.roomId)
    if (!room) { add(`exhibit-room: ${e.id} → ${e.roomId}`); continue }
    const facing = facingForYaw(e.yaw)
    if (!facing) { add(`exhibit-yaw: ${e.id} yaw nie jest wielokrotnością π/2`); continue }
    const f = e.space.footprint
    const expected = footprintFor(xz(e.position), e.size, facing)
    if (!sameRect(f, expected)) add(`exhibit-footprint: ${e.id} niezgodny z position/size/yaw`)
    const interior = interiorOf(room.bounds)
    if (!rectContains(interior, f, EPS)) add(`exhibit-outside-room: ${e.id}`)
    const pedestal = e.space.pedestalFootprint
    if (pedestal && !rectContains(interior, pedestal, EPS)) add(`exhibit-outside-room: ${e.id} cokół`)
    if (e.space.clearance < MIN_PASSAGE - EPS) add(`exhibit-clearance: ${e.id} < ${MIN_PASSAGE} m`)
    const zone = clearanceZone(f, facing, e.space.mount, e.space.clearance)
    if (!rectContains(interior, zone, EPS)) add(`exhibit-clearance: ${e.id} strefa przejścia poza salą`)
    for (const o of layout.exhibits) {
      if (o.id !== e.id && exhibitBodies(o).some(b => rectsOverlap(zone, b, EPS))) add(`exhibit-clearance: ${e.id} zasłonięty przez ${o.id}`)
    }
    if (layout.generatorVersion >= 2 && PARAMS_REQUIRED.has(e.type) && !e.params) add(`exhibit-params: ${e.id} brak params`)
    const fixed = FIXED_FOOTPRINTS[e.type]
    if (fixed) {
      const [fw, fd] = facing === 'N' || facing === 'S' ? fixed : [fixed[1], fixed[0]]
      if (Math.abs(f.width - fw) > EPS || Math.abs(f.depth - fd) > EPS) add(`exhibit-fixed: ${e.id} obrys ≠ ${fixed[0]}×${fixed[1]} m`)
    }
    if (e.type === 'object-wall' && layout.generatorVersion >= 2) {
      const [vx, vz] = facingVector(facing)
      const [cx, cz] = rectCenter(f)
      const distance = e.size[2] / 2 + 0.25
      if (!pedestal || !sameRect(pedestal, { x: cx + vx * distance - 0.225, z: cz + vz * distance - 0.225, width: 0.45, depth: 0.45 })) add(`exhibit-pedestal: ${e.id}`)
    }
    if (e.type === 'scale-room') {
      const expected = footprintFor(xz(e.position), [0, 0, 0], facing)
      const [vx, vz] = facingVector(facing)
      const hero = SCALE_HERO_PEDESTAL
      const want = { x: expected.x + vx * hero.distance - hero.size / 2, z: expected.z + vz * hero.distance - hero.size / 2, width: hero.size, depth: hero.size }
      if (!pedestal || !sameRect(pedestal, want)) add(`exhibit-pedestal: ${e.id} cokół Hero niezgodny`)
    }
    for (const s of exhibitSolids(e)) {
      requireSolid(s, e.id)
    }
    if (e.space.mount === 'wall') {
      if (!backEdgeTouches(interior, f, facing)) add(`exhibit-wall: ${e.id} nie przylega do ściany`)
      const back = facing === 'S' ? 'N' : facing === 'N' ? 'S' : facing === 'E' ? 'W' : 'E'
      for (const d of layout.doors) {
        for (const s of [socketOf(d.from), socketOf(d.to)]) {
          if (!s || s.facing !== back) continue
          const portal = portalBounds(s)
          const along = back === 'N' || back === 'S'
            ? f.x < portal.x + portal.width - EPS && portal.x < f.x + f.width - EPS && Math.abs(s.at[1] - (back === 'N' ? room.bounds.z : room.bounds.z + room.bounds.depth)) < EPS
            : f.z < portal.z + portal.depth - EPS && portal.z < f.z + f.depth - EPS && Math.abs(s.at[0] - (back === 'W' ? room.bounds.x : room.bounds.x + room.bounds.width)) < EPS
          if (along) add(`exhibit-wall: ${e.id} na otworze drzwi ${d.id}`)
        }
      }
    }
  }
  for (let a = 0; a < layout.exhibits.length; a++) {
    for (let b = a + 1; b < layout.exhibits.length; b++) {
      const ea = layout.exhibits[a] as MuseumLayout['exhibits'][number], eb = layout.exhibits[b] as MuseumLayout['exhibits'][number]
      if (exhibitBodies(ea).some(a2 => exhibitBodies(eb).some(b2 => rectsOverlap(a2, b2, EPS)))) add(`exhibit-overlap: ${ea.id} × ${eb.id}`)
    }
  }
  if (layout.generatorVersion >= 2) {
    for (const r of layout.rooms) {
      if (r.kind !== 'atrium' && !r.notice && !layout.exhibits.some(e => e.roomId === r.id)) add(`room-notice: ${r.id} pusta sala bez komunikatu`)
    }
  }
  const sculpture = layout.sculpture
  if (layout.generatorVersion >= 2 && !sculpture) add('missing-sculpture')
  if (layout.generatorVersion >= 2 && layout.spawnYaw === undefined) add('missing-spawn-yaw')
  if (atrium && (sculpture || layout.generatorVersion === 1)) {
    const [cx, cz] = rectCenter(atrium.bounds)
    const base = { x: cx - 1.8, z: cz - 1.8, width: 3.6, depth: 3.6 }
    if (!sculpture) requireSolid(base, 'sculpture')
    else if (!sameRect(sculpture.footprint, base)) add('sculpture-footprint')
  }
  if (sculpture) {
    const f = sculpture.footprint
    const [cx, cz] = rectCenter(f)
    if (Math.abs(cx - sculpture.position[0]) > EPS || Math.abs(cz - sculpture.position[2]) > EPS) add('sculpture-position: środek obrysu ≠ position')
    if (atrium && !rectContains(interiorOf(atrium.bounds), f, EPS)) add('sculpture-outside-atrium')
    for (const e of layout.exhibits) if (exhibitBodies(e).some(b => rectsOverlap(b, f, EPS))) add(`sculpture-overlap: ${e.id}`)
    requireSolid(f, 'sculpture')
  }
  for (const l of layout.lights) if (!rooms.has(l.roomId)) add(`light-room: ${l.roomId}`)

  // 7. Spawn, wejścia sal i siatka kolizji (BFS z promieniem gracza).
  const c = layout.collision
  if (atrium && !pointInRect(xz(layout.spawn), interiorOf(atrium.bounds))) add('spawn-outside-atrium')
  if (!isPositionFree(c, xz(layout.spawn), PLAYER_RADIUS)) add('spawn-blocked')
  for (const r of layout.rooms) {
    if (!pointInRect(xz(r.entrance), interiorOf(r.bounds))) add(`entrance-outside-room: ${r.id}`)
    if (!isPositionFree(c, xz(r.entrance), PLAYER_RADIUS)) add(`entrance-blocked: ${r.id}`)
  }
  if (issues.length > 0) return issues
  const reach = explore(c, xz(layout.spawn), PLAYER_RADIUS)
  if (!reach) return [...issues, 'grid-spawn-isolated']
  for (const r of layout.rooms) if (!canReach(c, reach, xz(r.entrance), PLAYER_RADIUS)) add(`grid-unreachable-room: ${r.id}`)
  for (const e of layout.exhibits) {
    if (!canReach(c, reach, interactionPoint(e), PLAYER_RADIUS)) add(`grid-unreachable-exhibit: ${e.id}`)
    if (e.type === 'hours-corridor') {
      // Przejście osią korytarza: od punktu 0,5 m przed jednym końcem do 0,5 m za drugim.
      const facing = facingForYaw(e.yaw) ?? 'S'
      const [vx, vz] = facingVector(facing)
      const [cx, cz] = rectCenter(e.space.footprint)
      const half = (vx !== 0 ? e.space.footprint.width : e.space.footprint.depth) / 2 + 0.5
      const front: [number, number] = [cx + vx * half, cz + vz * half], back: [number, number] = [cx - vx * half, cz - vz * half]
      if (!canReach(c, reach, [cx, cz], PLAYER_RADIUS) || !segmentFree(c, front, back, PLAYER_RADIUS)) add(`corridor-blocked: ${e.id}`)
    }
  }
  if (remaining.size) add('collision-unexpected')
  return issues
}
