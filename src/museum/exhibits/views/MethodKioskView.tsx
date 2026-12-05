import { useEffect, useMemo, useState } from 'react'
import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three'
import { getMaterials } from '../../materials'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { PlaqueStand } from './Plaque'
import { box } from './shared'
import type { ExhibitViewProps } from './types'

/** Kiosk / pulpit parametrów (installations-mvp §3.17). */
export function MethodKioskView({ exhibit, label }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'method-kiosk' ? exhibit.params : undefined
  const activity = params?.activity ?? exhibit.statistic.id.split('.')[0] ?? 'activity'
  // Dębowy korpus z cofniętym cokołem w jednym wywołaniu rysowania.
  const body = useMemo(() => [
    box(-0.7, 0.06, -0.3, 0.7, 1.15, 0.3),
    box(-0.66, 0, -0.26, 0.66, 0.06, 0.26),
    box(-0.63, 1.15, -0.26, 0.63, 1.34, 0.06),
  ], [])
  const materials = getMaterials()
  const [texture, setTexture] = useState<CanvasTexture>()

  useEffect(() => {
    if (typeof document === 'undefined') return
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 256
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#1C232B'
    ctx.fillRect(0, 0, 512, 256)
    ctx.fillStyle = '#E9D9B4'
    ctx.font = '600 36px Georgia, serif'
    ctx.fillText(activity, 28, 70)
    ctx.font = '400 22px ui-monospace, monospace'
    ctx.fillStyle = '#A8844A'
    ctx.fillText(label?.method?.slice(0, 42) ?? exhibit.statistic.method, 28, 120)
    ctx.fillStyle = '#C9B48C'
    ctx.fillText(label?.hint ?? '[E] Adjust parameters', 28, 200)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.minFilter = LinearFilter
    tex.needsUpdate = true
    setTexture(tex)
    return () => tex.dispose()
  }, [activity, label?.method, label?.hint, exhibit.statistic.method])

  const screenMat = useMemo(() => materials.screen.clone(), [materials])
  useEffect(() => {
    if (!texture) return
    screenMat.map = texture
    screenMat.emissiveMap = texture
    screenMat.emissive.set('#ffffff')
    screenMat.emissiveIntensity = 0.35
    screenMat.needsUpdate = true
  }, [texture, screenMat])
  useEffect(() => () => screenMat.dispose(), [screenMat])

  return (
    <group>
      <MergedBoxes boxes={body} material="oak" castShadow />
      <group position={[0, 1.35, 0.05]} rotation={[Math.PI / 6, 0, 0]}>
        <mesh material={materials.concrete} castShadow>
          <boxGeometry args={[1.36, 0.04, 0.72]} />
        </mesh>
        {texture && (
          <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, 0]} material={screenMat}>
            <planeGeometry args={[1.24, 0.64]} />
          </mesh>
        )}
      </group>
      {label && <PlaqueStand label={label} position={[0.95, 0, 0.45]} />}
    </group>
  )
}
