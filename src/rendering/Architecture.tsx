import { useMemo } from 'react'
import type { MuseumLayout } from '../core/schema'
import { FLOOR_TILE_METERS, WALL_TILE_METERS } from '../museum/materials'
import { buildArchitectureBoxes } from './architecture-boxes'
import { MergedBoxes } from './MergedBoxes'

const SKIP_DOWN = ['down'] as const
const SKIP_UP = ['up'] as const

/** Podłogi, sufity, ściany, ramy portali i świetliki — około 8 wywołań rysowania niezależnie od rozmiaru muzeum. */
export function Architecture({ layout }: { readonly layout: MuseumLayout }) {
  const boxes = useMemo(() => buildArchitectureBoxes(layout), [layout.rooms, layout.modules, layout.walls, layout.doors])
  return (
    <>
      <MergedBoxes boxes={boxes.floors} material="floor" uvMeters={FLOOR_TILE_METERS} skip={SKIP_DOWN} />
      <MergedBoxes boxes={boxes.ceilings} material="ceiling" uvMeters={WALL_TILE_METERS} skip={SKIP_UP} />
      <MergedBoxes boxes={boxes.wallsPlaster} material="wall" uvMeters={WALL_TILE_METERS} castShadow />
      <MergedBoxes boxes={boxes.wallsConcrete} material="concrete" uvMeters={FLOOR_TILE_METERS} castShadow />
      <MergedBoxes boxes={boxes.skirting} material="plinthDark" />
      <MergedBoxes boxes={boxes.steel} material="steel" castShadow />
      <MergedBoxes boxes={boxes.skylights} material="skylight" receiveShadow={false} />
    </>
  )
}
