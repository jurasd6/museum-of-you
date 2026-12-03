import { PORTAL_WIDTH, oppositeFacing, rotateFacing, type Facing, type Rect, type Socket } from '../architecture'
import { clearanceZone, footprintFor, frontRect, interiorOf, rectContains, rectsOverlap } from '../layout'
import type { PlannedExhibit } from './exhibits'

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
  readonly zone: Rect
  /** Pas widoku przed eksponatem podłogowym aż do ściany (null dla ściennych) — nic podłogowego go nie zasłania. */
  readonly view: Rect | null
}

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
 * eksponaty podłogowe na siatce 0,5 m od środka sali. Warunki: obrys i strefa prześwitu w wnętrzu,
 * obrys poza innymi obrysami, strefami prześwitu i dojściami do drzwi; strefa prześwitu bez cudzych obrysów.
 * `strictView`: eksponat podłogowy nie stoi w pasie widoku (VIEW_DEPTH) innego podłogowego i odwrotnie.
 * Zwraca null, gdy któryś eksponat się nie mieści.
 */
export function furnishRoom(bounds: Rect, doorSockets: readonly Socket[], entrance: Facing, sideFirst: boolean, plans: readonly PlannedExhibit[], strictView = true): PlacedExhibit[] | null {
  const interior = interiorOf(bounds)
  const keepOut = doorApproachZones(bounds, doorSockets)
  const placed: PlacedExhibit[] = []
  const side = rotateFacing(entrance, sideFirst ? 90 : 270)
  const walls: Facing[] = [oppositeFacing(entrance), side, oppositeFacing(side), entrance]
  const [mx, mz] = [interior.x + interior.width / 2, interior.z + interior.depth / 2]

  const accepts = (footprint: Rect, zone: Rect, view: Rect | null) =>
    rectContains(interior, footprint) && rectContains(interior, zone)
    && !keepOut.some(k => rectsOverlap(k, footprint))
    && !placed.some(p => rectsOverlap(p.footprint, footprint) || rectsOverlap(p.zone, footprint) || rectsOverlap(p.footprint, zone)
      || (view !== null && p.view !== null && (rectsOverlap(p.view, footprint) || rectsOverlap(view, p.footprint))))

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
          const zone = clearanceZone(footprint, facing, mount, clearance)
          if (accepts(footprint, zone, null)) {
            const center: [number, number] = [footprint.x + footprint.width / 2, footprint.z + footprint.depth / 2]
            found = { plan, center, facing, footprint, zone, view: null }
            break
          }
        }
        if (found) break
      }
    } else {
      // Oś życia biegnie wzdłuż kierunku wejścia (przodem do boku), licznik patrzy na wejście.
      const facings = plan.type === 'life-timeline'
        ? [side, oppositeFacing(side), entrance, oppositeFacing(entrance)]
        : [entrance, side, oppositeFacing(side), oppositeFacing(entrance)]
      for (const facing of facings) {
        const probe = footprintFor([0, 0], size, facing)
        const xs = alongCandidates(mx, interior.x + clearance + probe.width / 2, interior.x + interior.width - clearance - probe.width / 2)
        const zs = alongCandidates(mz, interior.z + clearance + probe.depth / 2, interior.z + interior.depth - clearance - probe.depth / 2)
        const candidates: [number, number, number][] = []
        for (const z of zs) for (const x of xs) candidates.push([(x - mx) ** 2 + (z - mz) ** 2, x, z])
        candidates.sort((a, b) => a[0] - b[0] || a[2] - b[2] || a[1] - b[1])
        for (const [, x, z] of candidates) {
          const footprint = footprintFor([x, z], size, facing)
          const zone = clearanceZone(footprint, facing, mount, clearance)
          const view = strictView ? viewCorridor(interior, footprint, facing) : null
          if (accepts(footprint, zone, view)) { found = { plan, center: [x, z], facing, footprint, zone, view }; break }
        }
        if (found) break
      }
    }
    if (!found) return null
    placed.push(found)
  }
  return placed
}
