import type { Exhibit, Statistic } from '../../../core/schema'
import { objectKindFor, objectKinds, objectWallScale, representedCount } from '../definitions'
import { DESKTOP_INSTANCE_CAP, LOW_INSTANCE_CAP } from './shared'
import { SCALE_HERO_PEDESTAL } from '../../layout/installations'
import { geometryForHabit } from './habit-geometry'

export interface ScaleRoomCandidate {
  readonly activity: string
  readonly statistic: Statistic
  readonly scaleStory: readonly Statistic[]
}

export interface ScaleShelf {
  readonly x0: number
  readonly x1: number
  readonly y: number
}

export interface ScaleRoomLayout {
  readonly geometry: string
  readonly positions: Float32Array
  /** Norma wiersza 0…1 dla fali przemiany (per instancja). */
  readonly rowNorm: Float32Array
  readonly count: number
  readonly unitsPerModel: number
  readonly materialHint: 'object' | 'hour-block'
  readonly heroZ: number
  readonly heroSize: number
  /** Wysokość cokołu Hero (m) — audyt §4: 1,00. */
  readonly heroPlinthHeight: number
  readonly activity: string
  readonly candidates: readonly ScaleRoomCandidate[]
  readonly candidateIndex: number
  readonly cols: number
  readonly rows: number
  /** Listwy półek (oak) na ścianie instalacji. */
  readonly shelves: readonly ScaleShelf[]
  /** Głębokość listwy półki (m). */
  readonly shelfDepth: number
  readonly shelfThickness: number
  /** Obrys stelaża: szer. × wys. × głęb. (m). */
  readonly frame: { readonly width: number; readonly height: number; readonly depth: number }
  /** Zatoka reszty (szerokość) — 0 gdy brak. */
  readonly remainderBayWidth: number
  /** Z frontu półek (lokalne Z). */
  readonly faceZ: number
  /** E3-12: skala instancji = skala siatki (przedmiot nie wychodzi poza swoją komórkę ani głębokość półki). */
  readonly itemScale: number
}

const HOUR_ACTIVITIES = new Set(['screen', 'music', 'sleep', 'work-study', 'movement'])

/** Spec audyt §4 / object-wall §371. */
export const SCALE_SHELF_DEPTH = 0.28
export const SCALE_SHELF_THICKNESS = 0.02
export const SCALE_FRAME_DEPTH = 0.45
export const SCALE_FRAME_HEIGHT = 4.0
export const SCALE_REMAINDER_BAY = 1.2
export const SCALE_WALL_PADDING = 0.16
export const SCALE_HERO_PLINTH_HEIGHT = 1.0

function normalizeStatId(id: string): string {
  return id.replace(/\.year-total$/, '.total')
}

/**
 * Geometria matrycy / Hero dla aktywnego kandydata (E3-03 / F-15).
 * Nie dziedziczy `exhibit.geometry` z kawy — steps i nieznane nawyki nie stają się kubkami.
 */
export function scaleGeometryFor(statisticId: string, activity?: string): string {
  const id = normalizeStatId(statisticId)
  if (id in objectKinds) return objectKinds[id]!.geometry
  if (activity) return geometryForHabit(activity)
  return objectKindFor(statisticId).geometry
}

export function scaleRoomCandidates(exhibit: Exhibit): readonly ScaleRoomCandidate[] {
  const params = exhibit.params?.type === 'scale-room' ? exhibit.params : undefined
  if (params?.candidates?.length) {
    return params.candidates.map(c => ({
      activity: c.activity,
      statistic: c.statistic,
      scaleStory: c.scaleStory,
    }))
  }
  return [{
    activity: exhibit.statistic.id.split('.')[0] ?? 'coffee',
    statistic: exhibit.statistic,
    scaleStory: [exhibit.statistic],
  }]
}

/** Głębokość modelu wzdłuż Z (m) — ogranicza powiększenie do głębokości półki. */
const ITEM_DEPTH: Readonly<Record<string, number>> = {
  cup: 0.082, teacup: 0.132, glass: 0.076, page: 0.004, step: 0.017, token: 0.056, hourglass: 0.064,
  tablet: 0.012, pizza: 0.018, kilometre: 0.055,
}

function pitchFor(geometry: string, isHour: boolean): readonly [number, number] {
  if (isHour || geometry === 'hourglass' || geometry === 'hour-block') return [0.14, 0.16]
  if (geometry === 'tablet') return [0.14, 0.2]
  if (geometry === 'page') return [0.085, 0.12]
  if (geometry === 'step') return [0.09, 0.14]
  if (geometry === 'token') return [0.09, 0.09]
  return [0.1, 0.12]
}

/**
 * Scale Room jako ściana półek galeryjnych (audyt E3-03 §4 / installations-mvp §371).
 * Instancje na listwach oak — bez siatki 3D w pustce. Mobile/Low: cap 1000.
 */
