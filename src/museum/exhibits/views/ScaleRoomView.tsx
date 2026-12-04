import { useMemo } from 'react'
import { BoxGeometry } from 'three'
import { getMaterials } from '../../materials'
import { Instances } from '../../../rendering/Instances'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { getObjectModel } from './objects'
import { PlaqueStand } from './Plaque'
import { scaleRoomLayout } from './scale-layout'
import { box } from './shared'
import type { ExhibitViewProps } from './types'

const hourGeo = new BoxGeometry(0.22, 0.22, 0.22)

/**
 * Instalacja Scale Room: matryca + cokół Hero 9,5 m przed środkiem (installations-mvp §3.15).
 * Choreografia kamery: `scaleRevealAt` / `sampleScaleReveal` (Play Scale Reveal / tryb Foto).
 * Przy `reducedMotion` widok jest statyczny — bez dekoracyjnego skalowania wejścia.
 */
export function ScaleRoomView({ exhibit, label, reducedMotion = false }: ExhibitViewProps) {
  const layout = useMemo(() => scaleRoomLayout(exhibit, true), [exhibit])
  const [w, h, d] = exhibit.size
  const frame = useMemo(() => [
    box(-w / 2 - 0.05, 0, -d / 2 - 0.05, w / 2 + 0.05, 0.08, d / 2 + 0.05),
    box(-w / 2 - 0.04, 0, -d / 2 - 0.04, -w / 2, h, d / 2 + 0.04),
    box(w / 2, 0, -d / 2 - 0.04, w / 2 + 0.04, h, d / 2 + 0.04),
  ], [w, h, d])
  const hero = useMemo(() => {
    const s = layout.heroSize
    const z = layout.heroZ
    return [box(-s / 2, 0, z - s / 2, s / 2, 1.0, z + s / 2)]
  }, [layout.heroSize, layout.heroZ])
  const scaleStrip = useMemo(() => {
    const z0 = 2.5
    const z1 = layout.heroZ - 1.2
    return [box(-0.6, 0.01, z0, 0.6, 0.04, z1)]
  }, [layout.heroZ])

  const objectModel = layout.materialHint === 'object' ? getObjectModel(layout.geometry) : null
  const materials = getMaterials()

  return (
    <group userData={{ reducedMotion, scaleReveal: 'use scaleRevealAt / sampleScaleReveal' }}>
      <MergedBoxes boxes={frame} material="steel" castShadow />
      <MergedBoxes boxes={scaleStrip} material="concrete" />
      {layout.materialHint === 'hour-block' ? (
        <Instances geometry={hourGeo} material="oak" positions={layout.positions} tint={0.08} castShadow />
      ) : (
        <Instances
          geometry={objectModel!.geometry}
          material={objectModel!.material}
          positions={layout.positions}
          scale={layout.unitsPerModel >= 100 ? 2.2 : 1}
          tint={0.07}
          castShadow
        />
      )}
      <MergedBoxes boxes={hero} material="plinthDark" castShadow />
      {objectModel ? (
        <mesh
          geometry={objectModel.geometry}
          material={materials[objectModel.material]}
          position={[0, 1.05, layout.heroZ]}
          castShadow
        />
      ) : (
        <mesh position={[0, 1.15, layout.heroZ]} material={materials.brass} castShadow>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
        </mesh>
      )}
      {label && <PlaqueStand label={label} position={[layout.heroSize / 2 + 0.55, 0, layout.heroZ]} />}
    </group>
  )
}
