import type { Exhibit } from '../../../core/schema'
import { LOW_INSTANCE_CAP } from './shared'

export interface WallOfDaysLayout {
  readonly cellCount: number
  readonly positions: Float32Array
  readonly colors: Float32Array
  readonly cellSize: number
  readonly usePlanes: boolean
  readonly frameW: number
  readonly frameH: number
}

/**
 * Matryca kafelków: 1 wiersz = 1 rok (installations-mvp §3.6).
 * Low: PlaneGeometry + cap przy bardzo dużych profilach przez próbkowanie.
 */
export function wallOfDaysLayout(exhibit: Exhibit, low = true): WallOfDaysLayout {
  const params = exhibit.params?.type === 'wall-of-days' ? exhibit.params : undefined
  const rows = params?.rows ?? []
  const partial = params?.partialDay ?? 0
  const [w, h] = exhibit.size
  const frameW = w
  const frameH = Math.min(h, 2.8)
  const rowCount = Math.max(1, rows.length)
  const maxCols = Math.max(1, ...rows.map(r => r.cells), 1)
  const cellPitchY = Math.min(0.045, (frameH - 0.2) / rowCount)
  const cellPitchX = Math.min(0.022, (frameW - 0.4) / maxCols)
  const cellSize = Math.min(cellPitchX, cellPitchY) * 0.82

  let total = 0
  for (const row of rows) total += row.cells
  const usePlanes = low || total > 12_000
  const stride = total > LOW_INSTANCE_CAP * 2 ? Math.ceil(total / LOW_INSTANCE_CAP) : 1
  const cellCount = Math.ceil(total / stride)

  const positions = new Float32Array(cellCount * 3)
  const colors = new Float32Array(cellCount * 3)
  let write = 0
  let seen = 0
  const originX = -frameW / 2 + 0.2 + cellPitchX / 2
  const originY = 0.1 + cellPitchY / 2

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r]!
    const decade = Math.floor(row.startAge / 5) % 2 === 1
    const base = decade ? [0.84, 0.82, 0.78] : [0.93, 0.92, 0.90]
    for (let c = 0; c < row.cells; c++) {
      const isLast = r === rows.length - 1 && c === row.cells - 1 && partial > 0
      if (seen % stride === 0 && write < cellCount) {
        const scaleX = isLast ? Math.max(0.15, partial) : 1
        positions[3 * write] = originX + c * cellPitchX
        positions[3 * write + 1] = originY + (rowCount - 1 - r) * cellPitchY
        positions[3 * write + 2] = usePlanes ? 0.01 : 0.02
        if (isLast) {
          colors[3 * write] = 0.66
          colors[3 * write + 1] = 0.52
          colors[3 * write + 2] = 0.29
          positions[3 * write] = (positions[3 * write] ?? 0) + (cellPitchX * (1 - scaleX)) / 2
        } else {
          colors[3 * write] = base[0]!
          colors[3 * write + 1] = base[1]!
          colors[3 * write + 2] = base[2]!
        }
        write++
      }
      seen++
    }
  }

  return { cellCount: write, positions: positions.subarray(0, write * 3), colors: colors.subarray(0, write * 3), cellSize, usePlanes, frameW, frameH }
}
