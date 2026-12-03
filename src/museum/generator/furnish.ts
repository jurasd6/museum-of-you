import { PORTAL_WIDTH, oppositeFacing, rotateFacing, type Facing, type Rect, type Socket } from '../architecture'
import { clearanceZone, facingVector, footprintFor, frontRect, interiorOf, rectContains, rectsOverlap } from '../layout'
import { pedestalRect, type PlannedExhibit } from './exhibits'

/** Strefa wolna przed każdym otworem drzwi wewnątrz sali (szerokość portalu + 2 × 0,6 m, głębokość 3 m). */
export const DOOR_APPROACH_MARGIN = 0.6
export const DOOR_APPROACH_DEPTH = 3
/** Krok kandydatów pozycji eksponatów (m). */
const CANDIDATE_STEP = 0.5

export interface PlacedExhibit {
  readonly plan: PlannedExhibit
  readonly center: readonly [number, number]
  readonly facing: Facing
  readonly footprint: Rect
  /** Osobny obrys cokołu (ściana przedmiotów, cokół Hero Scale Room) albo null. */
  readonly pedestal: Rect | null
  readonly zone: Rect
  /** Pas widoku przed eksponatem podłogowym aż do ściany (null dla ściennych) — nic podłogowego go nie zasłania. */
  readonly view: Rect | null
}

/** Obrys i ewentualny cokół — wszystko, co zajmuje podłogę. */
export const bodiesOf = (p: Pick<PlacedExhibit, 'footprint' | 'pedestal'>): Rect[] => p.pedestal ? [p.footprint, p.pedestal] : [p.footprint]

/** Pas od przedniej krawędzi obrysu do krawędzi wnętrza w kierunku `facing`. */
function viewCorridor(interior: Rect, footprint: Rect, facing: Facing): Rect | null {
  const distance = facing === 'N' ? footprint.z - interior.z
    : facing === 'S' ? interior.z + interior.depth - (footprint.z + footprint.depth)
      : facing === 'W' ? footprint.x - interior.x
        : interior.x + interior.width - (footprint.x + footprint.width)
  const depth = Math.min(VIEW_DEPTH, distance)
  return depth > 1e-9 ? frontRect(footprint, facing, 0, depth) : null
}

/** Głębokość pasa widoku przed eksponatem podłogowym (m). */
export const VIEW_DEPTH = 6

/** Prostokąt przy krawędzi `edge` wnętrza: przedział wzdłuż [from, to], od `offset` do `offset + depth` w głąb sali. */
export function edgeRect(interior: Rect, edge: Facing, from: number, to: number, offset: number, depth: number): Rect {
  switch (edge) {
    case 'N': return { x: from, z: interior.z + offset, width: to - from, depth }
    case 'S': return { x: from, z: interior.z + interior.depth - offset - depth, width: to - from, depth }
    case 'W': return { x: interior.x + offset, z: from, width: depth, depth: to - from }
    case 'E': return { x: interior.x + interior.width - offset - depth, z: from, width: depth, depth: to - from }
  }
}

const alongRange = (interior: Rect, edge: Facing): [number, number] =>
  edge === 'N' || edge === 'S' ? [interior.x, interior.x + interior.width] : [interior.z, interior.z + interior.depth]

/** Strefy przed otworami drzwi danego modułu (gniazda `doorSockets` leżą na jego krawędziach). */
export function doorApproachZones(bounds: Rect, doorSockets: readonly Socket[]): Rect[] {
  const interior = interiorOf(bounds)
  return doorSockets.map(s => {
    const c = s.facing === 'N' || s.facing === 'S' ? s.at[0] : s.at[1]
    const half = PORTAL_WIDTH / 2 + DOOR_APPROACH_MARGIN
    return edgeRect(interior, s.facing, c - half, c + half, 0, DOOR_APPROACH_DEPTH)
  })
}

/**
 * Przesunięcia (di, dj) kandydatów eksponatu podłogowego w krokach siatki, posortowane raz: odległość od punktu startowego,
 * potem z, potem x (rosnąco). Zasięg pokrywa największe wnętrze katalogu (23,7 m) z każdego punktu startowego.
 */
const GRID_REACH = Math.ceil(24 / CANDIDATE_STEP)
const GRID_OFFSETS: Int16Array = (() => {
  const list: [number, number][] = []
  for (let dj = -GRID_REACH; dj <= GRID_REACH; dj++) for (let di = -GRID_REACH; di <= GRID_REACH; di++) list.push([di, dj])
  list.sort((a, b) => a[0] ** 2 + a[1] ** 2 - (b[0] ** 2 + b[1] ** 2) || a[1] - b[1] || a[0] - b[0])
  return Int16Array.from(list.flat())
})()

/** Środki kolejnych kandydatów: od `mid` naprzemiennie na zewnątrz co krok, w granicach [lo, hi]. */
function alongCandidates(mid: number, lo: number, hi: number): number[] {
  if (hi < lo - 1e-9) return []
  const out: number[] = []
  const reach = Math.max(mid - lo, hi - mid)
  for (let k = 0; k * CANDIDATE_STEP <= reach + 1e-9; k++) {
    for (const c of k === 0 ? [mid] : [mid + k * CANDIDATE_STEP, mid - k * CANDIDATE_STEP]) {
      if (c >= lo - 1e-9 && c <= hi + 1e-9) out.push(c)
    }
  }
  return out
}

