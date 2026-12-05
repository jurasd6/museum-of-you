import { useEffect, useMemo } from 'react'
import { MeshStandardMaterial } from 'three'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { DEFAULT_QUALITY } from '../../../rendering/quality'
import { createDaysTexture, DAYS_PAPER, daysTextureLayout } from './days-texture'
import { PlaqueStand } from './Plaque'
import { box } from './shared'
import type { ExhibitViewProps } from './types'

/**
 * Ściana dni — tablica: 1 kafel = 1 dzień, 1 wiersz = 1 rok (installations-mvp §3.6).
 * E3-21 (D-4): jedna tekstura na licu betonowej płyty zamiast białych instancji na tynku (z 2,8 m było ich nie widać).
 */
export function WallOfDaysView({ exhibit, label, quality = DEFAULT_QUALITY }: ExhibitViewProps) {
  const low = quality === 'low'
  const layout = useMemo(() => daysTextureLayout(exhibit, low), [exhibit, low])
  const [w, , d] = exhibit.size
  const faceZ = d / 2
  const frame = useMemo(
    () => [box(-w / 2, 0, -faceZ, w / 2, layout.frameH, faceZ)],
    [w, faceZ, layout.frameH],
  )
  const texture = useMemo(() => createDaysTexture(exhibit, low), [exhibit, low])
  const material = useMemo(
    () => new MeshStandardMaterial({ color: texture ? '#FFFFFF' : DAYS_PAPER, roughness: 0.88, metalness: 0, envMapIntensity: 0.3, ...(texture && { map: texture }) }),
    [texture],
  )
  useEffect(() => () => { material.dispose(); texture?.dispose() }, [material, texture])

  return (
    <group>
      <MergedBoxes boxes={frame} material="concrete" castShadow />
      <mesh position={[0, layout.frameH / 2, faceZ + 0.001]} material={material} receiveShadow>
        <planeGeometry args={[layout.frameW - 0.06, layout.frameH - 0.06]} />
      </mesh>
      {label && <PlaqueStand label={label} position={[w / 2 + 0.35, 0, 0.2]} />}
    </group>
  )
}
