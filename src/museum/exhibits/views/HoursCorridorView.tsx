import { useMemo } from 'react'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { PlaqueStand } from './Plaque'
import { box } from './shared'
import type { ExhibitViewProps } from './types'

/** Korytarz godzin — bramki U z otwartym środkiem (installations-mvp §3.11). */
export function HoursCorridorView({ exhibit, label }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'hours-corridor' ? exhibit.params : undefined
  const sections = Math.min(16, Math.max(8, params?.sections ?? 8))
  const [w, h, d] = exhibit.size

  const gates = useMemo(() => {
    const boxes = []
    for (let i = 0; i < sections; i++) {
      const z = -d / 2 + (d / (sections + 1)) * (i + 1)
      boxes.push(box(-w / 2, 0, z - 0.06, -w / 2 + 0.1, h - 0.05, z + 0.06))
      boxes.push(box(w / 2 - 0.1, 0, z - 0.06, w / 2, h - 0.05, z + 0.06))
      boxes.push(box(-w / 2, h - 0.1, z - 0.06, w / 2, h, z + 0.06))
      const fill = 0.15 + 0.7 * ((i + 1) / sections)
      boxes.push(box(-w / 2 + 0.1, 0, z - 0.04, -w / 2 + 0.1 + 0.04, (h - 0.15) * fill, z + 0.04))
    }
    return boxes
  }, [sections, w, h, d])

  const oakTrim = useMemo(() => {
    const boxes = []
    for (let i = 0; i < sections; i++) {
      const z = -d / 2 + (d / (sections + 1)) * (i + 1)
      boxes.push(box(-w / 2 + 0.12, 0.05, z - 0.03, -w / 2 + 0.18, h - 0.2, z + 0.03))
      boxes.push(box(w / 2 - 0.18, 0.05, z - 0.03, w / 2 - 0.12, h - 0.2, z + 0.03))
    }
    return boxes
  }, [sections, w, h, d])

  return (
    <group>
      <MergedBoxes boxes={gates} material="steel" castShadow />
      <MergedBoxes boxes={oakTrim} material="oak" />
      {label && <PlaqueStand label={label} position={[w / 2 + 0.35, 0, d / 2]} />}
    </group>
  )
}
