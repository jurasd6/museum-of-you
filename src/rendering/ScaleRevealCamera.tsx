import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from 'three'
import { scaleRevealFrame } from '../camera/scaleReveal'
import type { MuseumLayout } from '../core/schema'
import { SCALE_REVEAL_16x9, SCALE_REVEAL_9x16, sampleScaleReveal } from '../museum/exhibits/views/scale-reveal'
import { localToWorld, scaleHeroAnchor } from './photo/shot-world'

export interface ScaleRevealPlayback {
  /** `performance.now()` startu (ms) — ten sam zegar co podpis w DOM (`useScaleReveal`). */
  readonly startedAt: number
  readonly reducedMotion: boolean
}

/**
 * Kamera Scale Reveal działa z domyślnym priorytetem klatki po kontrolerach ruchu (-1).
 * Po zakończeniu następna klatka przywraca widok gracza, a efekt sprzątający przywraca FOV.
 */
export function ScaleRevealCamera({
  layout,
  playback,
  restoreFov,
}: {
  readonly layout: Pick<MuseumLayout, 'exhibits'>
  readonly playback: ScaleRevealPlayback
  readonly restoreFov: number
}) {
  const camera = useThree(s => s.camera)
  const size = useThree(s => s.size)
  const anchor = useMemo(() => scaleHeroAnchor(layout), [layout])

  useEffect(() => () => {
    if (!(camera instanceof PerspectiveCamera)) return
    camera.fov = restoreFov
    camera.updateProjectionMatrix()
  }, [camera, restoreFov])

  useFrame(() => {
    if (!anchor || !(camera instanceof PerspectiveCamera)) return
    const frame = scaleRevealFrame((performance.now() - playback.startedAt) / 1000, playback.reducedMotion)
    const vertical = size.height > size.width
    const sample = sampleScaleReveal(frame.t, { vertical, reducedMotion: playback.reducedMotion })
    // Galeria na żywo ma portal tuż za Hero. Skróć i obniż odjazd po makro, żeby rama nie przecięła panoramy.
    const farZ = (vertical ? SCALE_REVEAL_9x16 : SCALE_REVEAL_16x9).at(-1)!.toPos[2]
    const panorama = Math.max(0, (sample.position[2] - 2.2) / (farZ - 2.2))
    const [x, y, z] = sample.position
    const [lx, ly, lz] = sample.lookAt
    // Zachowaj poziomy kadr 9:16 także na wyższych ekranach telefonu.
    const aspectRatio = size.width / size.height
    const fov = vertical && aspectRatio > 0
      ? 2 * Math.atan(Math.tan((Math.max(44, sample.fov) + 10 * panorama) * Math.PI / 360) * Math.max(1, (9 / 16) / aspectRatio)) * 180 / Math.PI
      : sample.fov
    const p = localToWorld([x, y - 0.85 * panorama, z - (farZ - 3.2) * panorama], anchor.origin, anchor.yaw)
    const l = localToWorld([lx, ly - panorama, lz], anchor.origin, anchor.yaw)
    camera.position.set(p[0], p[1], p[2])
    camera.lookAt(l[0], l[1], l[2])
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
  })
  return null
}
