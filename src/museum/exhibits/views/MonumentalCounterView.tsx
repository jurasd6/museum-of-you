import { useEffect, useMemo, useState } from 'react'
import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from 'three'
import { getMaterials } from '../../materials'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import type { Box } from '../../../rendering/boxes'
import { PlaqueStand } from './Plaque'
import type { ExhibitLabel, ExhibitViewProps } from './types'

const FACE_MARGIN = 0.18
const FACE_PX = 1280
const FONT_MONO = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace'
const FONT_TITLE = '"Newsreader Variable", Newsreader, Georgia, serif'

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ minX: x0, minY: y0, minZ: z0, maxX: x1, maxY: y1, maxZ: z1 })

/** Płyta cyfr: grafit z subtelną mosiężną ramką, tytuł u góry, wartość monumentalnie pośrodku. */
export function drawCounterFace(canvas: HTMLCanvasElement, label: Pick<ExhibitLabel, 'title' | 'value'>): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { width: W, height: H } = canvas
  ctx.fillStyle = '#1C232B'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = '#A8844A'
  ctx.globalAlpha = 0.55
  ctx.lineWidth = 4
  ctx.strokeRect(28, 28, W - 56, H - 56)
  ctx.globalAlpha = 1
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#C9B48C'
  let px = 64
  ctx.font = `500 ${px}px ${FONT_TITLE}`
  while (ctx.measureText(label.title).width > W - 160 && px > 28) { px -= 2; ctx.font = `500 ${px}px ${FONT_TITLE}` }
  ctx.fillText(label.title, W / 2, H * 0.16)
  ctx.fillStyle = '#E9D9B4'
  px = Math.round(H * 0.42)
  ctx.font = `700 ${px}px ${FONT_MONO}`
  while (ctx.measureText(label.value).width > W - 150 && px > 40) { px -= 4; ctx.font = `700 ${px}px ${FONT_MONO}` }
  ctx.fillText(label.value, W / 2, H * 0.56)
}

function useFaceTexture(width: number, height: number, label: ExhibitLabel | undefined): CanvasTexture | undefined {
  const title = label?.title ?? '', value = label?.value ?? ''
  const [texture, setTexture] = useState<CanvasTexture | undefined>(undefined)
  useEffect(() => {
    if (typeof document === 'undefined' || !label) { setTexture(undefined); return }
    const canvas = document.createElement('canvas')
    canvas.width = FACE_PX
    canvas.height = Math.max(256, Math.round((FACE_PX * height) / width))
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    t.minFilter = LinearMipmapLinearFilter
    const paint = () => { drawCounterFace(canvas, { title, value }); t.needsUpdate = true }
    paint()
    setTexture(t)
    let cancelled = false
    if (document.fonts) {
      void Promise.all([
        document.fonts.load(`700 80px ${FONT_MONO}`, value),
        document.fonts.load(`500 64px ${FONT_TITLE}`, title),
      ]).then(() => { if (!cancelled) paint() }, () => undefined)
    }
    return () => { cancelled = true; t.dispose() }
  }, [width, height, title, value, label !== undefined])
  return texture
}

/**
 * Monumentalny licznik: grafitowa bryła (`exhibit.size`) na betonowej podstawie, z płytą cyfr z przodu i z tyłu,
 * mosiężnym wieńcem i tabliczką na pulpicie. Cyfry pochodzą z `label.value` — widok niczego nie oblicza.
 */
export function MonumentalCounterView({ exhibit, label }: ExhibitViewProps) {
  const [w, h, d] = exhibit.size
  const body = useMemo(() => [box(-w / 2, 0.1, -d / 2, w / 2, h, d / 2)], [w, h, d])
  const base = useMemo(() => [box(-w / 2 - 0.1, 0, -d / 2 - 0.1, w / 2 + 0.1, 0.1, d / 2 + 0.1)], [w, d])
  const cap = useMemo(() => [box(-w / 2 - 0.02, h, -d / 2 - 0.02, w / 2 + 0.02, h + 0.03, d / 2 + 0.02)], [w, h, d])
  const faceW = w - 2 * FACE_MARGIN
  const faceH = Math.min(h - 0.5, faceW * 0.5)
  const faceY = 0.1 + (h - 0.1) / 2
  const texture = useFaceTexture(faceW, faceH, label)
  const material = useMemo(() => {
    const m = getMaterials().screen.clone()
    return m
  }, [])
  useEffect(() => {
    if (!texture) return
    material.map = texture
    material.emissive.set('#ffffff')
    material.emissiveMap = texture
    material.emissiveIntensity = 0.55
    material.needsUpdate = true
  }, [material, texture])
  useEffect(() => () => material.dispose(), [material])

  return (
    <group>
      <MergedBoxes boxes={base} material="concrete" castShadow />
      <MergedBoxes boxes={body} material="plinthDark" castShadow />
      <MergedBoxes boxes={cap} material="brass" />
      {texture && (
        <>
          <mesh position={[0, faceY, d / 2 + 0.002]} material={material}>
            <planeGeometry args={[faceW, faceH]} />
          </mesh>
          <mesh position={[0, faceY, -d / 2 - 0.002]} rotation={[0, Math.PI, 0]} material={material}>
            <planeGeometry args={[faceW, faceH]} />
          </mesh>
        </>
      )}
      {label && <PlaqueStand label={label} position={[w / 2 + 0.5, 0, d / 2 + 0.1]} />}
    </group>
  )
}
