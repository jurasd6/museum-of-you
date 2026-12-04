import type { Exhibit } from '../../../core/schema'
import { capExhibitScale, objectKindFor, objectKinds, objectWallCount, objectWallScale } from '../definitions'
import type { ExhibitScale, ObjectKind } from '../definitions'
import { DESKTOP_INSTANCE_CAP } from './shared'

/** Stałe układu ściany przedmiotów (zgodne z miarami w `object-wall.ts` definicji: obrzeże 0,2 m, zatoka reszty 1,2 m). */
export const WALL_PADDING = 0.2
export const REMAINDER_BAY_WIDTH = 1.2
const BAY_MARGIN = 0.1
export const BOARD_THICKNESS = 0.05
export const SHELF_THICKNESS = 0.012
export const SHELF_DEPTH = 0.1

/** Geometrie, które stoją na półkach (reszta wisi na tablicy jak plakietki). */
const STANDING = new Set(['cup', 'teacup', 'glass', 'kilometre', 'token', 'hourglass', 'tablet'])
/** Do tylu sztuk reszta jest pokazana 1:1 (każda osobno); więcej → jeden model częściowy (patrz emainderMode). */
export const REMAINDER_INDIVIDUAL_MAX = 1500

export interface Shelf { readonly x0: number; readonly x1: number; readonly y: number }

export interface WallLayout {
  readonly geometry: string
  readonly kind: ObjectKind
  readonly scale: ExhibitScale
  readonly standing: boolean
  /** Pary (x, y) dołu każdego modelu głównej siatki, lokalnie, w kolejności kolumnami od lewej, od dołu. */
  readonly main: Float32Array
  /** Skala modeli w siatce głównej (1 = rozmiar rzeczywisty; < 1, gdy siatka musiała się zmieścić w panelu). */
  readonly mainScale: number
  /** Pary (x, y) modeli reszty (patrz `remainderMode`). */
  readonly remainder: Float32Array
  readonly remainderScale: number
  /** `individual`: każda sztuka reszty osobno 1:1 (skala może być < 1, by się zmieściły); `partial`: jeden model o objętości `remainder / unitsPerModel` pełnego modelu. */
  readonly remainderMode: 'none' | 'individual' | 'partial'
  readonly shelves: readonly Shelf[]
  /** Poziom osi Z półki/tablicy, na której stoją modele. */
  readonly itemZ: number
  readonly rows: number
  readonly cols: number
}

/** Pitch (moduł siatki) dla geometrii; nieznana geometria → pitch rodzaju wynikającego ze statystyki. */
function kindFor(exhibit: Exhibit): ObjectKind {
  const byGeometry = Object.values(objectKinds).find(k => k.geometry === exhibit.geometry)
  return byGeometry ?? objectKindFor(exhibit.statistic.id)
}

/** Skala z layoutu; gdy jej brak (obcy layout), wyliczona ze statystyki tymi samymi progami co generator. */
export function scaleOf(exhibit: Exhibit): ExhibitScale {
  return exhibit.scale ?? objectWallScale(objectWallCount(exhibit.statistic))
}

/** Najmniejsza skala ≤ 1, przy której `count` modeli mieści się w polu `width` × `height`. */
export function fitScale(count: number, width: number, height: number, pitch: readonly [number, number]): number {
  let s = 1
  for (let i = 0; i < 400; i++) {
    const cols = Math.floor(width / (pitch[0] * s) + 1e-9), rows = Math.floor(height / (pitch[1] * s) + 1e-9)
    if (cols >= 1 && rows >= 1 && cols * rows >= count) return s
    s *= 0.92
  }
  return s
}

export function objectWallLayout(exhibit: Exhibit, maxInstances: number = DESKTOP_INSTANCE_CAP): WallLayout {
  const kind = kindFor(exhibit)
  const scale = capExhibitScale(scaleOf(exhibit), maxInstances)
  const [w, h, d] = exhibit.size
  const [pw, ph] = kind.pitch
  const standing = STANDING.has(kind.geometry)
  const hasBay = scale.remainder > 0
  const bay = hasBay ? REMAINDER_BAY_WIDTH : 0
  const availW = Math.max(pw, w - 2 * WALL_PADDING - bay)
  const availH = Math.max(ph, h - 2 * WALL_PADDING)
  const full = scale.fullModels

  const rows = Math.max(1, Math.floor(availH / ph + 1e-6))
  const cols = Math.max(1, Math.ceil(full / rows))
  const mainScale = Math.min(1, availW / (cols * pw))
  const cellW = pw * mainScale, cellH = ph * mainScale
  const gridW = cols * cellW
  const gridLeft = -w / 2 + WALL_PADDING + (availW - gridW) / 2

  const main = new Float32Array(full * 2)
  for (let k = 0; k < full; k++) {
    const col = Math.floor(k / rows), row = k % rows
    main[2 * k] = gridLeft + (col + 0.5) * cellW
    main[2 * k + 1] = WALL_PADDING + row * cellH + (standing ? SHELF_THICKNESS : 0)
  }

  const shelves: Shelf[] = []
  if (standing && full > 0) {
    const usedRows = Math.min(rows, full)
    for (let row = 0; row < usedRows; row++) shelves.push({ x0: gridLeft, x1: gridLeft + gridW, y: WALL_PADDING + row * cellH })
  }

  let remainder = new Float32Array(0)
  let remainderScale = 1
  let remainderMode: WallLayout['remainderMode'] = 'none'
  if (hasBay) {
    const bw = bay - 2 * BAY_MARGIN
    const bayLeft = w / 2 - WALL_PADDING - bay + BAY_MARGIN
    if (scale.remainder <= REMAINDER_INDIVIDUAL_MAX) {
      remainderMode = 'individual'
      remainderScale = fitScale(scale.remainder, bw, availH, kind.pitch)
      const rcw = pw * remainderScale, rch = ph * remainderScale
      const rrows = Math.max(1, Math.floor(availH / rch + 1e-9))
      remainder = new Float32Array(scale.remainder * 2)
      for (let k = 0; k < scale.remainder; k++) {
        const col = Math.floor(k / rrows), row = k % rrows
        remainder[2 * k] = bayLeft + (col + 0.5) * rcw
        remainder[2 * k + 1] = WALL_PADDING + row * rch + (standing ? SHELF_THICKNESS : 0)
      }
      if (standing) {
        const usedRows = Math.min(rrows, scale.remainder)
        const usedCols = Math.ceil(scale.remainder / rrows)
        for (let row = 0; row < usedRows; row++) shelves.push({ x0: bayLeft, x1: bayLeft + usedCols * rcw, y: WALL_PADDING + row * rch })
      }
    } else {
      remainderMode = 'partial'
      remainderScale = Math.cbrt(scale.remainder / scale.unitsPerModel)
      remainder = new Float32Array([bayLeft + bw / 2, WALL_PADDING + (standing ? SHELF_THICKNESS : 0)])
      if (standing) shelves.push({ x0: bayLeft, x1: bayLeft + bw, y: WALL_PADDING })
    }
  }

  return {
    geometry: kind.geometry, kind, scale, standing, main, mainScale, remainder, remainderScale, remainderMode, shelves,
    itemZ: -d / 2 + BOARD_THICKNESS + SHELF_DEPTH / 2, rows, cols,
  }
}
