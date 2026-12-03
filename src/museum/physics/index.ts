import type { MovePlayer, XZ } from '../../core/contracts'
import type { MuseumLayout } from '../../core/schema'

export type Collision = MuseumLayout['collision']
type Rect = Collision['solids'][number]

/** Promień gracza (art direction §3). */
export const PLAYER_RADIUS = 0.45

interface Box { minX: number; maxX: number; minZ: number; maxZ: number }

const SKIN = 1e-6
const BIG = 1e9
const MAX_ITERATIONS = 6

const boxOf = (r: Rect, grow: number): Box => ({ minX: r.x - grow, maxX: r.x + r.width + grow, minZ: r.z - grow, maxZ: r.z + r.depth + grow })

/**
 * Przeszkody dla środka gracza = prostokąty (solids, zablokowane komórki, obszar poza siatką) powiększone o promień.
 * Zbiera tylko te, które mogą dotknąć obwiedni ruchu.
 */
function collectObstacles(c: Collision, radius: number, lo: XZ, hi: XZ): Box[] {
  const reach = radius * 2 + 1
  const minX = lo[0] - reach, maxX = hi[0] + reach, minZ = lo[1] - reach, maxZ = hi[1] + reach
  const overlaps = (b: Box) => b.maxX > minX && b.minX < maxX && b.maxZ > minZ && b.minZ < maxZ
  const out: Box[] = []
  for (const s of c.solids) {
    const b = boxOf(s, radius)
    if (overlaps(b)) out.push(b)
  }
  const [ox, oz] = c.origin
  const cs = c.cellSize
  const gx1 = ox + c.width * cs, gz1 = oz + c.depth * cs
  // Poza siatką: cztery półpłaszczyzny.
  const outside: Box[] = [
    { minX: -BIG, maxX: ox + radius, minZ: -BIG, maxZ: BIG },
    { minX: gx1 - radius, maxX: BIG, minZ: -BIG, maxZ: BIG },
    { minX: -BIG, maxX: BIG, minZ: -BIG, maxZ: oz + radius },
    { minX: -BIG, maxX: BIG, minZ: gz1 - radius, maxZ: BIG },
  ]
  for (const b of outside) if (overlaps(b)) out.push(b)
  const i0 = Math.max(0, Math.floor((minX - ox) / cs)), i1 = Math.min(c.width - 1, Math.floor((maxX - ox) / cs))
  const j0 = Math.max(0, Math.floor((minZ - oz) / cs)), j1 = Math.min(c.depth - 1, Math.floor((maxZ - oz) / cs))
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      if (c.cells[j * c.width + i] === 1) {
        out.push({ minX: ox + i * cs - radius, maxX: ox + (i + 1) * cs + radius, minZ: oz + j * cs - radius, maxZ: oz + (j + 1) * cs + radius })
      }
    }
  }
  return out
}

interface Hit { t: number; axis: 'x' | 'z' }

/** Najwcześniejsze wejście odcinka p + t·d, t∈[0,1), w prostokąt (slab test). Dotknięcie krawędzi z zewnątrz nie jest wejściem. */
function sweep(px: number, pz: number, dx: number, dz: number, b: Box): Hit | null {
  let tEnter = -Infinity, tExit = Infinity
  let axis: 'x' | 'z' = 'x'
  if (dx === 0) {
    if (px <= b.minX || px >= b.maxX) return null
  } else {
    const t1 = (b.minX - px) / dx, t2 = (b.maxX - px) / dx
    tEnter = Math.min(t1, t2); tExit = Math.max(t1, t2)
  }
  if (dz === 0) {
    if (pz <= b.minZ || pz >= b.maxZ) return null
  } else {
    const t1 = (b.minZ - pz) / dz, t2 = (b.maxZ - pz) / dz
    const lo = Math.min(t1, t2), hi = Math.max(t1, t2)
    if (lo > tEnter) { tEnter = lo; axis = 'z' }
    tExit = Math.min(tExit, hi)
  }
  if (!(tEnter < tExit) || tExit <= 0 || tEnter < 0 || tEnter >= 1) return null
  return { t: tEnter, axis }
}

const strictlyInside = (x: number, z: number, b: Box) => x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ

/** Wypycha punkt startowy z przeszkód o najmniejszą głębokość; null, gdy utknął (za głęboko albo w zamkniętej przestrzeni). */
function depenetrate(x: number, z: number, obstacles: readonly Box[], maxPush: number): XZ | null {
  for (let pass = 0; pass < 4; pass++) {
    const b = obstacles.find(o => strictlyInside(x, z, o))
    if (!b) return [x, z]
    const options: [number, number, number][] = [
      [x - b.minX, b.minX - SKIN, z], [b.maxX - x, b.maxX + SKIN, z],
      [z - b.minZ, x, b.minZ - SKIN], [b.maxZ - z, x, b.maxZ + SKIN],
    ]
    let best = options[0] as [number, number, number]
    for (const o of options) if (o[0] < best[0]) best = o
    if (best[0] > maxPush) return null
    x = best[1]; z = best[2]
  }
  return obstacles.some(o => strictlyInside(x, z, o)) ? null : [x, z]
}

