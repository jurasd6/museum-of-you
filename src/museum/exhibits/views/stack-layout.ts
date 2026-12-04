import type { Exhibit } from '../../../core/schema'
import { objectKindFor, objectWallCount, objectWallScale } from '../definitions'

export interface ObjectStackLayout {
  readonly geometry: string
  readonly fullModels: number
  readonly unitsPerModel: number
  readonly remainder: number
  readonly arrangement: 'line' | 'stack' | 'volume'
  /** Pozycje XYZ warstw / bloków na platformie. */
  readonly positions: Float32Array
  readonly blockH: number
  readonly blockW: number
  readonly blockD: number
}

/** Arkusz w stosie: ~A4 (0,30 × 0,21 m), grubość 8 mm — zwarte pryzmy zamiast wiszących kartek (E3-08). */
export const REAM_SHEET = { w: 0.3, h: 0.008, d: 0.21 } as const
const REAM_MAX_LAYERS = 24

function pageReams(
  geometry: string,
  fullModels: number,
  scale: { readonly unitsPerModel: number; readonly remainder: number },
  arrangement: ObjectStackLayout['arrangement'],
  usableH: number,
): ObjectStackLayout {
  const layersMax = Math.max(1, Math.min(REAM_MAX_LAYERS, Math.floor(usableH / REAM_SHEET.h)))
  const piles = Math.max(1, Math.ceil(fullModels / layersMax))
  const cols = Math.max(1, Math.ceil(Math.sqrt(piles)))
  const rows = Math.ceil(piles / cols)
  const pitchX = Math.min(0.34, 2.0 / cols)
  const pitchZ = Math.min(0.26, 2.0 / rows)
  const positions = new Float32Array(fullModels * 3)
  for (let i = 0; i < fullModels; i++) {
    const pile = i % piles
    const layer = Math.floor(i / piles)
    const col = pile % cols
    const row = Math.floor(pile / cols)
    positions[3 * i] = (col - (cols - 1) / 2) * pitchX
    positions[3 * i + 1] = 0.25 + REAM_SHEET.h * (layer + 0.5)
    positions[3 * i + 2] = (row - (rows - 1) / 2) * pitchZ
  }
  return {
    geometry, fullModels, unitsPerModel: scale.unitsPerModel, remainder: scale.remainder, arrangement,
    positions, blockW: Math.min(REAM_SHEET.w, pitchX * 0.92), blockH: REAM_SHEET.h, blockD: Math.min(REAM_SHEET.d, pitchZ * 0.92),
  }
}

/**
 * Układ stosu na platformie 2,4×2,4 m (installations-mvp §3.2). Max 800 instancji.
 */
export function objectStackLayout(exhibit: Exhibit): ObjectStackLayout {
  const arrangement = exhibit.params?.type === 'object-stack' ? exhibit.params.arrangement : 'stack'
  const geometry = exhibit.geometry || objectKindFor(exhibit.statistic.id).geometry
  const scale = exhibit.scale ?? objectWallScale(objectWallCount(exhibit.statistic))
  const fullModels = Math.min(800, Math.max(0, scale.fullModels))
  const [, h] = exhibit.size
  const usableH = Math.max(0.4, h - 0.25)

  if (geometry === 'page' && arrangement !== 'line') return pageReams(geometry, fullModels, scale, arrangement, usableH)

  const gridCols = arrangement === 'line'
    ? Math.min(12, Math.max(1, fullModels))
    : arrangement === 'volume'
      ? Math.max(1, Math.ceil(Math.cbrt(fullModels)))
      : Math.max(1, Math.ceil(Math.sqrt(fullModels)))
  const gridDepth = arrangement === 'volume'
    ? gridCols
    : arrangement === 'line'
      ? 1
      : 1
  const gridRows = arrangement === 'volume'
    ? Math.max(1, Math.ceil(fullModels / (gridCols * gridDepth)))
    : arrangement === 'line'
      ? 1
      : Math.max(1, Math.ceil(fullModels / gridCols))

  const pitchX = 2.0 / Math.max(1, gridCols)
  const pitchZ = 2.0 / Math.max(1, gridDepth)
  const blockW = Math.min(0.42, pitchX * 0.85)
  const blockD = Math.min(0.42, pitchZ * 0.85)
  const blockH = Math.min(0.35, usableH / Math.max(1, gridRows))

  const positions = new Float32Array(fullModels * 3)
  for (let i = 0; i < fullModels; i++) {
    let x: number
    let y: number
    let z: number
    if (arrangement === 'line') {
      x = -1 + pitchX * (i + 0.5)
      y = 0.25 + blockH / 2
      z = 0
    } else if (arrangement === 'volume') {
      const layer = Math.floor(i / (gridCols * gridDepth))
      const rem = i % (gridCols * gridDepth)
      const col = rem % gridCols
      const depth = Math.floor(rem / gridCols)
      x = -1 + pitchX * (col + 0.5)
      y = 0.25 + blockH * (layer + 0.5)
      z = -1 + pitchZ * (depth + 0.5)
    } else {
      const col = i % gridCols
      const row = Math.floor(i / gridCols)
      x = -1 + pitchX * (col + 0.5)
      y = 0.25 + blockH * (row + 0.5)
      z = ((row % 2) - 0.5) * 0.15
    }
    positions[3 * i] = x
    positions[3 * i + 1] = y
    positions[3 * i + 2] = z
  }

  return {
    geometry,
    fullModels,
    unitsPerModel: scale.unitsPerModel,
    remainder: scale.remainder,
    arrangement,
    positions,
    blockH,
    blockW,
    blockD,
  }
}
