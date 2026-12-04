import { useEffect, useMemo, useState } from 'react'
import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three'
import { getMaterials } from '../../materials'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { PlaqueStand } from './Plaque'
import { activityHex, box, prefersReducedMotion } from './shared'
import type { ExhibitViewProps } from './types'

/** Sala kinowa — ekran z CanvasTexture + ławka (installations-mvp §3.12). */
export function CinemaScreenView({ exhibit, label }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'cinema-screen' ? exhibit.params : undefined
  const chapters = params?.chapters ?? []
  const [w, h, d] = exhibit.size
  const frame = useMemo(() => [box(-w / 2, 0, -d, w / 2, h, -d + 0.14)], [w, h, d])
  const bench = useMemo(() => [box(-1.1, 0, 2.5, 1.1, 0.45, 3.05)], [])
  const materials = getMaterials()
  const [texture, setTexture] = useState<CanvasTexture>()

  useEffect(() => {
    if (typeof document === 'undefined') return
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 320
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.minFilter = LinearFilter
    const ctx = canvas.getContext('2d')!
    let raf = 0
    let last = 0
    const reduced = prefersReducedMotion()
    const paint = (t: number) => {
      ctx.fillStyle = '#0E141A'
      ctx.fillRect(0, 0, 512, 320)
      ctx.fillStyle = '#C9B48C'
      ctx.font = '500 28px Georgia, serif'
      ctx.fillText('Digital time', 24, 40)
      const total = chapters.reduce((s, c) => s + Math.max(0, c.value), 0) || 1
      let x = 24
      chapters.forEach((c, i) => {
        const bw = (464 * c.value) / total
        const hex = activityHex(c.id.split('.')[0] ?? 'screen')
        ctx.fillStyle = hex
        const shift = reduced ? 0 : Math.sin(t * 0.4 + i) * 6
        ctx.fillRect(x, 120 + shift, Math.max(4, bw - 4), 80)
        x += bw
      })
      tex.needsUpdate = true
    }
    paint(0)
    setTexture(tex)
    if (!reduced) {
      const tick = (now: number) => {
        if (now - last >= 200) {
          last = now
          paint(now / 1000)
        }
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(raf)
      tex.dispose()
    }
  }, [chapters])

  const screenMat = useMemo(() => {
    const m = materials.screen.clone()
    return m
  }, [materials])

  useEffect(() => {
    if (!texture) return
    screenMat.map = texture
    screenMat.emissiveMap = texture
    screenMat.emissive.set('#ffffff')
    screenMat.emissiveIntensity = 0.45
    screenMat.needsUpdate = true
  }, [texture, screenMat])

  useEffect(() => () => screenMat.dispose(), [screenMat])

  return (
    <group>
      <MergedBoxes boxes={frame} material="steel" castShadow />
      <MergedBoxes boxes={bench} material="oak" castShadow />
      {texture && (
        <mesh position={[0, h / 2, -d + 0.15]} material={screenMat}>
          <planeGeometry args={[w - 0.2, h - 0.2]} />
        </mesh>
      )}
      {label && <PlaqueStand label={label} position={[w / 2 + 0.4, 0, 0.3]} />}
    </group>
  )
}
