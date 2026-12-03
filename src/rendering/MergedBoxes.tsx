import { useEffect, useMemo } from 'react'
import { getMaterials } from '../museum/materials'
import type { MaterialId } from '../museum/materials/palette'
import { mergeBoxes, type Box, type MergeOptions } from './boxes'

interface MergedBoxesProps extends MergeOptions {
  readonly boxes: readonly Box[]
  readonly material: MaterialId
  readonly castShadow?: boolean
  readonly receiveShadow?: boolean
}

/** Wiele prostopadłościanów jako jedna siatka (jedno wywołanie rysowania). Pusty zbiór nic nie rysuje. */
export function MergedBoxes({ boxes, material, castShadow = false, receiveShadow = true, uvMeters, skip }: MergedBoxesProps) {
  const geometry = useMemo(
    () => (boxes.length ? mergeBoxes(boxes, { ...(uvMeters !== undefined && { uvMeters }), ...(skip && { skip }) }) : undefined),
    [boxes, uvMeters, skip],
  )
  useEffect(() => () => geometry?.dispose(), [geometry])
  if (!geometry) return null
  return <mesh geometry={geometry} material={getMaterials()[material]} castShadow={castShadow} receiveShadow={receiveShadow} />
}