export function scaleRoomLayout(exhibit: Exhibit, low = true, candidateIndex = 0): ScaleRoomLayout {
  const candidates = scaleRoomCandidates(exhibit)
  const index = Math.min(candidates.length - 1, Math.max(0, candidateIndex))
  const candidate = candidates[index]!
  const statistic = candidate.statistic
  const activity = candidate.activity
  const isHour = HOUR_ACTIVITIES.has(activity) || statistic.unit === 'hour'
  const countValue = representedCount(statistic.value)
  let units = isHour
    ? (countValue > 50_000 ? 500 : 100)
    : (objectWallScale(countValue).unitsPerModel)
  let full = Math.floor(countValue / units)
  // §6 / §3.15: Low object ≤1000, Low hours ≤500; Med/High object ≤2000, hours ≤1000.
  const cap = low
    ? (isHour ? Math.min(500, LOW_INSTANCE_CAP) : LOW_INSTANCE_CAP)
    : (isHour ? Math.min(1000, DESKTOP_INSTANCE_CAP) : DESKTOP_INSTANCE_CAP)
  while (full > cap) {
    units *= 10
    full = Math.floor(countValue / units)
  }
  full = Math.min(cap, Math.max(0, full))

  const [w, , d] = exhibit.size
  const frameW = Math.min(12, w)
  const frameH = SCALE_FRAME_HEIGHT
  const frameDepth = SCALE_FRAME_DEPTH
  const backZ = -d / 2
  const faceZ = backZ + frameDepth
  const geometry = isHour ? 'hourglass' : scaleGeometryFor(statistic.id, activity)
  const materialHint: ScaleRoomLayout['materialHint'] = isHour ? 'hour-block' : 'object'
  const [pw0, ph0] = pitchFor(geometry, isHour)

  const hasBay = full > 0 && countValue % units !== 0 && units > 1
  const bay = hasBay ? SCALE_REMAINDER_BAY : 0
  const availW = Math.max(pw0, frameW - 2 * SCALE_WALL_PADDING - bay)
  const availH = Math.max(ph0, frameH - 2 * SCALE_WALL_PADDING)
  // E3-12: przedmioty powiększone do wypełnienia ściany (czytelne z 7–12 m), ilość bez zmian;
  // limit: głębokość półki i 3× rozmiar rzeczywisty.
  const fill = Math.sqrt((availW * availH) / (Math.max(1, full) * pw0 * ph0)) * 0.92
  const depthCap = (SCALE_SHELF_DEPTH * 0.92) / (ITEM_DEPTH[geometry] ?? 0.1)
  const fitScale = Math.max(1, Math.min(3, depthCap, fill))
  const pw = pw0 * fitScale
  const ph = ph0 * fitScale


  const rows = Math.max(1, Math.min(Math.floor(availH / ph + 1e-6), Math.max(1, Math.ceil(Math.sqrt(full * pw / ph)))))
  const cols = Math.max(1, Math.ceil(full / rows))
  const mainScale = Math.min(1, availW / (cols * pw))
  const cellW = pw * mainScale
  const cellH = ph * mainScale
  const gridW = cols * cellW
  const gridLeft = -frameW / 2 + SCALE_WALL_PADDING + (availW - gridW) / 2

  const positions = new Float32Array(full * 3)
  const rowNorm = new Float32Array(full)
  const shelves: ScaleShelf[] = []
  const usedRows = Math.min(rows, full)
  for (let row = 0; row < usedRows; row++) {
    shelves.push({
      x0: gridLeft,
      x1: gridLeft + gridW,
      y: SCALE_WALL_PADDING + row * cellH,
    })
  }
  if (bay > 0) {
    const bayLeft = frameW / 2 - SCALE_WALL_PADDING - bay
    shelves.push({
      x0: bayLeft,
      x1: bayLeft + bay - 0.08,
      y: SCALE_WALL_PADDING,
    })
  }

  const itemZ = faceZ + SCALE_SHELF_DEPTH * 0.45
  for (let i = 0; i < full; i++) {
    const col = Math.floor(i / rows)
    const row = i % rows
    positions[3 * i] = gridLeft + (col + 0.5) * cellW
    positions[3 * i + 1] = SCALE_WALL_PADDING + row * cellH + SCALE_SHELF_THICKNESS
    positions[3 * i + 2] = itemZ
    rowNorm[i] = rows <= 1 ? 0 : row / (rows - 1)
  }

  return {
    geometry,
    positions,
    rowNorm,
    count: full,
    unitsPerModel: units,
    materialHint,
    heroZ: SCALE_HERO_PEDESTAL.distance,
    heroSize: SCALE_HERO_PEDESTAL.size,
    heroPlinthHeight: SCALE_HERO_PLINTH_HEIGHT,
    activity,
    candidates,
    candidateIndex: index,
    cols,
    rows,
    shelves,
    shelfDepth: SCALE_SHELF_DEPTH,
    shelfThickness: SCALE_SHELF_THICKNESS,
    frame: { width: frameW, height: frameH, depth: frameDepth },
    remainderBayWidth: bay,
    faceZ,
    itemScale: fitScale * mainScale,
  }
}
