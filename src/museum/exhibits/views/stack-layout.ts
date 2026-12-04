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
