import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import type { MuseumLayout } from '../core/schema'
import { getMaterials } from '../museum/materials'
import { PLINTH_DIAMETER, PLINTH_HEIGHT, sculpturePlan, sculpturePlanFromParams } from './sculpture'

const systemReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Środek modułu atrium (po `roomId` sali rodzaju atrium); brak atrium → null. */
export function atriumCenter(layout: Pick<MuseumLayout, 'rooms' | 'modules'>): { x: number; z: number } | null {
  const room = layout.rooms.find(r => r.kind === 'atrium')
  const module = layout.modules.find(m => m.roomId === room?.id)
  return module ? { x: module.bounds.x + module.bounds.width / 2, z: module.bounds.z + module.bounds.depth / 2 } : null
}

/**
 * Rzeźba Atrium E2-10: parametry z `layout.sculpture` (wysokość, warstwy, timeShares, twist),
 * dwa pierścienie mosiężne (±0.05 / −0.03 rad/s), zwieńczenie, spot boczny na refleksy.
 * Przy `reducedMotion` pierścienie stoją w miejscu.
 */
export function AtriumSculpture({
  layout,
  reducedMotion = false,
}: {
  readonly layout: MuseumLayout
  readonly reducedMotion?: boolean
}) {
  const center = useMemo(() => {
    if (layout.sculpture) {
      return { x: layout.sculpture.position[0], z: layout.sculpture.position[2] }
    }
    return atriumCenter(layout)
  }, [layout])

  const plan = useMemo(() => {
    if (layout.sculpture) {
      return sculpturePlanFromParams(layout.sculpture, layout.seed)
    }
    const days = layout.exhibits.find(e => e.statistic.id === 'life.days')?.statistic.value
    return sculpturePlan(layout.seed, days === undefined ? undefined : days / 365.25)
  }, [layout])

  const ringA = useRef<Group>(null)
  const ringB = useRef<Group>(null)
  const halo = useRef<Group>(null)
  const still = reducedMotion || systemReducedMotion()

  useFrame((_, delta) => {
    if (still) return
    const dt = Math.min(delta, 0.1)
    const a = plan.rings[0]
    const b = plan.rings[1]
    if (ringA.current && a) ringA.current.rotation.z += a.spin * dt
    if (ringB.current && b) ringB.current.rotation.z += b.spin * dt
    if (halo.current) halo.current.rotation.y += (plan.rings[0]?.spin ?? 0.05) * dt
  })

  if (!center) return null
  const m = getMaterials()

  return (
    <group position={[center.x, 0, center.z]}>
      {/* Postument stożkowy lekko szerszy u dołu — mniej „zabawkowy”. */}
      <mesh position={[0, PLINTH_HEIGHT / 2, 0]} material={m.concrete} castShadow receiveShadow>
        <cylinderGeometry args={[PLINTH_DIAMETER / 2, PLINTH_DIAMETER / 2 + 0.05, PLINTH_HEIGHT, 48]} />
      </mesh>
      <mesh position={[0, PLINTH_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.brass}>
        <torusGeometry args={[PLINTH_DIAMETER / 2 - 0.12, 0.03, 8, 64]} />
      </mesh>

      {plan.pieces.map((p, i) => (
        <mesh key={i} position={[0, p.y + p.height / 2, 0]} rotation={[0, p.yaw, 0]} material={m[p.material]} castShadow receiveShadow>
          {p.shape === 'box'
            ? <boxGeometry args={[p.width, p.height, p.width * 0.92]} />
            : <cylinderGeometry args={[p.width / 2 * 0.92, p.width / 2, p.height, 24]} />}
        </mesh>
      ))}

      {plan.rings.map((r, i) => {
        const ref = i === 0 ? ringA : i === 1 ? ringB : null
        return (
          <group key={i} ref={ref} position={[0, r.y, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={m.brass} castShadow>
              <torusGeometry args={[r.radius, 0.035, 10, 48]} />
            </mesh>
          </group>
        )
      })}

      <group ref={halo} position={[0, plan.halo.y, 0]}>
        <mesh rotation={[Math.PI / 2 + plan.halo.tilt, 0, 0]} material={m.brass} castShadow>
          <torusGeometry args={[plan.halo.radius, 0.032, 8, 56]} />
        </mesh>
      </group>

      {/* Zwieńczenie — przeplecione ramki mosiężne. */}
      <mesh position={[0, plan.crown.y, 0]} material={m.brass} castShadow>
        <octahedronGeometry args={[plan.crown.size, 0]} />
      </mesh>
      <mesh position={[0, plan.crown.y, 0]} rotation={[0, Math.PI / 4, 0]} material={m.brass} castShadow>
        <boxGeometry args={[plan.crown.size * 1.6, 0.04, plan.crown.size * 1.6]} />
      </mesh>

      {/* Spot boczny 3300K — refleksy na mosiądzu (installations-mvp §3.4). */}
      <pointLight position={[2.4, plan.height * 0.7, 1.8]} intensity={11} distance={9} decay={2} color="#FFE6C7" />
    </group>
  )
}
