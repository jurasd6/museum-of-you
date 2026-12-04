import { useMemo } from 'react'
import { getMaterials } from '../../materials'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { geometryForHabit } from './habit-geometry'
import { getObjectModel } from './objects'
import { PlaqueStand } from './Plaque'
import { box } from './shared'
import type { ExhibitViewProps } from './types'

/**
 * Pas porównania skali fizycznej (installations-mvp §3.16 / audyt E3-03 §5):
 * lewa = 1 obiekt użytkownika, prawa = referencja (ta sama sylwetka, inna skala).
 */
export function PhysicalComparisonView({ exhibit, label }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'physical-comparison' ? exhibit.params : undefined
  const story = params?.scaleStory ?? [exhibit.statistic]
  const [w, , d] = exhibit.size
  const activity = exhibit.statistic.id.split('.')[0] ?? 'coffee'
  const model = useMemo(() => getObjectModel(geometryForHabit(activity), 'high'), [activity])
  const materials = getMaterials()

  const rail = useMemo(() => [box(-w / 2, 0, -d / 2, w / 2, 0.08, d / 2)], [w, d])
  const brassLine = useMemo(() => [box(-w / 2, 0.08, -0.02, w / 2, 0.1, 0.02)], [w])

  const markers = useMemo(() => {
    const n = Math.min(3, Math.max(2, story.length))
    const out: { x: number; scale: number; accent: boolean }[] = []
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 0.6 + i * ((w - 1.2) / Math.max(1, n - 1))
      const scale = i === 0 ? 3.2 : 1.2 + i * 0.35
      out.push({ x, scale, accent: i === 0 })
    }
    return out
  }, [story, w])

  const plinths = useMemo(
    () => markers.map(m => box(m.x - 0.22, 0.1, -0.22, m.x + 0.22, 0.28, 0.22)),
    [markers],
  )

  return (
    <group>
      <MergedBoxes boxes={rail} material="concrete" castShadow />
      <MergedBoxes boxes={brassLine} material="brass" />
      <MergedBoxes boxes={plinths} material="oak" castShadow />
      {markers.map((m, i) => (
        <mesh
          key={i}
          geometry={model.geometry}
          material={materials[m.accent ? model.material : 'steel']}
          position={[m.x, 0.28 + (model.height * m.scale) / 2, 0]}
          scale={m.scale}
          castShadow
        />
      ))}
      {label && <PlaqueStand label={label} position={[w / 2 + 0.35, 0, d / 2]} />}
    </group>
  )
}
