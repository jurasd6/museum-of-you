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

/** Oprawa reflektora (audyt §3): korpus 0,12 × 0,08 m + pręt 0,03 m do sufitu, w miejscu światła. */
export function fixtureBoxes(layout: Pick<MuseumLayout, 'lights' | 'exhibits' | 'modules'>, skylights: readonly Box[] = []): Box[] {
  const heightOf = (roomId: string) => layout.modules.find(m => m.roomId === roomId)?.height ?? 4.2
  const out: Box[] = []
  for (const c of lightCandidates(layout as MuseumLayout)) {
    const [x, y, z] = c.position
    const top = heightOf(c.roomId)
    // F-19: pręt nie może przecinać otworu świetlika (widać go na tle nieba) — bez oprawy pod świetlikiem.
    if (skylights.some(s => x > s.minX - 0.3 && x < s.maxX + 0.3 && z > s.minZ - 0.3 && z < s.maxZ + 0.3)) continue
    out.push(
      { minX: x - 0.06, maxX: x + 0.06, minZ: z - 0.06, maxZ: z + 0.06, minY: y - 0.04, maxY: y + 0.04 },
      { minX: x - 0.015, maxX: x + 0.015, minZ: z - 0.015, maxZ: z + 0.015, minY: y + 0.04, maxY: top },
    )
  }
  return out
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
      <MergedBoxes boxes={[...boxes.steel, ...boxes.steelDetail, ...fixtures]} material="steel" castShadow />
      <MergedBoxes boxes={boxes.skylights} material="skylight" receiveShadow={false} />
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
