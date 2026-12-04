import { useLayoutEffect, useMemo, useRef } from 'react'
import { BoxGeometry, Color, Matrix4, PlaneGeometry, Quaternion, Vector3, type BufferGeometry, type InstancedMesh, type Material } from 'three'
import { getMaterials } from '../../materials'
import type { MaterialId } from '../../materials/palette'

interface ColoredInstancesProps {
  readonly geometry: BufferGeometry
  readonly material?: MaterialId
  readonly positions: Float32Array
  readonly colors: Float32Array
  readonly scale?: number | readonly [number, number, number]
  readonly castShadow?: boolean
}

/** InstancedMesh z `instanceColor` (kafelki / bloki tygodnia). */
export function ColoredInstances({ geometry, material = 'wall', positions, colors, scale = 1, castShadow = false }: ColoredInstancesProps) {
  const ref = useRef<InstancedMesh>(null)
  const count = positions.length / 3
  const mat = useMemo(() => {
    // E3-15: kolor z instanceColor (setColorAt). Bez atrybutu 'color' w geometrii vertexColors=true
    // dawało czerń (domyślny atrybut WebGL = 0,0,0) — czarne bloki Tygodnia 168 h i Ściany dni.
    const base = getMaterials()[material].clone()
    base.vertexColors = geometry.hasAttribute('color')
    return base
  }, [material, geometry])
  useLayoutEffect(() => () => mat.dispose(), [mat])
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const matrix = new Matrix4()
    const q = new Quaternion()
    const s = typeof scale === 'number'
      ? new Vector3(scale, scale, scale)
      : new Vector3(scale[0], scale[1], scale[2])
    const color = new Color()
    for (let i = 0; i < count; i++) {
      matrix.compose(new Vector3(positions[3 * i], positions[3 * i + 1], positions[3 * i + 2]), q, s)
      mesh.setMatrixAt(i, matrix)
      color.setRGB(colors[3 * i]!, colors[3 * i + 1]!, colors[3 * i + 2]!)
      mesh.setColorAt(i, color)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [count, positions, colors, scale])
  if (count === 0) return null
  return <instancedMesh key={count} ref={ref} args={[geometry, mat as Material, count]} castShadow={castShadow} />
}

const planeCache = new Map<string, BufferGeometry>()
const boxCache = new Map<string, BufferGeometry>()

export function tileGeometry(size: number, usePlane: boolean): BufferGeometry {
  const key = `${usePlane ? 'p' : 'b'}:${size.toFixed(4)}`
  const cache = usePlane ? planeCache : boxCache
  let g = cache.get(key)
  if (!g) {
    g = usePlane ? new PlaneGeometry(size, size) : new BoxGeometry(size, size, size * 1.2)
    cache.set(key, g)
  }
  return g
}

export function hourBlockGeometry(): BufferGeometry {
  return boxCache.get('hour') ?? (() => {
    const g = new BoxGeometry(0.1, 0.14, 0.24)
    boxCache.set('hour', g)
    return g
  })()
}
