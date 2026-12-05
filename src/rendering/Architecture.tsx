import { useMemo } from 'react'
import { DoubleSide } from 'three'
import type { MuseumLayout } from '../core/schema'
import { lightCandidates } from '../museum/lighting'
import { FLOOR_TILE_METERS, WALL_TILE_METERS } from '../museum/materials'
import { buildArchitectureBoxes, skylightRect } from './architecture-boxes'
import type { Box } from './boxes'
import { MergedBoxes } from './MergedBoxes'
import type { Quality } from './quality'

const SKIP_DOWN = ['down'] as const
const SKIP_UP = ['up'] as const

/** Wymiary oprawy sufitowej (m): rozeta, krótki wysięgnik, korpus reflektora, klosz. */
export const FIXTURE = { canopy: 0.02, stem: 0.22, body: 0.2, half: 0.075, lens: 0.012 } as const

/**
 * Oprawa reflektora przy suficie nad punktem światła (E3-21, W-3): rozeta + wysięgnik 0,22 m + korpus 0,15 × 0,2 m
 * + świecący klosz. Wcześniej korpus 0,12 × 0,08 m wisiał na wysokości światła, a cienki pręt biegł przez pół sali.
 * Światło (pozycja/stożek) bez zmian — oprawa jest tylko widoczną bryłą.
 */
export function fixtureBoxes(
  layout: Parameters<typeof lightCandidates>[0],
  skylights: readonly Box[] = [],
): { readonly body: Box[]; readonly lens: Box[] } {
  const heightOf = (roomId: string) => layout.modules.find(m => m.roomId === roomId)?.height ?? 4.2
  const body: Box[] = []
  const lens: Box[] = []
  const { canopy, stem, half } = FIXTURE
  for (const c of lightCandidates(layout)) {
    const [x, , z] = c.position
    const top = heightOf(c.roomId)
    // F-19: bez oprawy pod świetlikiem (wysięgnik na tle nieba).
    if (skylights.some(s => x > s.minX - 0.3 && x < s.maxX + 0.3 && z > s.minZ - 0.3 && z < s.maxZ + 0.3)) continue
    const stemBottom = top - canopy - stem
    const bodyBottom = stemBottom - FIXTURE.body
    body.push(
      { minX: x - 0.07, maxX: x + 0.07, minZ: z - 0.07, maxZ: z + 0.07, minY: top - canopy, maxY: top },
      { minX: x - 0.012, maxX: x + 0.012, minZ: z - 0.012, maxZ: z + 0.012, minY: stemBottom, maxY: top - canopy },
      { minX: x - half, maxX: x + half, minZ: z - half, maxZ: z + half, minY: bodyBottom, maxY: stemBottom },
    )
    lens.push({ minX: x - half + 0.015, maxX: x + half - 0.015, minZ: z - half + 0.015, maxZ: z + half - 0.015, minY: bodyBottom - FIXTURE.lens, maxY: bodyBottom })
  }
  return { body, lens }
}
interface ArchitectureProps {
  readonly layout: MuseumLayout
  /** Wiązka świetlika tylko Med/High i bez reduced-motion (audyt §3). */
  readonly quality?: Quality
  readonly reducedMotion?: boolean
}

/** Podłogi, sufity, ściany, ramy portali, listwy, ławki, oprawy i świetliki — kilka wywołań rysowania niezależnie od rozmiaru. */
export function Architecture({ layout, quality = 'high', reducedMotion = false }: ArchitectureProps) {
  const boxes = useMemo(() => buildArchitectureBoxes(layout), [layout.rooms, layout.modules, layout.walls, layout.doors])
  const fixtures = useMemo(() => fixtureBoxes(layout, boxes.skylights), [layout.lights, layout.exhibits, layout.modules, boxes.skylights])
  const beams = useMemo(() => {
    if (quality === 'low' || reducedMotion) return []
    const out: { key: string; x: number; z: number; y: number; w: number; d: number }[] = []
    for (const c of boxes.skylightCenters) {
      const mod = layout.modules.find(m => m.bounds.x <= c.x && c.x <= m.bounds.x + m.bounds.width && m.bounds.z <= c.z && c.z <= m.bounds.z + m.bounds.depth && m.height === c.y)
      if (!mod) continue
      const hole = skylightRect(mod.bounds)
      out.push({ key: `${c.x}:${c.z}`, x: c.x, z: c.z, y: c.y, w: hole.width, d: hole.depth })
    }
    return out
  }, [boxes.skylightCenters, layout.modules, quality, reducedMotion])
  return (
    <>
      <MergedBoxes boxes={boxes.floors} material="floor" uvMeters={FLOOR_TILE_METERS} skip={SKIP_DOWN} />
      <MergedBoxes boxes={boxes.ceilings} material="ceiling" uvMeters={WALL_TILE_METERS} skip={SKIP_UP} />
      <MergedBoxes boxes={boxes.trim} material="ceiling" uvMeters={WALL_TILE_METERS} />
      <MergedBoxes boxes={boxes.wallsPlaster} material="wall" uvMeters={WALL_TILE_METERS} castShadow />
      <MergedBoxes boxes={boxes.wallsConcrete} material="concrete" uvMeters={FLOOR_TILE_METERS} castShadow />
      <MergedBoxes boxes={boxes.skirting} material="concrete" uvMeters={FLOOR_TILE_METERS} />
      <MergedBoxes boxes={boxes.oak} material="oak" castShadow />
      <MergedBoxes boxes={[...boxes.steel, ...boxes.steelDetail, ...fixtures.body]} material="steel" castShadow />
      <MergedBoxes boxes={[...boxes.skylights, ...fixtures.lens]} material="skylight" receiveShadow={false} />
      {beams.map(b => (
        <group key={b.key} position={[b.x, b.y - 1.75, b.z]}>
          {[0, 1].map(i => (
            <mesh key={i} rotation={[0, (i * Math.PI) / 2, 0]} renderOrder={2}>
              <planeGeometry args={[i === 0 ? b.w * 0.9 : b.d * 0.9, 3.5]} />
              <meshBasicMaterial color="#FFFDF7" transparent opacity={0.05} depthWrite={false} side={DoubleSide} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  )
}
