import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
  Vector3,
  type Group,
  type MeshStandardMaterial,
} from 'three'
import { getMaterials } from '../../materials'
import { MATERIAL_SPECS } from '../../materials/palette'
import { frameBudget } from '../../../rendering/budgets'
import { DEFAULT_QUALITY, type Quality } from '../../../rendering/quality'
import type { ExhibitLabel } from './types'

/** Wymiary tabliczki (art direction §4 / audyt §7). */
export const PLAQUE_WIDTH = 0.6
export const PLAQUE_HEIGHT = 0.38
export const PLAQUE_DEPTH = 0.02
/** Wysokość środka tabliczki na pulpicie (1.15 m) i pochylenie 35°. */
export const PLAQUE_CENTER_HEIGHT = 1.15
export const PLAQUE_TILT = (35 * Math.PI) / 180

/** LOD tekstu wg odległości kamery → tabliczka (audyt-mvp §7). */
export type PlaqueLod = 'far' | 'mid' | 'near'

const LOD_FAR_M = 6
const LOD_MID_M = 3
/** Histereza, żeby nie przełączać LOD przy mikro-ruchu. */
const LOD_HYSTERESIS_M = 0.35
// Pełna treść musi się odsłonić już na stanowisku odczytu (2,8 m).
const LOD_NEAR_ENTER_M = 2.85

const INK = '#161615'
const BRASS_DARK = '#6B5122'
const FONT = {
  title: '"Newsreader Variable", Newsreader, Georgia, serif',
  mono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
  ui: '"Inter Variable", Inter, system-ui, sans-serif',
}

/** Preset jakości sceny → rozdzielczość CanvasTexture (PERFORMANCE.md / FRAME_BUDGETS). */
export const PlaqueQualityContext = createContext<Quality>(DEFAULT_QUALITY)

/** Canvas 256×160 (Low) lub 512×320 (Med/High) — dłuższy bok = maxPlaqueTextureEdge. */
export function plaqueCanvasSize(quality: Quality): { readonly width: number; readonly height: number } {
  const edge = frameBudget(quality).maxPlaqueTextureEdge
  if (edge <= 256) return { width: 256, height: 160 }
  return { width: 512, height: 320 }
}

export function plaqueLodFromDistance(distanceM: number): PlaqueLod {
  if (distanceM > LOD_FAR_M) return 'far'
  if (distanceM > LOD_MID_M) return 'mid'
  return 'near'
}

/** Stabilizuje LOD przy wahaniach wokół progów. */
export function stabilizePlaqueLod(prev: PlaqueLod, distanceM: number): PlaqueLod {
  const raw = plaqueLodFromDistance(distanceM)
  if (raw === prev) return prev
  if (prev === 'far' && distanceM > LOD_FAR_M - LOD_HYSTERESIS_M) return 'far'
  if (prev === 'mid') {
    if (distanceM > LOD_FAR_M + LOD_HYSTERESIS_M) return 'far'
    if (distanceM <= LOD_NEAR_ENTER_M) return 'near'
    return 'mid'
  }
  if (prev === 'near' && distanceM < LOD_MID_M + LOD_HYSTERESIS_M) return 'near'
  return raw
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width <= maxWidth || !line) line = next
    else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    let last = kept[maxLines - 1] ?? ''
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1)
    kept[maxLines - 1] = `${last}…`
    return kept
  }
  return lines
}

/** Zmniejsza czcionkę, aż tekst zmieści się w szerokości. */
function fit(
  ctx: CanvasRenderingContext2D,
  text: string,
  family: string,
  weight: number,
  size: number,
  maxWidth: number,
  min: number,
): number {
  let px = size
  for (; px > min; px -= 2) {
    ctx.font = `${weight} ${px}px ${family}`
    if (ctx.measureText(text).width <= maxWidth) return px
  }
  ctx.font = `${weight} ${min}px ${family}`
  return min
}

export interface DrawPlaqueOptions {
  readonly width: number
  readonly height: number
  readonly lod: PlaqueLod
}

