import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import type { MuseumLayout } from '../core/schema'
import { getMaterials } from '../museum/materials'
import { PLINTH_DIAMETER, PLINTH_HEIGHT, RING_SPIN, sculpturePlan } from './sculpture'

const systemReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Środek modułu atrium (po `roomId` sali rodzaju atrium); brak atrium → null. */
export function atriumCenter(layout: Pick<MuseumLayout, 'rooms' | 'modules'>): { x: number; z: number } | null {
  const room = layout.rooms.find(r => r.kind === 'atrium')
  const module = layout.modules.find(m => m.roomId === room?.id)
  return module ? { x: module.bounds.x + module.bounds.width / 2, z: module.bounds.z + module.bounds.depth / 2 } : null
}

/**
 * Rzeźba centralna Atrium: okrągły betonowy postument z mosiężnym pierścieniem i skręcona kolumna z dębu, betonu
 * i mosiądzu. Wysokość z liczby lat życia (eksponat `life.days`), skręt z `layout.seed`; halo obraca się 0,05 rad/s.
 */
export function AtriumSculpture({
  layout,
  reducedMotion = false,
}: {
  readonly layout: MuseumLayout
  readonly reducedMotion?: boolean
}) {
  const center = atriumCenter(layout)
  const days = layout.exhibits.find(e => e.statistic.id === 'life.days')?.statistic.value
  const plan = useMemo(() => sculpturePlan(layout.seed, days === undefined ? undefined : days / 365.25), [layout.seed, days])
  const halo = useRef<Group>(null)
  const still = reducedMotion || systemReducedMotion()
  useFrame((_, delta) => { if (halo.current && !still) halo.current.rotation.y += RING_SPIN * Math.min(delta, 0.1) })
  if (!center) return null
  const m = getMaterials()
  return (
    <group position={[center.x, 0, center.z]}>
      <mesh position={[0, PLINTH_HEIGHT / 2, 0]} material={m.concrete} castShadow receiveShadow>
        <cylinderGeometry args={[PLINTH_DIAMETER / 2, PLINTH_DIAMETER / 2, PLINTH_HEIGHT, 48]} />
      </mesh>
      <mesh position={[0, PLINTH_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.brass}>
        <torusGeometry args={[PLINTH_DIAMETER / 2 - 0.12, 0.03, 8, 64]} />
      </mesh>
      {plan.pieces.map((p, i) => (
        <mesh key={i} position={[0, p.y + p.height / 2, 0]} rotation={[0, p.yaw, 0]} material={m[p.material]} castShadow receiveShadow>
          {p.shape === 'box' ? <boxGeometry args={[p.width, p.height, p.width]} /> : <cylinderGeometry args={[p.width / 2, p.width / 2, p.height, 32]} />}
        </mesh>
      ))}
      {plan.rings.map((r, i) => (
        <mesh key={i} position={[0, r.y, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.brass} castShadow>
          <torusGeometry args={[r.radius, 0.025, 8, 40]} />
        </mesh>
      ))}
      <group ref={halo} position={[0, plan.halo.y, 0]}>
        <mesh rotation={[Math.PI / 2 + plan.halo.tilt, 0, 0]} material={m.brass} castShadow>
          <torusGeometry args={[plan.halo.radius, 0.035, 8, 64]} />
        </mesh>
      </group>
    </group>
  )
}