/**
 * Montaż eksponatów w sali (krok §11.10) — zachłanny, deterministyczny:
 * kolejność eksponatów wg hierarchii; ściany: tylna → boczne (kolejność z seeda) → frontowa obok drzwi;
 * eksponaty podłogowe na siatce 0,5 m od środka sali, a gdy to się nie uda — od punktu bliżej tylnej ściany
 * (duża instalacja z tyłu, mniejsze przed nią). Warunki: obrys, cokół i strefa prześwitu w wnętrzu,
 * obrys i cokół poza innymi obrysami, strefami prześwitu i dojściami do drzwi; strefa prześwitu bez cudzych obrysów.
 * `strictView`: eksponat podłogowy nie stoi w pasie widoku (VIEW_DEPTH) innego podłogowego i odwrotnie.
 * Zwraca null, gdy któryś eksponat się nie mieści.
 */
export function furnishRoom(bounds: Rect, doorSockets: readonly Socket[], entrance: Facing, sideFirst: boolean, plans: readonly PlannedExhibit[], strictView = true): PlacedExhibit[] | null {
  return furnishFrom(bounds, doorSockets, entrance, sideFirst, plans, strictView, 0)
    ?? furnishFrom(bounds, doorSockets, entrance, sideFirst, plans, strictView, BACK_FOCUS)
}

/** Montaż w sali o obrysie `bounds` z jednym gniazdem wejścia (jak `furnishRoom`). */
export type Furnisher = (bounds: Rect, entry: Socket, sideFirst: boolean, plans: readonly PlannedExhibit[], strictView: boolean) => PlacedExhibit[] | null

/**
 * Układ kanoniczny sali: wejście od południa, wnętrze [0, W] × [0, D]. Przekształcenie punktu do świata (sala w narożniku 0,0
 * o wymiarach po obrocie) dla wejścia `entrance` — sztywny obrót, więc zachowuje odległości, prześwity i dojścia.
 */
function toWorld(entrance: Facing, W: number, D: number): (x: number, z: number) => [number, number] {
  switch (entrance) {
    case 'S': return (x, z) => [x, z]
    case 'N': return (x, z) => [W - x, D - z]
    case 'E': return (x, z) => [z, W - x]
    case 'W': return (x, z) => [D - z, x]
  }
}

const LOCAL_TO_WORLD: Readonly<Record<Facing, Readonly<Record<Facing, Facing>>>> = {
  S: { N: 'N', E: 'E', S: 'S', W: 'W' },
  N: { N: 'S', E: 'W', S: 'N', W: 'E' },
  E: { N: 'W', E: 'N', S: 'E', W: 'S' },
  W: { N: 'E', E: 'S', S: 'W', W: 'N' },
}

/**
 * `furnishRoom` z pamięcią: wynik liczymy raz w układzie kanonicznym (wejście od południa, narożnik 0,0) dla wymiarów,
 * położenia gniazda wejścia, kolejności ścian, trybu widoku i listy planów (tożsamość tablicy), potem obracamy i przesuwamy.
 * Dzięki temu montaż nie zależy od obrotu modułu ani od jego położenia w muzeum.
 */
export function cachedFurnisher(): Furnisher {
  const cache = new Map<string, PlacedExhibit[] | null>()
  const lists = new Map<readonly PlannedExhibit[], number>()
  return (bounds, entry, sideFirst, plans, strictView) => {
    let list = lists.get(plans)
    if (list === undefined) { list = lists.size; lists.set(plans, list) }
    const across = entry.facing === 'N' || entry.facing === 'S'
    const W = across ? bounds.width : bounds.depth, D = across ? bounds.depth : bounds.width
    const along = entry.facing === 'S' ? entry.at[0] - bounds.x : entry.facing === 'N' ? bounds.x + bounds.width - entry.at[0]
      : entry.facing === 'E' ? bounds.z + bounds.depth - entry.at[1] : entry.at[1] - bounds.z
    const key = [list, W, D, along, sideFirst, strictView].join('|')
    let local = cache.get(key)
    if (local === undefined) {
      local = furnishRoom({ x: 0, z: 0, width: W, depth: D }, [{ ...entry, at: [along, D], facing: 'S' }], 'S', sideFirst, plans, strictView)
      cache.set(key, local)
    }
    const point = toWorld(entry.facing, W, D)
    const facings = LOCAL_TO_WORLD[entry.facing]
    const rect = (r: Rect): Rect => {
      const [ax, az] = point(r.x, r.z), [bx, bz] = point(r.x + r.width, r.z + r.depth)
      return { x: Math.min(ax, bx) + bounds.x, z: Math.min(az, bz) + bounds.z, width: Math.abs(bx - ax), depth: Math.abs(bz - az) }
    }
    return local && local.map(p => {
      const [cx, cz] = point(p.center[0], p.center[1])
      return {
        ...p, center: [cx + bounds.x, cz + bounds.z] as const, facing: facings[p.facing], footprint: rect(p.footprint),
        pedestal: p.pedestal && rect(p.pedestal), zone: rect(p.zone), view: p.view && rect(p.view),
      }
    })
  }
}

