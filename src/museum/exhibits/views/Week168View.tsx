import { useMemo } from 'react'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { ColoredInstances, hourBlockGeometry } from './ColoredInstances'
import { PlaqueStand } from './Plaque'
import { box } from './shared'
import type { ExhibitViewProps } from './types'
import { WEEK_TABLE_TOP, week168Layout } from './week-layout'

/** Tydzień 168 h — stół z siatką godzin (installations-mvp §3.7). */
export function Week168View({ exhibit, label }: ExhibitViewProps) {
  const layout = useMemo(() => week168Layout(exhibit), [exhibit])
  const [w, , d] = exhibit.size
  const base = useMemo(() => [box(-w / 2, 0, -d / 2, w / 2, WEEK_TABLE_TOP, d / 2)], [w, d])
  const rail = useMemo(
    () => (layout.exceedsWeek ? [box(-w / 2, 1.55, -d / 2, w / 2, 1.58, d / 2)] : []),
    [layout.exceedsWeek, w, d],
  )
  const geo = useMemo(() => hourBlockGeometry(), [])

  return (
    <group>
      <MergedBoxes boxes={base} material="oak" castShadow />
      <MergedBoxes boxes={rail} material="steel" />
      <ColoredInstances geometry={geo} material="concrete" positions={layout.positions} colors={layout.colors} />
      {label && <PlaqueStand label={label} position={[w / 2 + 0.4, 0, d / 2]} />}
    </group>
  )
}
