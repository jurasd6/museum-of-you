import type { Exhibit, Statistic } from '../../../core/schema'
import { objectKindFor, objectKinds, objectWallScale, representedCount } from '../definitions'
import { DESKTOP_INSTANCE_CAP, LOW_INSTANCE_CAP } from './shared'
import { SCALE_HERO_PEDESTAL } from '../../layout/installations'

function normalizeStatId(id: string): string {
  return id.replace(/\.year-total$/, '.total')
}

/**
 * Geometria matrycy / Hero dla aktywnego kandydata (F-15).
 * Nie dziedziczy `exhibit.geometry` z kawy — steps i nieznane nawyki nie stają się kubkami.
 */
export function scaleGeometryFor(statisticId: string): string {
  const id = normalizeStatId(statisticId)
  if (id in objectKinds) return objectKinds[id]!.geometry
  return objectKindFor(statisticId).geometry
}

export interface ScaleRoomCandidate {
  readonly activity: string
  readonly statistic: Statistic
  readonly scaleStory: readonly Statistic[]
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
  readonly activity: string
  readonly candidates: readonly ScaleRoomCandidate[]
  readonly candidateIndex: number
  readonly cols: number
  readonly rows: number
}

const HOUR_ACTIVITIES = new Set(['screen', 'music', 'sleep', 'work-study', 'movement'])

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

/**
 * Matryca Scale Room + cokół Hero 9,5 m przed środkiem (installations-mvp §3.15).
 * Mobile/Low: cap 1000 instancji. `candidateIndex` wybiera aktywny nawyk.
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

  const [w, h, d] = exhibit.size
  const cols = Math.max(1, Math.ceil(Math.cbrt(full) * 1.6))
  const rows = Math.max(1, Math.ceil(Math.sqrt(full / cols)))
  const depthLayers = Math.max(1, Math.ceil(full / (cols * rows)))
  const pitchX = w / (cols + 0.5)
  const pitchY = h / (rows + 0.5)
  const pitchZ = d / (depthLayers + 0.5)

  const positions = new Float32Array(full * 3)
  const rowNorm = new Float32Array(full)
  for (let i = 0; i < full; i++) {
    const col = i % cols
    const row = Math.floor(i / cols) % rows
    const layer = Math.floor(i / (cols * rows))
    positions[3 * i] = -w / 2 + pitchX * (col + 0.5)
    positions[3 * i + 1] = pitchY * (row + 0.5)
    positions[3 * i + 2] = -d / 2 + pitchZ * (layer + 0.5)
    rowNorm[i] = rows <= 1 ? 0 : row / (rows - 1)
  }

  return {
    geometry: isHour ? 'hour-block' : scaleGeometryFor(statistic.id),
    positions,
    rowNorm,
    count: full,
    unitsPerModel: units,
    materialHint: isHour ? 'hour-block' : 'object',
    heroZ: SCALE_HERO_PEDESTAL.distance,
    heroSize: SCALE_HERO_PEDESTAL.size,
    activity,
    candidates,
    candidateIndex: index,
    cols,
    rows,
  }
}