/**
 * Rysuje tabliczkę z hierarchią typografii i LOD (audyt §7).
 * far: liczba + jednostka + badge; mid: + tytuł; near: pełny layout.
 */
export function drawPlaque(ctx: CanvasRenderingContext2D, label: ExhibitLabel, options: DrawPlaqueOptions): void {
  const { width: W, height: H, lod } = options
  const s = W / 512
  const pad = Math.round(18 * s)
  const inner = W - 2 * pad
  const gap = Math.round(6 * s)

  ctx.fillStyle = MATERIAL_SPECS.plaque.color
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(36, 36, 34, 0.18)'
  ctx.lineWidth = Math.max(2, Math.round(2 * s))
  ctx.strokeRect(Math.round(8 * s), Math.round(8 * s), W - Math.round(16 * s), H - Math.round(16 * s))
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'

  // Badge fakt / obliczenie / szacunek: wypełniona plakietka, jasny tekst (kontrast, czytelny z daleka).
  let y = pad
  if (label.kindLabel) {
    const kindPx = Math.round(36 * s)
    const text = label.kindLabel.toUpperCase()
    ctx.font = `700 ${kindPx}px ${FONT.ui}`
    const padX = Math.round(10 * s)
    const pillH = kindPx + Math.round(6 * s)
    const pillW = Math.min(inner, Math.ceil(ctx.measureText(text).width) + 2 * padX)
    ctx.fillStyle = INK
    ctx.fillRect(pad, y, pillW, pillH)
    ctx.fillStyle = MATERIAL_SPECS.plaque.color
    ctx.fillText(text, pad + padX, y + pillH - Math.round(6 * s))
    y += pillH + gap
  }

  // Tytuł: mid + near.
  if (lod !== 'far' && label.title) {
    const titleMax = Math.round((lod === 'mid' ? 30 : 32) * s)
    const titleMin = Math.round(16 * s)
    const titlePx = fit(ctx, label.title, FONT.title, 600, titleMax, inner, titleMin)
    const titleLines = wrap(ctx, label.title, inner, 1)
    ctx.fillStyle = INK
    ctx.font = `600 ${titlePx}px ${FONT.title}`
    titleLines.forEach((line, i) => ctx.fillText(line, pad, y + titlePx + i * Math.round(titlePx * 1.12)))
    y += titleLines.length * Math.round(titlePx * 1.12) + gap
  }

  // Dół: podpowiedź [E] (osobny wiersz), nad nią blok „jak policzono”.
  const hintPx = Math.max(9, Math.round(14 * s))
  const bottom = H - pad + Math.round(4 * s) - (lod === 'near' && label.hint ? hintPx + Math.round(6 * s) : 0)
  const near = lod === 'near'
  const valueMin = Math.max(12, Math.round(24 * s))
  const valueIdeal = lod === 'far' ? Math.round(H * 0.48) : lod === 'mid' ? Math.round(H * 0.4) : Math.round(H * 0.27)
  let need = valueMin + gap

  // Bloki krótkiego opisu, metody i legendy konkurują o miejsce z liczbą.
  const whatPx = Math.round(28 * s)
  const howPx = Math.round(26 * s)
  const legendPx0 = Math.round(20 * s)
  const wrapAt = (text: string, px: number, weight: number, maxLines: number): string[] => {
    ctx.font = `${weight} ${px}px ${FONT.ui}`
    return wrap(ctx, text, inner, maxLines)
  }
  const blockHeight = (lines: number, px: number, lead: number) => Math.round(lines * px * lead) + gap
  const room = () => bottom - y - need

  // Legenda modelu wyjaśnia grupowanie. Zarezerwuj jej miejsce także blisko.
  let legend: { text: string; px: number } | undefined
  if (lod !== 'far' && label.scaleLegend) {
    const px = fit(ctx, label.scaleLegend, FONT.mono, 600, legendPx0, inner, Math.round(14 * s))
    if (px + gap <= room()) {
      legend = { text: label.scaleLegend, px }
      need += px + gap
    }
  }

  let whatLines: string[] = []
  if (near && label.what) {
    // Przy długim opisie zachowaj przynajmniej jeden wiersz metody na Med/High.
    const methodSpace = label.method && W > 256 ? blockHeight(1, howPx, 1.15) : 0
    for (const max of [2, 1]) {
      const lines = wrapAt(label.what, whatPx, 650, max)
      if (blockHeight(lines.length, whatPx, 1.15) <= room() - methodSpace) {
        whatLines = lines
        need += blockHeight(lines.length, whatPx, 1.15)
        break
      }
    }
  }
  // Low (≤ 256 px): „jak policzono” tylko w panelu (exhibit-copy §8.1) — dwie linie < 10 px byłyby nieczytelne.
  let howLines: string[] = []
  if (near && label.method && W > 256) {
    for (const max of [2, 1]) {
      const lines = wrapAt(label.method, howPx, 650, max)
      if (blockHeight(lines.length, howPx, 1.15) <= room()) {
        howLines = lines
        need += blockHeight(lines.length, howPx, 1.15)
        break
      }
    }
  }
  // Zdanie „o co chodzi” — między tytułem a liczbą.
  if (whatLines.length) {
    ctx.fillStyle = INK
    ctx.font = `650 ${whatPx}px ${FONT.ui}`
    whatLines.forEach((line, i) => ctx.fillText(line, pad, y + whatPx + i * Math.round(whatPx * 1.15)))
    y += blockHeight(whatLines.length, whatPx, 1.15)
  }

  // Wartość: zawsze; największy rozmiar, który mieści się w pozostałym miejscu i szerokości.
  if (label.value) {
    const ideal = Math.max(valueMin, Math.min(valueIdeal, bottom - y - (need - valueMin - gap) - gap))
    const valuePx = fit(ctx, label.value, FONT.mono, 700, ideal, inner, valueMin)
    ctx.fillStyle = INK
    ctx.font = `700 ${valuePx}px ${FONT.mono}`
    ctx.fillText(label.value, pad, y + valuePx)
    y += valuePx + gap
  }

  if (lod === 'far') return

  if (legend) {
    ctx.fillStyle = BRASS_DARK
    ctx.font = `600 ${legend.px}px ${FONT.mono}`
    ctx.fillText(legend.text, pad, y + legend.px)
    y += legend.px + gap
  }

  if (howLines.length) {
    ctx.fillStyle = INK
    ctx.font = `650 ${howPx}px ${FONT.ui}`
    howLines.forEach((line, i) => ctx.fillText(line, pad, y + howPx + i * Math.round(howPx * 1.15)))
  }

  if (near && label.hint) {
    ctx.fillStyle = INK
    ctx.globalAlpha = 0.7
    ctx.font = `600 ${hintPx}px ${FONT.ui}`
    ctx.textAlign = 'right'
    ctx.fillText(label.hint, W - pad, H - Math.round(14 * s))
    ctx.globalAlpha = 1
    ctx.textAlign = 'left'
  }
}

