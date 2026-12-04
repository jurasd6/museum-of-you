import { useLayoutEffect, useRef } from 'react'
import { Color, Matrix4, Quaternion, Vector3, type BufferGeometry, type InstancedMesh } from 'three'
import { getMaterials } from '../museum/materials'
import type { MaterialId } from '../museum/materials/palette'

interface InstancesProps {
  readonly geometry: BufferGeometry
  readonly material: MaterialId
  /** Trójki (x, y, z) lokalnych położeń instancji. */
  readonly positions: Float32Array
  readonly scale?: number
  /** Obrót instancji wokół Y (rad), wspólny. */
  readonly yaw?: number
  /** Deterministyczne, delikatne zróżnicowanie jasności (±), 0 = brak. */
  readonly tint?: number
  readonly castShadow?: boolean
}

const hash = (n: number) => {
  let h = Math.imul(n + 0x9e3779b9, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  return ((h ^ (h >>> 16)) >>> 0) / 0x100000000
}

/** Jeden `InstancedMesh` (jedno wywołanie rysowania) dla `positions.length / 3` identycznych modeli. */
export function Instances({ geometry, material, positions, scale = 1, yaw = 0, tint = 0, castShadow = false }: InstancesProps) {
  const ref = useRef<InstancedMesh>(null)
  const count = positions.length / 3
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const matrix = new Matrix4()
    const q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw)
    const s = new Vector3(scale, scale, scale)
    const color = new Color()
    for (let i = 0; i < count; i++) {
      matrix.compose(new Vector3(positions[3 * i], positions[3 * i + 1], positions[3 * i + 2]), q, s)
      mesh.setMatrixAt(i, matrix)
      if (tint > 0) mesh.setColorAt(i, color.setScalar(1 - tint * hash(i)))
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [count, positions, scale, yaw, tint])
  if (count === 0) return null
  // F-15: args InstancedMesh tylko przy mount — key musi zmieniać się z geometrią/materiałem
  // (Scale Room: coffee→steps nie może zostawić kubków przy podobnym count).
  return (
    <instancedMesh
      key={`${geometry.uuid}:${material}:${count}`}
      ref={ref}
      args={[geometry, getMaterials()[material], count]}
      castShadow={castShadow}
      receiveShadow
    />
  )
}
