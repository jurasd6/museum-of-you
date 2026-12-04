import { useEffect, useMemo } from 'react'
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, LinearMipmapLinearFilter, SRGBColorSpace } from 'three'
import { getMaterials } from '../../materials'
import { MATERIAL_SPECS } from '../../materials/palette'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import type { Box } from '../../../rendering/boxes'
import { PlaqueStand } from './Plaque'
import { timelineLayout } from './timeline-layout'
import type { ExhibitViewProps } from './types'

const PATH_WIDTH = 1.0
const BOARD_HEIGHT = 0.03
const GAP = 0.02
const GATE_HALF_SPAN = 0.62
const GATE_POST = 0.06
const SIGN_W = 0.42
const SIGN_H = 0.24
const SIGN_Y = 1.95
const ATLAS_COLS = 6
const CELL_W = 256
const CELL_H = 144

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ minX: x0, minY: y0, minZ: z0, maxX: x1, maxY: y1, maxZ: z1 })

/** Atlas liczb (wiek w latach — same cyfry, bez tekstu językowego). */
function drawAtlas(canvas: HTMLCanvasElement, ages: readonly number[]): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = MATERIAL_SPECS.plaque.color
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ages.forEach((age, i) => {
    const cx = (i % ATLAS_COLS) * CELL_W + CELL_W / 2
    const cy = Math.floor(i / ATLAS_COLS) * CELL_H + CELL_H / 2
    ctx.fillStyle = '#161615'
    ctx.font = `700 84px "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace`
    ctx.fillText(String(age), cx, cy - 6)
    ctx.fillStyle = '#A8844A'
    ctx.fillRect(cx - 28, cy + 46, 56, 4)
  })
}

