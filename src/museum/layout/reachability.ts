import type { MuseumLayout } from '../../core/schema'
import { PLAYER_RADIUS, isPositionFree } from '../physics'
import type { XZPoint } from './geometry'

type Collision = MuseumLayout['collision']

/**
 * Krok siatki próbkowania środka gracza. Przeszkody powiększone o promień mają ≥ 2·0,45 m szerokości,
 * więc osiowy krok 0,5 m między dwoma wolnymi węzłami nie może przeciąć przeszkody.
 */
export const LATTICE_STEP = 0.5
const BIG = 1e9

export interface Lattice {
  readonly ox: number
  readonly oz: number
  readonly step: number
  readonly nx: number
  readonly nz: number
  /** 1 = środek gracza może tu stać (ta sama reguła co `isPositionFree`). */
  readonly free: Uint8Array
}

interface Box { minX: number; maxX: number; minZ: number; maxZ: number }

/** Maksymalnie 9 bajtów na węzeł dla trzech tablic BFS. */
const MAX_LATTICE_NODES = 512 * 512

export function latticeDimensions(c: Collision, budget = MAX_LATTICE_NODES) {
  const spanX = c.width * c.cellSize, spanZ = c.depth * c.cellSize
  const nx = Math.max(1, Math.floor(spanX / LATTICE_STEP)), nz = Math.max(1, Math.floor(spanZ / LATTICE_STEP))
  const count = nx * nz
  if (!Number.isFinite(c.origin[0] + spanX) || !Number.isFinite(c.origin[1] + spanZ) ||
      !Number.isSafeInteger(count) || count > Math.min(budget, MAX_LATTICE_NODES)) return null
  return { nx, nz, spanX, spanZ }
}

/** Rasteryzuje dostępność środka gracza o promieniu `radius` (solids, zablokowane komórki, brzeg siatki). */
export function buildLattice(collision: Collision, radius: number = PLAYER_RADIUS): Lattice | null {
  const dimensions = latticeDimensions(collision)
  if (!dimensions) return null
  const [ox, oz] = collision.origin
  const step = LATTICE_STEP
  const { spanX, spanZ, nx, nz } = dimensions
  const free = new Uint8Array(nx * nz).fill(1)
  const block = (b: Box) => {
    const i0 = Math.max(0, Math.floor((b.minX - ox) / step - 0.5)), i1 = Math.min(nx - 1, Math.ceil((b.maxX - ox) / step - 0.5))
    const j0 = Math.max(0, Math.floor((b.minZ - oz) / step - 0.5)), j1 = Math.min(nz - 1, Math.ceil((b.maxZ - oz) / step - 0.5))
    for (let j = j0; j <= j1; j++) {
      const z = oz + (j + 0.5) * step
      if (!(z > b.minZ && z < b.maxZ)) continue
      for (let i = i0; i <= i1; i++) {
        const x = ox + (i + 0.5) * step
        if (x > b.minX && x < b.maxX) free[j * nx + i] = 0
      }
    }
  }
  block({ minX: -BIG, maxX: ox + radius, minZ: -BIG, maxZ: BIG })
  block({ minX: ox + spanX - radius, maxX: BIG, minZ: -BIG, maxZ: BIG })
  block({ minX: -BIG, maxX: BIG, minZ: -BIG, maxZ: oz + radius })
  block({ minX: -BIG, maxX: BIG, minZ: oz + spanZ - radius, maxZ: BIG })
  const cs = collision.cellSize
  for (let j = 0; j < collision.depth; j++) {
    for (let i = 0; i < collision.width; i++) {
      if (collision.cells[j * collision.width + i] !== 1) continue
      block({ minX: ox + i * cs - radius, maxX: ox + (i + 1) * cs + radius, minZ: oz + j * cs - radius, maxZ: oz + (j + 1) * cs + radius })
    }
  }
  for (const s of collision.solids) {
    block({ minX: s.x - radius, maxX: s.x + s.width + radius, minZ: s.z - radius, maxZ: s.z + s.depth + radius })
  }
  return { ox, oz, step, nx, nz, free }
}

