/**
 * Wariant A (audyt §6): tanie contact shadows — jeden InstancedMesh elips (+1 DC, 2×N tris).
 * Osobny komponent (E3-09) — nie rusza materiałów ani tabliczek (E3-08 / E3-10).
 */

import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CanvasTexture,
  DoubleSide,
  LinearFilter,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
  type InstancedMesh,
  type Texture,
} from 'three'
import type { MuseumLayout } from '../core/schema'
import {
  CONTACT_SHADOW_COLOR,
  CONTACT_SHADOW_OPACITY,
  CONTACT_SHADOW_Y,
  collectContactShadowCandidates,
  selectContactShadows,
  type ContactShadowBlob,
} from './contact-shadows'
import { usePlayerRef } from './player-context'
import type { Quality } from './quality'
import { DEFAULT_QUALITY } from './quality'
import { visibleRoomIds } from './room-visibility'

const plane = new PlaneGeometry(1, 1)
const ROT_FLAT = (() => {
  const q = new Quaternion()
  q.setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2)
  return q
})()

/** Miękka elipsa (alpha) — jedna tekstura współdzielona. */
let sharedAlpha: Texture | null = null
function contactShadowAlpha(): Texture {
  if (sharedAlpha) return sharedAlpha
  const size = 256 // F-19: 64 px dawało schodkową krawędź po powiększeniu
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    // Rdzeń ~0.74 promienia ≈ 0.85/1.15 footprint; dalej miękki spadek.
    // Gładki spadek (smoothstep próbkowany co 0,1) — bez widocznego pierścienia.
    for (let i = 0; i <= 20; i++) {
      const t = i / 20
      const u = Math.min(1, Math.max(0, (t - 0.8) / 0.2)) // rdzeń do 0,8 promienia (cokół ≈ 0,87), potem smoothstep do 0
      const a = 1 - u * u * (3 - 2 * u)
      // alphaMap czyta kanał G: rysujemy nieprzezroczysty szary gradient (RGBA z alfą dawał szum kwantyzacji na krawędzi).
      const v = Math.round(a * 255)
      g.addColorStop(t, `rgb(${v},${v},${v})`)
    }
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  sharedAlpha = new CanvasTexture(canvas)
  sharedAlpha.generateMipmaps = false
  sharedAlpha.minFilter = LinearFilter
  sharedAlpha.magFilter = LinearFilter
  sharedAlpha.needsUpdate = true
  return sharedAlpha
}

function blobsKey(blobs: readonly ContactShadowBlob[]): string {
  return blobs.map(b => `${b.id}:${b.x.toFixed(2)},${b.z.toFixed(2)}`).join('|')
}

/**
 * Elipsy contact shadow pod rzeźbą atrium, cokół Hero Scale i cokołami floor.
 * Low: cull 8 m + ≤4 cokołów; Medium/High: wszystkie widoczne sale aż do capu.
 */
export function ContactShadows({
  layout,
  quality = DEFAULT_QUALITY,
}: {
  readonly layout: MuseumLayout
  readonly quality?: Quality
}) {
  const player = usePlayerRef()
  const meshRef = useRef<InstancedMesh>(null)
  const [blobs, setBlobs] = useState<readonly ContactShadowBlob[]>([])
  const lastKey = useRef('')

  const material = useMemo(() => {
    return new MeshBasicMaterial({
      color: CONTACT_SHADOW_COLOR,
      alphaMap: contactShadowAlpha(),
      transparent: true,
      opacity: CONTACT_SHADOW_OPACITY[quality],
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      side: DoubleSide,
      toneMapped: false,
    })
  }, [quality])

  useFrame(() => {
    const visible = visibleRoomIds(layout, player.current.x, player.current.z)
    const candidates = collectContactShadowCandidates(layout, visible)
    const next = selectContactShadows(candidates, quality, player.current)
    const key = blobsKey(next)
    if (key === lastKey.current) return
    lastKey.current = key
    setBlobs(next)
  })

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh || blobs.length === 0) return
    const matrix = new Matrix4()
    const pos = new Vector3()
    const scale = new Vector3()
    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i]!
      pos.set(b.x, CONTACT_SHADOW_Y, b.z)
      scale.set(Math.max(0.05, b.width), Math.max(0.05, b.depth), 1)
      matrix.compose(pos, ROT_FLAT, scale)
      mesh.setMatrixAt(i, matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.count = blobs.length
    mesh.computeBoundingSphere()
  }, [blobs])

  useLayoutEffect(() => () => material.dispose(), [material])

  if (blobs.length === 0) return null

  return (
    <instancedMesh
      key={`contact-shadows:${quality}:${blobs.length}`}
      ref={meshRef}
      args={[plane, material, blobs.length]}
      frustumCulled={false}
      renderOrder={-1}
    />
  )
}
