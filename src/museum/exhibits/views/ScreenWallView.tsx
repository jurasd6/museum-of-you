import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, Color, Matrix4, Quaternion, Vector3, type InstancedMesh } from 'three'
import { getMaterials } from '../../materials'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { PlaqueStand } from './Plaque'
import { box, prefersReducedMotion } from './shared'
import type { ExhibitViewProps } from './types'

const panelGeo = new BoxGeometry(0.46, 0.3, 0.08)

/** Ściana ekranów — matryca paneli (installations-mvp §3.10). */
export function ScreenWallView({ exhibit, label }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'screen-wall' ? exhibit.params : undefined
  const panels = Math.min(240, Math.max(1, params?.panels ?? 16))
  const [w, h, d] = exhibit.size
  const frame = useMemo(() => [box(-w / 2, 0, -d, w / 2, h, -d + 0.12)], [w, h, d])
  const ref = useRef<InstancedMesh>(null)
  const reduced = prefersReducedMotion()
  const materials = getMaterials()
  const mat = useMemo(() => {
    const m = materials.screen.clone()
    return m
  }, [materials])

  const layout = useMemo(() => {
    const cols = Math.max(1, Math.ceil(Math.sqrt(panels * (w / h))))
    const rows = Math.max(1, Math.ceil(panels / cols))
    const positions = new Float32Array(panels * 3)
    for (let i = 0; i < panels; i++) {
      const col = i % cols
      const row = Math.floor(i / cols)
      positions[3 * i] = -w / 2 + 0.35 + col * ((w - 0.7) / Math.max(1, cols - 1 || 1))
      positions[3 * i + 1] = 0.35 + row * ((h - 0.7) / Math.max(1, rows - 1 || 1))
      positions[3 * i + 2] = -d + 0.2
    }
    return { positions, cols, rows }
  }, [panels, w, h, d])

  useFrame(({ clock }) => {
    const mesh = ref.current
    if (!mesh) return
    if (mesh.userData.ready !== panels) {
      const matrix = new Matrix4()
      const q = new Quaternion()
      const s = new Vector3(1, 1, 1)
      const color = new Color()
      for (let i = 0; i < panels; i++) {
        matrix.compose(
          new Vector3(layout.positions[3 * i], layout.positions[3 * i + 1], layout.positions[3 * i + 2]),
          q,
          s,
        )
        mesh.setMatrixAt(i, matrix)
        const pulse = 0.18 + 0.2 * ((i * 17) % 10) / 10
        color.setRGB(0.29 * pulse, 0.45 * pulse, 0.6 * pulse)
        mesh.setColorAt(i, color)
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      mesh.userData.ready = panels
    }
    if (reduced) return
    const t = clock.elapsedTime
    const color = new Color()
    for (let i = 0; i < panels; i++) {
      const wave = 0.18 + 0.2 * (0.5 + 0.5 * Math.sin(t * 0.2 * Math.PI * 2 + i * 0.35))
      color.setRGB(0.29 * wave * 2, 0.45 * wave * 2, 0.6 * wave * 2)
      mesh.setColorAt(i, color)
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })

  return (
    <group>
      <MergedBoxes boxes={frame} material="steel" castShadow />
      <instancedMesh ref={ref} args={[panelGeo, mat, panels]} />
      {label && <PlaqueStand label={label} position={[w / 2 + 0.35, 0, 0.2]} />}
    </group>
  )
}
