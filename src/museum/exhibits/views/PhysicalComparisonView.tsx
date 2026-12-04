import { useMemo } from 'react'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { PlaqueStand } from './Plaque'
import { box } from './shared'
import type { ExhibitViewProps } from './types'

/** Pas porównania skali fizycznej (installations-mvp §3.16). */
export function PhysicalComparisonView({ exhibit, label }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'physical-comparison' ? exhibit.params : undefined
  const story = params?.scaleStory ?? [exhibit.statistic]
  const [w, , d] = exhibit.size
  const rail = useMemo(() => [box(-w / 2, 0, -d / 2, w / 2, 0.08, d / 2)], [w, d])
  const brassLine = useMemo(() => [box(-w / 2, 0.08, -0.02, w / 2, 0.1, 0.02)], [w])

  const markers = useMemo(() => {
    const n = Math.min(3, story.length)
    const out = []
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 0.6 + i * ((w - 1.2) / Math.max(1, n - 1 || 1))
      const h = 0.35 + (i === 0 ? 0.55 : 0.25)
      out.push({
        boxes: [box(x - 0.2, 0.1, -0.25, x + 0.2, 0.1 + h, 0.25)],
        material: i === 0 ? 'oak' as const : 'steel' as const,
      })
    }
    return out
  }, [story, w])

  return (
    <group>
      <MergedBoxes boxes={rail} material="concrete" castShadow />
      <MergedBoxes boxes={brassLine} material="brass" />
      {markers.map((m, i) => (
        <MergedBoxes key={i} boxes={m.boxes} material={m.material} castShadow />
      ))}
      {label && <PlaqueStand label={label} position={[w / 2 + 0.35, 0, d / 2]} />}
    </group>
  )
}