const fontsFor = (label: ExhibitLabel, s: number): [string, string][] => [
  [`600 ${Math.round(28 * s)}px ${FONT.title}`, label.title],
  [`700 ${Math.round(96 * s)}px ${FONT.mono}`, (label.value || '0') + (label.scaleLegend ?? '')],
  [`650 ${Math.round(28 * s)}px ${FONT.ui}`, (label.what ?? '') + label.method + label.hint],
  [`700 ${Math.round(36 * s)}px ${FONT.ui}`, label.kindLabel],
]

/** Tekstura tabliczki; LOD + rozdzielczość z budżetu jakości. */
function usePlaqueTexture(input: ExhibitLabel, quality: Quality, lod: PlaqueLod): CanvasTexture | undefined {
  const label = useMemo(
    () => input,
    [input.title, input.value, input.kindLabel, input.what, input.method, input.scaleLegend, input.hint],
  )
  const { width, height } = plaqueCanvasSize(quality)
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return undefined
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    // Większy i grubszy tekst znosi filtrowanie, które zapobiega zanikaniu kresek z 2,8 m.
    t.generateMipmaps = true
    t.minFilter = LinearMipmapLinearFilter
    t.magFilter = LinearFilter
    t.anisotropy = quality === 'low' ? 1 : 4
    return t
  }, [width, height, quality])
  const [, setTick] = useState(0)
  useEffect(() => {
    if (!texture) return
    let cancelled = false
    const canvas = texture.image as HTMLCanvasElement
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const s = width / 512
    const paint = () => {
      if (cancelled) return
      drawPlaque(ctx, label, { width, height, lod })
      texture.needsUpdate = true
      setTick(t => t + 1)
    }
    paint()
    if (document.fonts) {
      void Promise.all(fontsFor(label, s).map(([font, text]) => document.fonts.load(font, text))).then(paint, () => undefined)
    }
    return () => {
      cancelled = true
    }
  }, [texture, label, width, height, lod])
  useEffect(() => () => texture?.dispose(), [texture])
  return texture
}

