import { BufferAttribute, BufferGeometry } from 'three'

/** Prostopadłościan osiowy w świecie (m). */
export interface Box {
  readonly minX: number
  readonly minY: number
  readonly minZ: number
  readonly maxX: number
  readonly maxY: number
  readonly maxZ: number
}

export const boxFromRect = (rect: { x: number; z: number; width: number; depth: number }, y0: number, y1: number): Box => ({
  minX: rect.x, minY: y0, minZ: rect.z, maxX: rect.x + rect.width, maxY: y1, maxZ: rect.z + rect.depth,
})

export interface MergeOptions {
  /** Metry świata na jedną płytkę tekstury (UV liczone ze współrzędnych świata). */
  readonly uvMeters?: number
  /** Pominięte ściany: 'down' | 'up' (np. dolna ściana podłogi, górna sufitu — nigdy niewidoczne). */
  readonly skip?: readonly ('down' | 'up')[]
}

/**
 * Łączy prostopadłościany w jedną siatkę (24 wierzchołki na bryłę, normalne płaskie, UV w metrach świata).
 * Jedna siatka = jedno wywołanie rysowania, niezależnie od liczby ścian.
 */
export function mergeBoxes(boxes: readonly Box[], options: MergeOptions = {}): BufferGeometry {
  const scale = 1 / (options.uvMeters ?? 2)
  const skip = new Set(options.skip ?? [])
  const faces: { n: [number, number, number]; corners: [number, number, number][]; u: 0 | 1 | 2; v: 0 | 1 | 2 }[] = []
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (const b of boxes) {
    const { minX: x0, minY: y0, minZ: z0, maxX: x1, maxY: y1, maxZ: z1 } = b
    faces.length = 0
    // Kolejność wierzchołków: przeciwnie do ruchu wskazówek patrząc z zewnątrz.
    faces.push(
      { n: [1, 0, 0], corners: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], u: 2, v: 1 },
      { n: [-1, 0, 0], corners: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], u: 2, v: 1 },
      { n: [0, 0, 1], corners: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], u: 0, v: 1 },
      { n: [0, 0, -1], corners: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], u: 0, v: 1 },
    )
    if (!skip.has('up')) faces.push({ n: [0, 1, 0], corners: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], u: 0, v: 2 })
    if (!skip.has('down')) faces.push({ n: [0, -1, 0], corners: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], u: 0, v: 2 })
    for (const face of faces) {
      const base = positions.length / 3
      for (const c of face.corners) {
        positions.push(c[0], c[1], c[2])
        normals.push(face.n[0], face.n[1], face.n[2])
        uvs.push(c[face.u] * scale, c[face.v] * scale)
      }
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
  geometry.setIndex(indices)
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  return geometry
}