/** Przesunięcie punktu startowego eksponatów podłogowych ku tylnej ścianie (ułamek głębokości wnętrza). */
const BACK_FOCUS = 0.25

function furnishFrom(bounds: Rect, doorSockets: readonly Socket[], entrance: Facing, sideFirst: boolean, plans: readonly PlannedExhibit[], strictView: boolean, focus: number): PlacedExhibit[] | null {
  const interior = interiorOf(bounds)
  const keepOut = doorApproachZones(bounds, doorSockets)
  const placed: PlacedExhibit[] = []
  const side = rotateFacing(entrance, sideFirst ? 90 : 270)
  const walls: Facing[] = [oppositeFacing(entrance), side, oppositeFacing(side), entrance]
  const [bx, bz] = facingVector(oppositeFacing(entrance))
  const mx = interior.x + interior.width / 2 + bx * focus * interior.width
  const mz = interior.z + interior.depth / 2 + bz * focus * interior.depth

  /** Ciało (obrys lub cokół) w wnętrzu, poza dojściami do drzwi, cudzymi ciałami i strefami prześwitu. */
  const bodyFree = (b: Rect) => {
    if (!rectContains(interior, b)) return false
    for (const k of keepOut) if (rectsOverlap(k, b)) return false
    for (const p of placed) {
      if (rectsOverlap(p.zone, b) || rectsOverlap(p.footprint, b) || (p.pedestal !== null && rectsOverlap(p.pedestal, b))) return false
    }
    return true
  }
  const accepts = (footprint: Rect, pedestal: Rect | null, zone: Rect, view: Rect | null) => {
    if (!rectContains(interior, zone) || (pedestal !== null && !bodyFree(pedestal))) return false
    for (const p of placed) {
      if (rectsOverlap(p.footprint, zone) || (p.pedestal !== null && rectsOverlap(p.pedestal, zone))) return false
      if (view !== null && p.view !== null && (rectsOverlap(p.view, footprint) || rectsOverlap(view, p.footprint))) return false
    }
    return true
  }
  const pedestalFor = (plan: PlannedExhibit, footprint: Rect, facing: Facing) => plan.pedestal ? pedestalRect(footprint, facing, plan.pedestal) : null

  for (const plan of plans) {
    const { size, clearance, mount } = plan.measured
    const [w, , d] = size
    let found: PlacedExhibit | null = null
    if (mount === 'wall') {
      for (const wall of walls) {
        const facing = oppositeFacing(wall)
        const [lo, hi] = alongRange(interior, wall)
        for (const c of alongCandidates((lo + hi) / 2, lo + w / 2, hi - w / 2)) {
          const footprint = edgeRect(interior, wall, c - w / 2, c + w / 2, 0, d)
          if (!bodyFree(footprint)) continue
          const zone = clearanceZone(footprint, facing, mount, clearance)
          const pedestal = pedestalFor(plan, footprint, facing)
          if (accepts(footprint, pedestal, zone, null)) {
            const center: [number, number] = [footprint.x + footprint.width / 2, footprint.z + footprint.depth / 2]
            found = { plan, center, facing, footprint, pedestal, zone, view: null }
            break
          }
        }
        if (found) break
      }
    } else {
      // Oś życia biegnie wzdłuż kierunku wejścia (przodem do boku), pozostałe patrzą na wejście.
      const facings = plan.type === 'life-timeline'
        ? [side, oppositeFacing(side), entrance, oppositeFacing(entrance)]
        : [entrance, side, oppositeFacing(side), oppositeFacing(entrance)]
      for (const facing of facings) {
        const probe = footprintFor([0, 0], size, facing)
        const x0 = interior.x + clearance + probe.width / 2, x1 = interior.x + interior.width - clearance - probe.width / 2
        const z0 = interior.z + clearance + probe.depth / 2, z1 = interior.z + interior.depth - clearance - probe.depth / 2
        for (let k = 0; k < GRID_OFFSETS.length; k += 2) {
          const x = mx + (GRID_OFFSETS[k] as number) * CANDIDATE_STEP, z = mz + (GRID_OFFSETS[k + 1] as number) * CANDIDATE_STEP
          if (x < x0 - 1e-9 || x > x1 + 1e-9 || z < z0 - 1e-9 || z > z1 + 1e-9) continue
          const footprint = footprintFor([x, z], size, facing)
          if (!bodyFree(footprint)) continue
          const zone = clearanceZone(footprint, facing, mount, clearance)
          const view = strictView ? viewCorridor(interior, footprint, facing) : null
          const pedestal = pedestalFor(plan, footprint, facing)
          if (accepts(footprint, pedestal, zone, view)) { found = { plan, center: [x, z], facing, footprint, pedestal, zone, view }; break }
        }
        if (found) break
      }
    }
    if (!found) return null
    placed.push(found)
  }
  return placed
}