interface PlaqueProps {
  readonly label: ExhibitLabel
  readonly position?: readonly [number, number, number]
  readonly rotationX?: number
  readonly quality?: Quality
}

/** Tabliczka: ciemna stal z jasną powierzchnią informacyjną (0,60 × 0,38 × 0,02 m). */
export function Plaque({ label, position = [0, 0, 0], rotationX = 0, quality: qualityProp }: PlaqueProps) {
  const qualityFromCtx = useContext(PlaqueQualityContext)
  const quality = qualityProp ?? qualityFromCtx
  const groupRef = useRef<Group>(null)
  const [lod, setLod] = useState<PlaqueLod>('near')
  const lodRef = useRef<PlaqueLod>('near')
  const worldPos = useMemo(() => new Vector3(), [])
  const camera = useThree(state => state.camera)

  useFrame(() => {
    const group = groupRef.current
    if (!group) return
    group.updateWorldMatrix(true, false)
    group.getWorldPosition(worldPos)
    const dist = camera.position.distanceTo(worldPos)
    const next = stabilizePlaqueLod(lodRef.current, dist)
    if (next !== lodRef.current) {
      lodRef.current = next
      setLod(next)
    }
  })

  const texture = usePlaqueTexture(label, quality, lod)
  const surface = useMemo<MeshStandardMaterial | undefined>(() => {
    const m = getMaterials().plaque.clone()
    return m
  }, [])
  useEffect(() => () => surface?.dispose(), [surface])
  useEffect(() => {
    if (!surface || !texture) return
    surface.map = texture
    surface.emissive.set('#ffffff')
    surface.emissiveMap = texture
    surface.emissiveIntensity = 0.18
    surface.needsUpdate = true
  }, [surface, texture])
  return (
    <group ref={groupRef} position={[...position]} rotation={[rotationX, 0, 0]}>
      <mesh material={getMaterials().steel} castShadow>
        <boxGeometry args={[PLAQUE_WIDTH + 0.03, PLAQUE_HEIGHT + 0.03, PLAQUE_DEPTH]} />
      </mesh>
      {surface && (
        <mesh position={[0, 0, PLAQUE_DEPTH / 2 + 0.0008]} material={surface}>
          <planeGeometry args={[PLAQUE_WIDTH, PLAQUE_HEIGHT]} />
        </mesh>
      )}
    </group>
  )
}

/**
 * Tabliczka na niskim pulpicie: smukły słupek z ciemnej stali i tabliczka pochylona o 35°
 * (górna krawędź cofnięta od zwiedzającego), środek na 1,15 m. Początek = punkt na podłodze pod słupkiem.
 */
export function PlaqueStand({ label, position = [0, 0, 0], quality }: Omit<PlaqueProps, 'rotationX'>) {
  const [x, y, z] = position
  const postHeight = PLAQUE_CENTER_HEIGHT - 0.12
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, postHeight / 2, -0.03]} material={getMaterials().steel} castShadow>
        <boxGeometry args={[0.06, postHeight, 0.06]} />
      </mesh>
      <Plaque
        label={label}
        position={[0, PLAQUE_CENTER_HEIGHT, 0]}
        rotationX={-PLAQUE_TILT}
        {...(quality !== undefined ? { quality } : {})}
      />
    </group>
  )
}