/** Czy okrąg o promieniu `radius` w punkcie leży w całości na wolnym polu siatki (poza solids i zablokowanymi komórkami). */
export function isPositionFree(collision: Collision, at: XZ, radius: number = PLAYER_RADIUS): boolean {
  if (!Number.isFinite(at[0]) || !Number.isFinite(at[1])) return false
  return !collectObstacles(collision, radius, at, at).some(b => strictlyInside(at[0], at[1], b))
}

/**
 * Przesuwa gracza (okrąg o promieniu `radius` w płaszczyźnie XZ) o `delta` z całą drogą (bez tunelowania),
 * ślizgiem wzdłuż ścian (składowa normalna jest odrzucana) i blokadą poza siatką.
 * Punkt startowy zablokowany głębiej niż 2 × radius albo poza siatką → zwraca `from` bez zmian (stan do resetu do spawnu).
 * Przeszkody to prostokąty powiększone o promień (narożniki kwadratowe — konserwatywnie).
 */
export const movePlayer: MovePlayer = (collision, from, delta, radius) => {
  const [fx, fz] = from
  if (![fx, fz, delta[0], delta[1], radius].every(Number.isFinite)) return [fx, fz]
  if (delta[0] === 0 && delta[1] === 0) return [fx, fz]
  const lo: XZ = [Math.min(fx, fx + delta[0]), Math.min(fz, fz + delta[1])]
  const hi: XZ = [Math.max(fx, fx + delta[0]), Math.max(fz, fz + delta[1])]
  const obstacles = collectObstacles(collision, radius, lo, hi)
  const start = depenetrate(fx, fz, obstacles, radius * 2)
  if (!start) return [fx, fz]
  let [x, z] = start
  let rx = delta[0], rz = delta[1]
  for (let i = 0; i < MAX_ITERATIONS && (rx !== 0 || rz !== 0); i++) {
    let best: Hit | null = null
    for (const b of obstacles) {
      const hit = sweep(x, z, rx, rz, b)
      if (hit && (!best || hit.t < best.t)) best = hit
    }
    if (!best) { x += rx; z += rz; break }
    x += rx * best.t; z += rz * best.t
    if (best.axis === 'x') { x -= Math.sign(rx) * SKIN; rz *= 1 - best.t; rx = 0 }
    else { z -= Math.sign(rz) * SKIN; rx *= 1 - best.t; rz = 0 }
  }
  return [x, z]
}

export interface CollisionGridInput {
  /** Wolne obszary w świecie: wnętrza sal i wycięcia drzwi. Komórka jest wolna, gdy jej środek leży w którymś prostokącie. */
  readonly walkable: readonly Rect[]
  /** Dokładne AABB ścian i eksponatów (przechodzą do `solids` bez zmian). */
  readonly solids?: readonly Rect[]
  readonly cellSize?: number
}

/** Buduje siatkę kolizji 0/1 z obrysów. Rzuca RangeError, gdy siatka przekracza 512 × 512 (limit schematu) albo brak wolnych obszarów. */
export function buildCollisionGrid(input: CollisionGridInput): Collision {
  const cs = input.cellSize ?? 1
  if (input.walkable.length === 0) throw new RangeError('buildCollisionGrid: brak wolnych obszarów')
  let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity
  for (const r of input.walkable) {
    minX = Math.min(minX, r.x); minZ = Math.min(minZ, r.z)
    maxX = Math.max(maxX, r.x + r.width); maxZ = Math.max(maxZ, r.z + r.depth)
  }
  const ox = Math.floor(minX / cs) * cs, oz = Math.floor(minZ / cs) * cs
  const width = Math.ceil((maxX - ox) / cs), depth = Math.ceil((maxZ - oz) / cs)
  if (width > 512 || depth > 512) throw new RangeError(`buildCollisionGrid: siatka ${width}×${depth} przekracza 512×512`)
  const cells: (0 | 1)[] = []
  for (let j = 0; j < depth; j++) {
    const cz = oz + (j + 0.5) * cs
    for (let i = 0; i < width; i++) {
      const cx = ox + (i + 0.5) * cs
      cells.push(input.walkable.some(r => cx >= r.x && cx < r.x + r.width && cz >= r.z && cz < r.z + r.depth) ? 0 : 1)
    }
  }
  return { origin: [ox, oz], cellSize: cs, width, depth, cells, solids: (input.solids ?? []).map(s => ({ ...s })) }
}
