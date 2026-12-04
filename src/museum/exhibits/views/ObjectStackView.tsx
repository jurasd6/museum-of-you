import { useMemo } from 'react'
import { BoxGeometry } from 'three'
import { getMaterials } from '../../materials'
import { Instances } from '../../../rendering/Instances'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { getObjectModel } from './objects'
import { PlaqueStand } from './Plaque'
import { box } from './shared'
import { objectStackLayout } from './stack-layout'
import type { ExhibitViewProps } from './types'

const blockGeoCache = new Map<string, BoxGeometry>()

function blockGeo(w: number, h: number, d: number): BoxGeometry {
  const key = `${w.toFixed(3)}:${h.toFixed(3)}:${d.toFixed(3)}`
  let g = blockGeoCache.get(key)
  if (!g) {
    g = new BoxGeometry(w, h, d)
    blockGeoCache.set(key, g)
  }
  return g
}

/**
 * Kolekcja / stos na dębowej platformie 2,4×2,4 m (installations-mvp §3.2).
 */
export function ObjectStackView({ exhibit, label, quality = 'high' }: ExhibitViewProps) {
  const layout = useMemo(() => objectStackLayout(exhibit), [exhibit])
  const base = useMemo(() => [box(-1.2, 0, -1.2, 1.2, 0.25, 1.2)], [])
  const rim = useMemo(() => [
    box(-1.22, 0.22, -1.22, 1.22, 0.28, -1.14),
    box(-1.22, 0.22, 1.14, 1.22, 0.28, 1.22),
    box(-1.22, 0.22, -1.14, -1.14, 0.28, 1.14),
    box(1.14, 0.22, -1.14, 1.22, 0.28, 1.14),
  ], [])
  const model = getObjectModel(layout.geometry, quality === 'high' ? 'high' : quality)
  // Audyt §5: stos z widocznym typem jednostki; bloki tylko przy bardzo dużym count (grzbiety/ryzy).
  const useBlocks = layout.geometry === 'page' ? layout.arrangement !== 'line' : layout.arrangement === 'volume' && layout.fullModels > 400
  const geo = useBlocks ? blockGeo(layout.blockW, layout.blockH, layout.blockD) : model.geometry
  const material = useBlocks ? (layout.geometry === 'page' ? 'paper' : 'oak') : model.material
  const sampleZ = 1.15
  const materials = getMaterials()

  return (
    <group>
      <MergedBoxes boxes={base} material="oak" castShadow />
      <MergedBoxes boxes={rim} material="steel" />
      <Instances geometry={geo} material={material} positions={layout.positions} tint={0.06} castShadow />
      <mesh
        geometry={model.geometry}
        material={materials[model.material]}
        position={[1.05, 0.25 + model.height / 2, sampleZ]}
        castShadow
      />
      {label && <PlaqueStand label={label} position={[1.35, 0, 1.1]} />}
    </group>
  )
}
