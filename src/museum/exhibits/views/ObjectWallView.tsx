import { useMemo } from 'react'
import { getMaterials } from '../../materials'
import { Instances } from '../../../rendering/Instances'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import type { Box } from '../../../rendering/boxes'
import { PlaqueStand } from './Plaque'
import { getObjectModel } from './objects'
import { DESKTOP_INSTANCE_CAP, LOW_INSTANCE_CAP } from './shared'
import { BOARD_THICKNESS, SHELF_DEPTH, SHELF_THICKNESS, WALL_PADDING, objectWallLayout } from './wall-layout'
import type { ExhibitViewProps } from './types'
import { DEFAULT_QUALITY } from '../../../rendering/quality'

/** Cokół z pojedynczym, rzeczywistym modelem: 0,34 × 1,0 × 0,34 m, 0,30 m przed tablicą (art direction §6.1). */
export const PEDESTAL_SIZE = 0.34
export const PEDESTAL_HEIGHT = 1.0
export const PEDESTAL_OFFSET = 0.3
/** Tabliczka stoi po prawej od cokołu. */
export const PLAQUE_OFFSET_X = 0.9

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ minX: x0, minY: y0, minZ: z0, maxX: x1, maxY: y1, maxZ: z1 })

/**
 * Ściana przedmiotów: betonowa tablica z dębowymi półkami (E3-15: zamiast czarnej płyty), `InstancedMesh` z modelami (1 model = `unitsPerModel` sztuk),
 * zatoka z resztą pokazaną 1:1 i — z przodu — pojedynczy rzeczywisty model na cokole (kontrast 1:N).
 */
export function ObjectWallView({ exhibit, label, quality = DEFAULT_QUALITY }: ExhibitViewProps) {
  const maxInstances = quality === 'low' ? LOW_INSTANCE_CAP : DESKTOP_INSTANCE_CAP
  const layout = useMemo(() => objectWallLayout(exhibit, maxInstances), [exhibit, maxInstances])
  const model = getObjectModel(layout.geometry, quality === 'high' ? 'high' : quality)
  const [w, h, d] = exhibit.size
  const backZ = -d / 2
  const faceZ = backZ + BOARD_THICKNESS

  const board = useMemo(() => [box(-w / 2, 0, backZ, w / 2, h, faceZ)], [w, h, backZ, faceZ])
  const shelves = useMemo(
    () => layout.shelves.map(s => box(s.x0, s.y, faceZ, s.x1, s.y + SHELF_THICKNESS, faceZ + SHELF_DEPTH)),
    [layout.shelves, faceZ],
  )
  const divider = useMemo(() => {
    if (layout.scale.remainder === 0) return []
    const x = w / 2 - WALL_PADDING - 1.2
    return [box(x - 0.006, WALL_PADDING, faceZ, x + 0.006, h - WALL_PADDING, faceZ + 0.006)]
  }, [layout.scale.remainder, w, h, faceZ])

  const itemZ = layout.standing ? layout.itemZ : faceZ
  const toXYZ = (xy: Float32Array) => {
    const out = new Float32Array((xy.length / 2) * 3)
    for (let i = 0; i < xy.length / 2; i++) { out[3 * i] = xy[2 * i] as number; out[3 * i + 1] = xy[2 * i + 1] as number; out[3 * i + 2] = itemZ }
    return out
  }
  const main = useMemo(() => toXYZ(layout.main), [layout.main, itemZ])
  const remainder = useMemo(() => toXYZ(layout.remainder), [layout.remainder, itemZ])

  const showPedestal = layout.scale.mode !== 'single'
  const pedestalZ = d / 2 + PEDESTAL_OFFSET
  const pedestal = useMemo(
    () => [box(-PEDESTAL_SIZE / 2, 0, pedestalZ - PEDESTAL_SIZE / 2, PEDESTAL_SIZE / 2, PEDESTAL_HEIGHT, pedestalZ + PEDESTAL_SIZE / 2)],
    [pedestalZ],
  )
  const flat = !layout.standing
  const materials = getMaterials()

  return (
    <group>
      <MergedBoxes boxes={board} material="concrete" castShadow />
      <MergedBoxes boxes={shelves} material="oak" />
      <MergedBoxes boxes={divider} material="brass" />
      <Instances geometry={model.geometry} material={model.material} positions={main} scale={layout.mainScale} tint={0.07} />
      <Instances geometry={model.geometry} material={model.material} positions={remainder} scale={layout.remainderScale} tint={0.07} />
      {showPedestal && (
        <>
          <MergedBoxes boxes={pedestal} material="plinthLight" castShadow />
          <mesh
            geometry={model.geometry}
            material={materials[model.material]}
            position={[0, PEDESTAL_HEIGHT, pedestalZ + (flat ? model.height / 2 : 0)]}
            rotation={[flat ? -Math.PI / 2 : 0, 0, 0]}
            castShadow
          />
        </>
      )}
      {label && <PlaqueStand label={label} position={[PLAQUE_OFFSET_X, 0, pedestalZ]} />}
    </group>
  )
}
