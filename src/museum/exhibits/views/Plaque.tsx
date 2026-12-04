import { useEffect, useMemo, useState } from 'react'
import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace, type MeshStandardMaterial } from 'three'
import { getMaterials } from '../../materials'
import { MATERIAL_SPECS } from '../../materials/palette'
import type { ExhibitLabel } from './types'

/** Wymiary tabliczki (art direction §4). */
export const PLAQUE_WIDTH = 0.6
export const PLAQUE_HEIGHT = 0.38
export const PLAQUE_DEPTH = 0.02
/** Wysokość środka tabliczki na pulpicie i jego pochylenie (35°). */
export const PLAQUE_CENTER_HEIGHT = 1.22
export const PLAQUE_TILT = (35 * Math.PI) / 180

const CANVAS_W = 1024
const CANVAS_H = 648
const INK = '#0E0E0D'
const MUTED = '#4A4742'
const BRASS = '#8A6A32'
const FONT = {
  title: '"Newsreader Variable", Newsreader, Georgia, serif',
  mono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
  ui: '"Inter Variable", Inter, system-ui, sans-serif',
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width <= maxWidth || !line) line = next
    else { lines.push(line); line = word }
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
function fit(ctx: CanvasRenderingContext2D, text: string, family: string, weight: number, size: number, maxWidth: number, min = 28): number {
  let px = size
  for (; px > min; px -= 2) {
    ctx.font = `${weight} ${px}px ${family}`
    if (ctx.measureText(text).width <= maxWidth) return px
  }
  ctx.font = `${weight} ${min}px ${family}`
  return min
}

/** Rysuje tabliczkę: rodzaj, tytuł, wartość, legenda skali, metoda, wskazówka. Wszystkie teksty pochodzą z `label`. */
export function drawPlaque(ctx: CanvasRenderingContext2D, label: ExhibitLabel): void {
  const pad = 56
  const inner = CANVAS_W - 2 * pad
  ctx.fillStyle = MATERIAL_SPECS.plaque.color
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)
  ctx.strokeStyle = 'rgba(36, 36, 34, 0.18)'
  ctx.lineWidth = 4
  ctx.strokeRect(18, 18, CANVAS_W - 36, CANVAS_H - 36)
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'

  ctx.fillStyle = BRASS
  if (label.kindLabel) {
    ctx.font = `700 28px ${FONT.ui}`
    ctx.fillText(label.kindLabel.toUpperCase(), pad, 62)
  }
  ctx.fillRect(pad, 76, 88, 4)

  ctx.fillStyle = INK
  ctx.font = `600 54px ${FONT.title}`
  const titleLines = wrap(ctx, label.title, inner, 2)
  titleLines.forEach((line, i) => ctx.fillText(line, pad, 146 + i * 58))

  const valueY = 146 + titleLines.length * 58 + 76
  let y = valueY + 54
  if (label.value) {
    fit(ctx, label.value, FONT.mono, 700, 84, inner)
    ctx.fillText(label.value, pad, valueY)
  } else {
    y = 146 + titleLines.length * 58 + 28 // zawiadomienie bez wartości (np. pusta sala)
  }
  if (label.scaleLegend) {
    ctx.fillStyle = BRASS
    fit(ctx, label.scaleLegend, FONT.mono, 600, 34, inner, 22)
    ctx.fillText(label.scaleLegend, pad, y)
    y += 48
  }
  ctx.fillStyle = MUTED
  ctx.font = `400 27px ${FONT.ui}`
  wrap(ctx, label.method, inner, 2).forEach((line, i) => ctx.fillText(line, pad, y + i * 34))

  ctx.fillStyle = INK
  ctx.globalAlpha = 0.6
  ctx.font = `500 24px ${FONT.ui}`
  ctx.textAlign = 'right'
  if (label.hint) ctx.fillText(label.hint, CANVAS_W - pad, CANVAS_H - 34)
  ctx.globalAlpha = 1
}

const fontsFor = (label: ExhibitLabel): [string, string][] => [
  [`600 54px ${FONT.title}`, label.title],
  [`700 84px ${FONT.mono}`, (label.value || '0') + (label.scaleLegend ?? '')],
  [`400 27px ${FONT.ui}`, label.method + label.hint + label.kindLabel],
]

/** Tekstura tabliczki; rysuje od razu, a po załadowaniu czcionek (self-hosted @fontsource) rysuje ponownie. */
function usePlaqueTexture(input: ExhibitLabel): CanvasTexture | undefined {
  // Tożsamość obiektu label może zmieniać się co render; rysujemy tylko przy zmianie treści.
  const label = useMemo(() => input, [input.title, input.value, input.kindLabel, input.method, input.scaleLegend, input.hint])
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return undefined
    const canvas = document.createElement('canvas')
    canvas.width = CANVAS_W
    canvas.height = CANVAS_H
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    t.minFilter = LinearMipmapLinearFilter
    return t
  }, [])
  const [, setTick] = useState(0)
  useEffect(() => {
    if (!texture) return
    let cancelled = false
    const canvas = texture.image as HTMLCanvasElement
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const paint = () => {
      if (cancelled) return
      drawPlaque(ctx, label)
      texture.needsUpdate = true
      setTick(t => t + 1)
    }
    paint()
    if (document.fonts) void Promise.all(fontsFor(label).map(([font, text]) => document.fonts.load(font, text))).then(paint, () => undefined)
    return () => { cancelled = true }
  }, [texture, label])
  useEffect(() => () => texture?.dispose(), [texture])
  return texture
}

interface PlaqueProps {
  readonly label: ExhibitLabel
  readonly position?: readonly [number, number, number]
  readonly rotationX?: number
}

/** Tabliczka: ciemna stal z jasną powierzchnią informacyjną (0,60 × 0,38 × 0,02 m). */
export function Plaque({ label, position = [0, 0, 0], rotationX = 0 }: PlaqueProps) {
  const texture = usePlaqueTexture(label)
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
    surface.emissiveIntensity = 0.16
    surface.needsUpdate = true
  }, [surface, texture])
  return (
    <group position={[...position]} rotation={[rotationX, 0, 0]}>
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
 * (górna krawędź cofnięta od zwiedzającego), środek na 1,22 m. Początek = punkt na podłodze pod słupkiem.
 */
export function PlaqueStand({ label, position = [0, 0, 0] }: Omit<PlaqueProps, 'rotationX'>) {
  const [x, y, z] = position
  const postHeight = PLAQUE_CENTER_HEIGHT - 0.12
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, postHeight / 2, -0.03]} material={getMaterials().steel} castShadow>
        <boxGeometry args={[0.06, postHeight, 0.06]} />
      </mesh>
      <Plaque label={label} position={[0, PLAQUE_CENTER_HEIGHT, 0]} rotationX={-PLAQUE_TILT} />
    </group>
  )
}