export function nodePoint(l: Lattice, index: number): [number, number] {
  const i = index % l.nx, j = Math.floor(index / l.nx)
  return [l.ox + (i + 0.5) * l.step, l.oz + (j + 0.5) * l.step]
}

/** Do 4 węzłów otaczających punkt, w stałej kolejności. */
function surroundingNodes(l: Lattice, p: XZPoint): number[] {
  const fi = (p[0] - l.ox) / l.step - 0.5, fj = (p[1] - l.oz) / l.step - 0.5
  const out: number[] = []
  for (const j of [Math.floor(fj), Math.floor(fj) + 1]) {
    for (const i of [Math.floor(fi), Math.floor(fi) + 1]) {
      if (i >= 0 && j >= 0 && i < l.nx && j < l.nz) out.push(j * l.nx + i)
    }
  }
  return out
}

/** Czy odcinek jest wolny dla gracza (próbkowanie co 5 cm funkcją fizyki). */
export function segmentFree(collision: Collision, a: XZPoint, b: XZPoint, radius: number = PLAYER_RADIUS): boolean {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  const steps = Math.max(1, Math.ceil(length / 0.05))
  for (let k = 0; k <= steps; k++) {
    const t = k / steps
    if (!isPositionFree(collision, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], radius)) return false
  }
  return true
}

export interface Reach {
  readonly lattice: Lattice
  /** Poprzednik w BFS (−1 = start, −2 = nieodwiedzony). */
  readonly parent: Int32Array
  readonly start: number
}

/** BFS (4-sąsiedztwo) po wolnych węzłach od punktu `from`; null, gdy punkt nie jest wolny lub nie ma wolnego węzła obok. */
export function explore(collision: Collision, from: XZPoint, radius: number = PLAYER_RADIUS, lattice = buildLattice(collision, radius)): Reach | null {
  if (!lattice || !isPositionFree(collision, from, radius)) return null
  const start = surroundingNodes(lattice, from).find(n => lattice.free[n] === 1 && segmentFree(collision, from, nodePoint(lattice, n), radius))
  if (start === undefined) return null
  const parent = new Int32Array(lattice.free.length).fill(-2)
  parent[start] = -1
  const queue = new Int32Array(lattice.free.length)
  let head = 0, tail = 0
  queue[tail++] = start
  const { nx, nz, free } = lattice
  while (head < tail) {
    const n = queue[head++] as number
    const i = n % nx, j = (n - i) / nx
    const visit = (m: number) => {
      if (free[m] === 1 && parent[m] === -2) { parent[m] = n; queue[tail++] = m }
    }
    if (i > 0) visit(n - 1)
    if (i < nx - 1) visit(n + 1)
    if (j > 0) visit(n - nx)
    if (j < nz - 1) visit(n + nx)
  }
  return { lattice, parent, start }
}

/** Węzeł odwiedzony w BFS, z którego da się dojść prosto do punktu; −1, gdy brak. */
export function reachedNode(collision: Collision, reach: Reach, target: XZPoint, radius: number = PLAYER_RADIUS): number {
  if (!isPositionFree(collision, target, radius)) return -1
  for (const n of surroundingNodes(reach.lattice, target)) {
    if (reach.parent[n] !== -2 && segmentFree(collision, nodePoint(reach.lattice, n), target, radius)) return n
  }
  return -1
}

export function canReach(collision: Collision, reach: Reach, target: XZPoint, radius: number = PLAYER_RADIUS): boolean {
  return reachedNode(collision, reach, target, radius) !== -1
}

/** Łamana od `from` do `to` po węzłach BFS (kroki osiowe ≤ 0,5 m oraz krótkie odcinki na końcach); null = brak drogi. */
export function findPath(collision: Collision, from: XZPoint, to: XZPoint, radius: number = PLAYER_RADIUS): [number, number][] | null {
  const reach = explore(collision, from, radius)
  if (!reach) return null
  const end = reachedNode(collision, reach, to, radius)
  if (end === -1) return null
  const nodes: [number, number][] = []
  for (let n = end; n !== -1; n = reach.parent[n] as number) nodes.push(nodePoint(reach.lattice, n))
  nodes.reverse()
  return [[from[0], from[1]], ...nodes, [to[0], to[1]]]
}
