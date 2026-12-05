import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from 'three'
import type { Exhibit } from '../../../core/schema'

/** Tło tablicy (papier/tynk) i dwa tony kafli — pasy co 5 lat; ostatni (bieżący) dzień w mosiądzu. */
export const DAYS_PAPER = '#EEEAE3'
export const DAYS_TILE = ['#8C857A', '#6F695F'] as const
export const DAYS_TODAY = '#A8844A'

export interface DaysTextureLayout {
  /** Wymiary płótna (px) — proporcja jak tablica `frameW × frameH`. */
  readonly width: number
  readonly height: number
  readonly frameW: number
  readonly frameH: number
  /** Liczba narysowanych kafli = wszystkie dni (bez próbkowania co n-ty dzień jak w InstancedMesh). */
  readonly cells: number
  readonly pitchX: number
  readonly pitchY: number
}

/**
 * E3-21 (D-4): Ściana dni jako jedna tekstura (2 trójkąty, 1 DC) zamiast tysięcy białych kafli na tynku.
 * Każdy kafel = 1 dzień, wiersz = rok życia; ciemniejszy, ciepły szary na jasnym papierze — czytelny z 2,8 m,
 * bez emisji (nie prześwietla się w świetle reflektora).
 */
export function daysTextureLayout(exhibit: Exhibit, low: boolean): DaysTextureLayout {
  const params = exhibit.params?.type === 'wall-of-days' ? exhibit.params : undefined
  const rows = params?.rows ?? []
  const [w, h] = exhibit.size
  const frameW = w
  const frameH = Math.min(h, 2.8)
  const width = low ? 1024 : 2048
  const height = Math.max(64, Math.round((width * frameH) / Math.max(0.1, frameW)))
  const pxPerM = width / frameW
  const rowCount = Math.max(1, rows.length)
  const maxCols = Math.max(1, ...rows.map((row, i) =>
    row.cells + Number(i === rows.length - 1 && (params?.partialDay ?? 0) > 0),
  ))
  const pitchY = Math.min(0.06, (frameH - 0.3) / rowCount) * pxPerM
  const pitchX = ((frameW - 0.4) / maxCols) * pxPerM
  let cells = 0
  for (const r of rows) cells += r.cells
  return { width, height, frameW, frameH, cells, pitchX, pitchY }
}

/** Rysuje tablicę dni na kontekście 2D (testowalne bez WebGL). */
export function drawDays(ctx: CanvasRenderingContext2D, exhibit: Exhibit, layout: DaysTextureLayout): void {
  const params = exhibit.params?.type === 'wall-of-days' ? exhibit.params : undefined
  const rows = params?.rows ?? []
  const partial = params?.partialDay ?? 0
  const { width, height, pitchX, pitchY } = layout
  ctx.fillStyle = DAYS_PAPER
  ctx.fillRect(0, 0, width, height)
  const pxPerM = width / layout.frameW
  const x0 = 0.2 * pxPerM
  const blockH = rows.length * pitchY
  const y0 = Math.max(0.15 * pxPerM, height - 0.15 * pxPerM - blockH) // od dołu tablicy, jak dotąd (1. rok na górze)
  const cw = pitchX * 0.78
  const ch = pitchY * 0.78
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r]!
    ctx.fillStyle = DAYS_TILE[Math.floor(row.startAge / 5) % 2]!
    const y = y0 + r * pitchY
    for (let c = 0; c < row.cells; c++) {
      ctx.fillRect(x0 + c * pitchX, y, cw, ch)
    }
    if (r === rows.length - 1 && partial > 0) {
      ctx.fillStyle = DAYS_TODAY
      ctx.fillRect(x0 + row.cells * pitchX, y, cw * partial, ch)
    }
  }
}

export function createDaysTexture(exhibit: Exhibit, low: boolean): CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined
  const layout = daysTextureLayout(exhibit, low)
  const canvas = document.createElement('canvas')
  canvas.width = layout.width
  canvas.height = layout.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return undefined
  drawDays(ctx, exhibit, layout)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = low ? 2 : 8
  texture.minFilter = LinearMipmapLinearFilter
  return texture
}