/** Dwustronne tabliczki z liczbami (jedna siatka, UV z atlasu); patrzą wzdłuż osi (−X i +X). */
export function buildSignGeometry(xs: readonly number[], rows: number): BufferGeometry {
  const positions: number[] = [], normals: number[] = [], uvs: number[] = [], indices: number[] = []
  xs.forEach((x, i) => {
    const u0 = (i % ATLAS_COLS) / ATLAS_COLS, u1 = u0 + 1 / ATLAS_COLS
    const row = Math.floor(i / ATLAS_COLS)
    const v1 = 1 - row / rows, v0 = v1 - 1 / rows
    for (const side of [-1, 1] as const) {
      const base = positions.length / 3
      const nx = side, x0 = x + side * (GATE_POST / 2 + 0.002)
      
      const zl = side * (SIGN_W / 2), zr = -side * (SIGN_W / 2)
      const yb = SIGN_Y - SIGN_H / 2, yt = SIGN_Y + SIGN_H / 2
      positions.push(x0, yb, zl, x0, yb, zr, x0, yt, zr, x0, yt, zl)
      for (let k = 0; k < 4; k++) normals.push(nx, 0, 0)
      uvs.push(u0, v0, u1, v0, u1, v1, u0, v1)
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
  g.setIndex(indices)
  g.computeBoundingSphere()
  return g
}

/**
 * Oś życia do przejścia: deski po jednej na rok (ostatnia, niepełna, z mosiądzu), bramki ze stali z numerem wieku
 * co kilka lat i tabliczka na początku osi. Długość z `exhibit.size[0]`, liczba lat z `statistic.value` (dni).
 */
export function LifeTimelineView({ exhibit, label }: ExhibitViewProps) {
  const layout = useMemo(() => timelineLayout(exhibit), [exhibit])
  const half = PATH_WIDTH / 2

  const boards = useMemo(() => {
    const odd: Box[] = [], even: Box[] = [], now: Box[] = []
    for (const s of layout.segments) {
      const b = box(s.x0 + GAP / 2, 0, -half, Math.max(s.x0 + GAP / 2 + 0.01, s.x1 - GAP / 2), BOARD_HEIGHT, half)
      if (s.partial) now.push(b)
      else (s.year % 2 === 0 ? even : odd).push(b)
    }
    return { odd, even, now }
  }, [layout, half])

  const steel = useMemo(() => {
    const out: Box[] = []
    const x0 = -layout.length / 2, x1 = layout.length / 2
    out.push(box(x0, 0, -half - 0.06, x1, BOARD_HEIGHT + 0.01, -half - 0.03), box(x0, 0, half + 0.03, x1, BOARD_HEIGHT + 0.01, half + 0.06))
    for (const x of layout.signX) {
      out.push(
        box(x - GATE_POST / 2, 0, -GATE_HALF_SPAN - GATE_POST / 2, x + GATE_POST / 2, exhibit.size[1], -GATE_HALF_SPAN + GATE_POST / 2),
        box(x - GATE_POST / 2, 0, GATE_HALF_SPAN - GATE_POST / 2, x + GATE_POST / 2, exhibit.size[1], GATE_HALF_SPAN + GATE_POST / 2),
        box(x - GATE_POST / 2, exhibit.size[1] - GATE_POST, -GATE_HALF_SPAN, x + GATE_POST / 2, exhibit.size[1], GATE_HALF_SPAN),
        // Rdzeń tabliczki z liczbą i dwa cienkie wieszaki pod belką.
        box(x - 0.03, SIGN_Y - SIGN_H / 2, -SIGN_W / 2, x + 0.03, SIGN_Y + SIGN_H / 2, SIGN_W / 2),
        box(x - 0.006, SIGN_Y + SIGN_H / 2, -0.15, x + 0.006, exhibit.size[1] - GATE_POST, -0.144),
        box(x - 0.006, SIGN_Y + SIGN_H / 2, 0.144, x + 0.006, exhibit.size[1] - GATE_POST, 0.15),
      )
    }
    return out
  }, [layout, half, exhibit.size])
  const brassCaps = useMemo(
    () => layout.signX.flatMap(x => [
      box(x - 0.04, exhibit.size[1], -GATE_HALF_SPAN - 0.04, x + 0.04, exhibit.size[1] + 0.02, -GATE_HALF_SPAN + 0.04),
      box(x - 0.04, exhibit.size[1], GATE_HALF_SPAN - 0.04, x + 0.04, exhibit.size[1] + 0.02, GATE_HALF_SPAN + 0.04),
    ]),
    [layout, exhibit.size],
  )

  const rows = Math.max(1, Math.ceil(layout.signAges.length / ATLAS_COLS))
  const signs = useMemo(() => buildSignGeometry(layout.signX, rows), [layout.signX, rows])
  const atlas = useMemo(() => {
    if (typeof document === 'undefined') return undefined
    const canvas = document.createElement('canvas')
    canvas.width = ATLAS_COLS * CELL_W
    canvas.height = rows * CELL_H
    drawAtlas(canvas, layout.signAges)
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    t.minFilter = LinearMipmapLinearFilter
    return t
  }, [layout.signAges, rows])
  const signMaterial = useMemo(() => {
    const m = getMaterials().plaque.clone()
    m.side = DoubleSide
    return m
  }, [])
  useEffect(() => {
    if (!atlas) return
    signMaterial.map = atlas
    signMaterial.emissive.set('#ffffff')
    signMaterial.emissiveMap = atlas
    signMaterial.emissiveIntensity = 0.28
    signMaterial.needsUpdate = true
    // Czcionka z @fontsource może dojść po pierwszym rysunku — rysujemy ponownie.
    let cancelled = false
    if (document.fonts) {
      void document.fonts.load('700 84px "JetBrains Mono Variable"', '0123456789').then(() => {
        if (cancelled) return
        drawAtlas(atlas.image as HTMLCanvasElement, layout.signAges)
        atlas.needsUpdate = true
      }, () => undefined)
    }
    return () => { cancelled = true }
  }, [atlas, signMaterial, layout.signAges])
  useEffect(() => () => { signs.dispose() }, [signs])
  useEffect(() => () => { atlas?.dispose(); signMaterial.dispose() }, [atlas, signMaterial])

  return (
    <group>
      <MergedBoxes boxes={boards.odd} material="oak" />
      <MergedBoxes boxes={boards.even} material="plinthDark" />
      <MergedBoxes boxes={boards.now} material="brass" />
      <MergedBoxes boxes={steel} material="steel" castShadow />
      <MergedBoxes boxes={brassCaps} material="brass" />
      <mesh geometry={signs} material={signMaterial} />
      {label && <PlaqueStand label={label} position={[-layout.length / 2 - 0.6, 0, 0.0]} />}
    </group>
  )
}
