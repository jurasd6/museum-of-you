import { useMemo } from 'react'
import { getMaterials } from '../../materials'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import type { Box } from '../../../rendering/boxes'
import { PlaqueStand } from './Plaque'
import type { ExhibitViewProps } from './types'

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({
  minX: x0,
  minY: y0,
  minZ: z0,
  maxX: x1,
  maxY: y1,
  maxZ: z1,
})

/**
 * Minimalny widok MVP (E2-05): bryła w obrysie `exhibit.size` + tabliczka.
 * Pełna sztuka wizualna dojdzie w kolejnych iteracjach; generator i zwiedzanie muszą działać już teraz.
 */
export function PlaceholderExhibitView({ exhibit, label }: ExhibitViewProps) {
  const [w, h, d] = exhibit.size
  const wall = exhibit.space.mount === 'wall'
  const body = useMemo(
    () => (wall ? [box(-w / 2, 0, -d, w / 2, h, 0.02)] : [box(-w / 2, 0, 0, w / 2, h, d)]),
    [w, h, d, wall],
  )
  const plaqueZ = wall ? 0.35 : Math.min(d * 0.55, 1.2)
  const plaqueX = wall ? w / 2 + 0.25 : w / 2 + 0.15

  return (
    <>
      <MergedBoxes boxes={body} material="wall" castShadow receiveShadow />
      {wall && (
        <mesh position={[0, h / 2, 0.01]} material={getMaterials().steel} receiveShadow>
          <boxGeometry args={[w + 0.04, h + 0.04, 0.03]} />
        </mesh>
      )}
      {label && <PlaqueStand label={label} position={[plaqueX, 0, plaqueZ]} />}
    </>
  )
}