import { useMemo } from 'react'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { ColoredInstances, tileGeometry } from './ColoredInstances'
import { wallOfDaysLayout } from './days-layout'
import { PlaqueStand } from './Plaque'
import { box } from './shared'
import type { ExhibitViewProps } from './types'

/** Ściana dni — mozaika kafelków (1 wiersz = 1 rok), Low: PlaneGeometry. */
export function WallOfDaysView({ exhibit, label }: ExhibitViewProps) {
  const layout = useMemo(() => wallOfDaysLayout(exhibit, true), [exhibit])
  const [w, , d] = exhibit.size
  const frame = useMemo(
    () => [box(-w / 2, 0, -d, w / 2, layout.frameH, -d + 0.08)],
    [w, d, layout.frameH],
  )
  const geo = useMemo(() => tileGeometry(layout.cellSize, layout.usePlanes), [layout.cellSize, layout.usePlanes])

  return (
    <group>
      <MergedBoxes boxes={frame} material="concrete" castShadow />
      <group position={[0, 0, -d + 0.1]}>
        <ColoredInstances geometry={geo} material="wall" positions={layout.positions} colors={layout.colors} />
      </group>
      {label && <PlaqueStand label={label} position={[w / 2 + 0.35, 0, 0.2]} />}
    </group>
  )
}
