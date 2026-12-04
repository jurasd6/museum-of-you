import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { LatheGeometry, Vector2, type Group } from 'three'
import { getMaterials } from '../../materials'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { PlaqueStand } from './Plaque'
import { activityHex, box, prefersReducedMotion } from './shared'
import type { ExhibitViewProps } from './types'

function glassProfile(): LatheGeometry {
  const pts = [
    [0.02, 0.2], [0.55, 0.25], [0.62, 0.9], [0.35, 1.35], [0.08, 1.55],
    [0.08, 1.65], [0.35, 1.85], [0.62, 2.3], [0.55, 2.95], [0.02, 3.0],
  ].map(([x, y]) => new Vector2(x, y))
  return new LatheGeometry(pts, 24)
}

/** Klepsydra z warstwami doby (installations-mvp §3.8). */
export function HourglassView({ exhibit, label }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'hourglass' ? exhibit.params : undefined
  const activities = params?.activities ?? []
  const rest = params?.rest
  const balanced = params?.balanced ?? false
  const materials = getMaterials()
  const glassGeo = useMemo(() => glassProfile(), [])
  const streamRef = useRef<Group>(null)
  const reduced = prefersReducedMotion()

  useFrame((_, dt) => {
    if (reduced || !streamRef.current) return
    streamRef.current.rotation.y += dt * 0.35
  })

  const layers = useMemo(() => {
    const out: { h: number; color: string; y: number }[] = []
    let y = 0.35
    const chamber = 1.1
    const list = [...activities]
    if (balanced && rest) {
      list.push({ activity: 'rest', hoursPerDay: rest.hoursPerDay, share: rest.share, kind: 'estimate' })
    }
    const totalShare = list.reduce((s, a) => s + a.share, 0) || 1
    for (const a of list) {
      const h = Math.max(0.04, chamber * (a.share / totalShare))
      out.push({ h, color: a.activity === 'rest' ? '#D6D1C7' : activityHex(a.activity), y: y + h / 2 })
      y += h + (balanced ? 0 : 0.04)
    }
    return out
  }, [activities, balanced, rest])

  const crowns = useMemo(() => [
    box(-0.85, 0, -0.85, 0.85, 0.12, 0.85),
    box(-0.85, 3.08, -0.85, 0.85, 3.2, 0.85),
  ], [])

  return (
    <group>
      <MergedBoxes boxes={crowns} material="oak" castShadow />
      {[-0.7, 0, 0.7].map(x => (
        <mesh key={x} position={[x, 1.6, 0]} material={materials.steel} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 3.0, 10]} />
        </mesh>
      ))}
      <mesh geometry={glassGeo} material={materials.glass} />
      {layers.map((layer, i) => (
        <mesh key={i} position={[0, layer.y, 0]}>
          <cylinderGeometry args={[0.42 - i * 0.02, 0.48 - i * 0.02, layer.h, 16]} />
          <meshStandardMaterial color={layer.color} roughness={0.55} metalness={0.05} transparent opacity={0.92} />
        </mesh>
      ))}
      <group ref={streamRef}>
        <mesh position={[0, 1.55, 0]} material={materials.brass}>
          <cylinderGeometry args={[0.015, 0.015, 0.9, 8]} />
        </mesh>
      </group>
      {label && <PlaqueStand label={label} position={[1.1, 0, 0.9]} />}
    </group>
  )
}
