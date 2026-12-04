import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import type { MuseumLayout } from '../core/schema'
import {
  ATR_SCULPT_FILL,
  ATR_SCULPT_SPOT,
  RIG_CANDELA,
  atriumLocalLights,
} from '../museum/lighting'
import { getMaterials } from '../museum/materials'
import { usePlayerRef } from './player-context'
import type { Quality } from './quality'
import { DEFAULT_QUALITY } from './quality'
import { visibleRoomIds } from './room-visibility'
import { PLINTH_DIAMETER, PLINTH_HEIGHT, sculptureLod, sculpturePlan, sculpturePlanFromParams } from './sculpture'

const systemReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Środek modułu atrium (po `roomId` sali rodzaju atrium); brak atrium → null. */
export function atriumCenter(layout: Pick<MuseumLayout, 'rooms' | 'modules'>): { x: number; z: number } | null {
  const room = layout.rooms.find(r => r.kind === 'atrium')
  const module = layout.modules.find(m => m.roomId === room?.id)
  return module ? { x: module.bounds.x + module.bounds.width / 2, z: module.bounds.z + module.bounds.depth / 2 } : null
}

/**
 * Rzeźba Atrium E2-10 / E2-18 (§6): `layout.sculpture`, LOD tris Low≤2k, dual rings ±0.05/−0.03.
 * Low: PointLight fill; Med/High: SpotLight bez shadow. Animacja tylko gdy `!reducedMotion`.
 */
export function AtriumSculpture({
  layout,
  reducedMotion = false,
  quality = DEFAULT_QUALITY,
}: {
  readonly layout: MuseumLayout
  readonly reducedMotion?: boolean
  readonly quality?: Quality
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

  const lod = useMemo(() => sculptureLod(quality), [quality])
  const lightMode = atriumLocalLights(quality)
  const ringA = useRef<Group>(null)
  const ringB = useRef<Group>(null)
  const halo = useRef<Group>(null)
  const still = reducedMotion || systemReducedMotion()
  const player = usePlayerRef()
  const atriumId = useMemo(() => layout.rooms.find(r => r.kind === 'atrium')?.id, [layout.rooms])
  const [show, setShow] = useState(true)

  useFrame((_, delta) => {
    if (atriumId) {
      const visible = visibleRoomIds(layout, player.current.x, player.current.z).has(atriumId)
      if (visible !== show) setShow(visible)
    }
    if (still || !show) return
    const dt = Math.min(delta, 0.1)
    const a = plan.rings[0]
    const b = plan.rings[1]
    if (ringA.current && a) ringA.current.rotation.z += a.spin * dt
    if (ringB.current && b) ringB.current.rotation.z += b.spin * dt
    if (halo.current) halo.current.rotation.y += (plan.rings[0]?.spin ?? 0.05) * dt
  })

  if (!center || !show) return null
  const m = getMaterials()

  return (
    <group position={[center.x, 0, center.z]}>
      <mesh position={[0, PLINTH_HEIGHT / 2, 0]} material={m.concrete} castShadow receiveShadow>
        <cylinderGeometry args={[PLINTH_DIAMETER / 2, PLINTH_DIAMETER / 2 + 0.05, PLINTH_HEIGHT, lod.plinthRadial]} />
      </mesh>
      <mesh position={[0, PLINTH_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.brass}>
        <torusGeometry args={[PLINTH_DIAMETER / 2 - 0.12, 0.03, lod.plinthTorusTubular, lod.plinthTorusRadial]} />
      </mesh>

      {plan.pieces.map((p, i) => (
        <mesh key={i} position={[0, p.y + p.height / 2, 0]} rotation={[0, p.yaw, 0]} material={m[p.material]} castShadow receiveShadow>
          {p.shape === 'box'
            ? <boxGeometry args={[p.width, p.height, p.width * 0.92]} />
            : <cylinderGeometry args={[p.width / 2 * 0.92, p.width / 2, p.height, lod.pieceRadial]} />}
        </mesh>
      ))}

      {plan.rings.map((r, i) => {
        const ref = i === 0 ? ringA : i === 1 ? ringB : null
        return (
          <group key={i} ref={ref} position={[0, r.y, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={m.brass} castShadow>
              <torusGeometry args={[r.radius, 0.035, lod.ringTubular, lod.ringRadial]} />
            </mesh>
          </group>
        )
      })}

      {lod.halo && (
        <group ref={halo} position={[0, plan.halo.y, 0]}>
          <mesh rotation={[Math.PI / 2 + plan.halo.tilt, 0, 0]} material={m.brass} castShadow>
            <torusGeometry args={[plan.halo.radius, 0.032, lod.ringTubular, lod.ringRadial]} />
          </mesh>
        </group>
      )}

      {lod.crown === 'octahedron' ? (
        <mesh position={[0, plan.crown.y, 0]} material={m.brass} castShadow>
          <octahedronGeometry args={[plan.crown.size, 0]} />
        </mesh>
      ) : (
        <mesh position={[0, plan.crown.y, 0]} material={m.brass} castShadow>
          <boxGeometry args={[plan.crown.size * 1.3, plan.crown.size * 1.3, plan.crown.size * 1.3]} />
        </mesh>
      )}
      {lod.doubleCrownFrame && (
        <mesh position={[0, plan.crown.y, 0]} rotation={[0, Math.PI / 4, 0]} material={m.brass} castShadow>
          <boxGeometry args={[plan.crown.size * 1.6, 0.04, plan.crown.size * 1.6]} />
        </mesh>
      )}

      {/* §6.2: atr.sculptFill (Low) albo atr.sculptSpot (Med/High, bez shadow). */}
      {lightMode === 'fill' ? (
        <pointLight
          position={[...ATR_SCULPT_FILL.position]}
          intensity={ATR_SCULPT_FILL.intensity * RIG_CANDELA}
          distance={ATR_SCULPT_FILL.distance}
          decay={2}
          color={ATR_SCULPT_FILL.color}
        />
      ) : (
        <spotLight
          position={[...ATR_SCULPT_SPOT.position]}
          angle={ATR_SCULPT_SPOT.angle}
          penumbra={ATR_SCULPT_SPOT.penumbra}
          intensity={ATR_SCULPT_SPOT.intensity * RIG_CANDELA}
          distance={ATR_SCULPT_SPOT.distance}
          decay={2}
          color={ATR_SCULPT_SPOT.color}
          castShadow={false}
        >
          <object3D attach="target" position={[...ATR_SCULPT_SPOT.target]} />
        </spotLight>
      )}
    </group>
  )
}
