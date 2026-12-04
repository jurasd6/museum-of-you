import { useMemo } from 'react'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { PlaqueStand } from './Plaque'
import { box } from './shared'
import type { ExhibitViewProps } from './types'

/** E3-15: bez czarnych steel/screen — kolumny czytelne na jasnym cokole; jedna ciemna dla kontrastu. */
const MATERIALS = ['oak', 'concrete', 'brass', 'plinthDark', 'wall', 'floor', 'oak', 'brass'] as const

/** Przestrzenny wykres kolumn na cokole (installations-mvp §3.13). */
export function SpatialChartView({ exhibit, label }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'spatial-chart' ? exhibit.params : undefined
  const columns = (params?.columns ?? [exhibit.statistic]).slice(0, 8)
  const [w, , d] = exhibit.size
  const base = useMemo(() => [box(-w / 2, 0, -d / 2, w / 2, 0.4, d / 2)], [w, d])
  const max = Math.max(...columns.map(c => c.value), 1)

  const pillars = useMemo(() => {
    const n = columns.length
    const pitch = (w - 0.8) / Math.max(1, n)
    return columns.map((c, i) => {
      const colH = 0.2 + 1.55 * (c.value / max)
      const x0 = -w / 2 + 0.4 + pitch * i + (pitch - 0.38) / 2
      return { boxes: [box(x0, 0.4, -0.19, x0 + 0.38, 0.4 + colH, 0.19)], material: MATERIALS[i % MATERIALS.length]! }
    })
  }, [columns, max, w])

  return (
    <group>
      <MergedBoxes boxes={base} material="plinthLight" castShadow />
      {pillars.map((p, i) => (
        <MergedBoxes key={i} boxes={p.boxes} material={p.material} castShadow />
      ))}
      {label && <PlaqueStand label={label} position={[w / 2 + 0.4, 0, d / 2]} />}
    </group>
  )
}
