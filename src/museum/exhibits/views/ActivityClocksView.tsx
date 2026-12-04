import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { getMaterials } from '../../materials'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { PlaqueStand } from './Plaque'
import { activityHex, box, prefersReducedMotion } from './shared'
import type { ExhibitViewProps } from './types'

/** Zegary aktywności 24 h na ścianie (installations-mvp §3.9). */
export function ActivityClocksView({ exhibit, label }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'activity-clocks' ? exhibit.params : undefined
  const clocks = (params?.clocks ?? []).slice(0, 5)
  const [w, h, d] = exhibit.size
  const board = useMemo(() => [box(-w / 2, 0, -d, w / 2, h, -d + 0.06)], [w, h, d])
  const materials = getMaterials()
  const hands = useRef<Group>(null)
  const reduced = prefersReducedMotion()

  useFrame((_, dt) => {
    if (reduced || !hands.current) return
    hands.current.rotation.z -= dt * 0.08
  })

  const spacing = clocks.length > 1 ? (w - 0.6) / (clocks.length - 1) : 0
  const startX = clocks.length > 1 ? -w / 2 + 0.3 : 0

  return (
    <group>
      <MergedBoxes boxes={board} material="concrete" castShadow />
      <group ref={hands}>
        {clocks.map((c, i) => {
          const x = startX + i * spacing
          const y = h * 0.55
          const frac = Math.min(1, Math.max(0, c.hoursPerDay / 24))
          const theta = frac * Math.PI * 2
          return (
            <group key={c.activity} position={[x, y, -d + 0.08]}>
              <mesh material={materials.steel}>
                <torusGeometry args={[0.26, 0.02, 8, 32]} />
              </mesh>
              <mesh>
                <circleGeometry args={[0.25, 32]} />
                <meshStandardMaterial color="#F7F6F2" roughness={0.85} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <ringGeometry args={[0.08, 0.24, 32, 1, -Math.PI / 2, theta]} />
                <meshStandardMaterial color={activityHex(c.activity)} roughness={0.35} metalness={0.4} />
              </mesh>
              <mesh position={[0, 0.05, 0.01]} material={materials.steel} rotation={[0, 0, -theta]}>
                <boxGeometry args={[0.015, 0.21, 0.01]} />
              </mesh>
            </group>
          )
        })}
      </group>
      {label && <PlaqueStand label={label} position={[w / 2 + 0.3, 0, 0.15]} />}
    </group>
  )
}
