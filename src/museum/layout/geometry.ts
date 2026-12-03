import type { Exhibit } from '../../core/schema'
import { MIN_PASSAGE, WALL_THICKNESS, type Facing, type Rect } from '../architecture'

/** Tolerancja porównań geometrycznych walidatora (layout zaokrągla współrzędne do 0,1 mm). */
export const GEOMETRY_EPS = 1e-3
/** Odległość punktu interakcji od przedniej krawędzi eksponatu (poza cokołem przed ścianą przedmiotów). */
export const INTERACTION_DISTANCE = 1.0

export type XZPoint = readonly [x: number, z: number]

/** Zaokrąglenie do 0,1 mm — stabilny JSON bez szumu arytmetyki zmiennoprzecinkowej (i bez -0). */
export function round4(value: number): number {
  const r = Math.round(value * 10000) / 10000
  return r === 0 ? 0 : r
}

export function roundRect(r: Rect): Rect {
  return { x: round4(r.x), z: round4(r.z), width: round4(r.width), depth: round4(r.depth) }
}

/** Przecięcie wnętrz (półotwarte granice): stykające się prostokąty się nie przecinają. */
export function rectsOverlap(a: Rect, b: Rect, eps = 1e-9): boolean {
  return a.x < b.x + b.width - eps && b.x < a.x + a.width - eps && a.z < b.z + b.depth - eps && b.z < a.z + a.depth - eps
}

export function rectContains(outer: Rect, inner: Rect, eps = 1e-9): boolean {
  return inner.x >= outer.x - eps && inner.z >= outer.z - eps
    && inner.x + inner.width <= outer.x + outer.width + eps && inner.z + inner.depth <= outer.z + outer.depth + eps
}

export function pointInRect(p: XZPoint, r: Rect, eps = 0): boolean {
  return p[0] >= r.x - eps && p[0] <= r.x + r.width + eps && p[1] >= r.z - eps && p[1] <= r.z + r.depth + eps
}

export function expandRect(r: Rect, margin: number): Rect {
  return { x: r.x - margin, z: r.z - margin, width: r.width + 2 * margin, depth: r.depth + 2 * margin }
}

/** Wnętrze modułu/sali: obrys osi ścian pomniejszony o połowę grubości ściany. */
export function interiorOf(bounds: Rect): Rect {
  return expandRect(bounds, -WALL_THICKNESS / 2)
}

export function rectCenter(r: Rect): [number, number] {
  return [r.x + r.width / 2, r.z + r.depth / 2]
}

const FACING_VECTORS: Readonly<Record<Facing, readonly [number, number]>> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }

/** Wektor jednostkowy kierunku (północ = −Z, wschód = +X). */
export function facingVector(f: Facing): readonly [number, number] {
  return FACING_VECTORS[f]
}

/**
 * Konwencja yaw (radiany, obrót wokół +Y jak `Object3D.rotation.y` w Three): model zbudowany przodem do +Z
 * po obrocie patrzy w kierunku (sin yaw, cos yaw). Yaw 0 → S, π/2 → E, π → N, 3π/2 → W.
 */
const YAW_FACINGS: readonly Facing[] = ['S', 'E', 'N', 'W']
export function yawForFacing(f: Facing): number {
  return YAW_FACINGS.indexOf(f) * (Math.PI / 2)
}

/** Kierunek przodu dla yaw będącego wielokrotnością ćwierć obrotu; inne kąty → null. */
export function facingForYaw(yaw: number): Facing | null {
  if (!Number.isFinite(yaw)) return null
  const quarter = Math.round(yaw / (Math.PI / 2))
  if (Math.abs(yaw - quarter * (Math.PI / 2)) > 1e-6) return null
  return YAW_FACINGS[((quarter % 4) + 4) % 4] ?? null
}

/** Obrys XZ eksponatu o rozmiarze [szerokość, wysokość, głębokość] obróconego przodem w kierunku `facing`. */
export function footprintFor(center: XZPoint, size: readonly [number, number, number], facing: Facing): Rect {
  const [w, , d] = size
  const alongX = facing === 'N' || facing === 'S'
  const fw = alongX ? w : d, fd = alongX ? d : w
  return { x: center[0] - fw / 2, z: center[1] - fd / 2, width: fw, depth: fd }
}

/** Głębokość cokołu przed ścianą przedmiotów (prześwit ponad minimalne przejście 2,2 m, art direction §6.1). */
export function pedestalDepth(exhibit: Pick<Exhibit, 'space'>): number {
  return exhibit.space.mount === 'wall' ? Math.max(0, exhibit.space.clearance - MIN_PASSAGE) : 0
}

/** Prostokąt przy krawędzi przedniej obrysu, sięgający `depth` w kierunku `facing`, zaczynając `offset` od krawędzi. */
export function frontRect(footprint: Rect, facing: Facing, offset: number, depth: number): Rect {
  switch (facing) {
    case 'N': return { x: footprint.x, z: footprint.z - offset - depth, width: footprint.width, depth }
    case 'S': return { x: footprint.x, z: footprint.z + footprint.depth + offset, width: footprint.width, depth }
    case 'W': return { x: footprint.x - offset - depth, z: footprint.z, width: depth, depth: footprint.depth }
    case 'E': return { x: footprint.x + footprint.width + offset, z: footprint.z, width: depth, depth: footprint.depth }
  }
}

/**
 * Strefa prześwitu eksponatu: przed ścianą (mount 'wall') pas o głębokości `clearance` przed obrysem,
 * dla eksponatu podłogowego pierścień `clearance` wokół obrysu (measure: „prześwit z każdej strony”).
 */
export function clearanceZone(footprint: Rect, facing: Facing, mount: Exhibit['space']['mount'], clearance: number): Rect {
  return mount === 'wall' ? frontRect(footprint, facing, 0, clearance) : expandRect(footprint, clearance)
}

/** Punkt, w którym zwiedzający staje, by obejrzeć eksponat: przed środkiem przedniej krawędzi, za cokołem. */
export function interactionPoint(exhibit: Pick<Exhibit, 'yaw' | 'space'>): [number, number] {
  const facing = facingForYaw(exhibit.yaw) ?? 'S'
  const f = exhibit.space.footprint
  const [cx, cz] = rectCenter(f)
  const [vx, vz] = facingVector(facing)
  const half = vx !== 0 ? f.width / 2 : f.depth / 2
  const distance = half + pedestalDepth(exhibit) + INTERACTION_DISTANCE
  return [round4(cx + vx * distance), round4(cz + vz * distance)]
}

/** Odejmuje przedziały [a, b) od przedziału bazowego; wynik posortowany, bez odcinków krótszych niż `minLength`. */
export function subtractIntervals(base: readonly [number, number], cuts: readonly (readonly [number, number])[], minLength = 1e-6): [number, number][] {
  let pieces: [number, number][] = [[base[0], base[1]]]
  for (const [c0, c1] of cuts) {
    const next: [number, number][] = []
    for (const [p0, p1] of pieces) {
      if (c1 <= p0 || c0 >= p1) { next.push([p0, p1]); continue }
      if (c0 > p0) next.push([p0, c0])
      if (c1 < p1) next.push([c1, p1])
    }
    pieces = next
  }
  return pieces.filter(([a, b]) => b - a > minLength)
}
