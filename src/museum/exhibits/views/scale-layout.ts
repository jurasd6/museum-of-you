import type { Exhibit } from '../../../core/schema'
import { objectKindFor, objectWallScale, representedCount } from '../definitions'
import { DESKTOP_INSTANCE_CAP, LOW_INSTANCE_CAP } from './shared'
import { SCALE_HERO_PEDESTAL } from '../../layout/installations'

export interface ScaleRoomLayout {
  readonly geometry: string
  readonly positions: Float32Array
  readonly count: number
  readonly unitsPerModel: number
  readonly materialHint: 'object' | 'hour-block'
  readonly heroZ: number
  readonly heroSize: number
  readonly activity: string
}

const HOUR_ACTIVITIES = new Set(['screen', 'music', 'sleep', 'work-study', 'movement'])

/**
 * Matryca Scale Room + cokół Hero 9,5 m przed środkiem (installations-mvp §3.15).
 * Mobile/Low: cap 1000 instancji.
 */
export function scaleRoomLayout(exhibit: Exhibit, low = true): ScaleRoomLayout {
  const params = exhibit.params?.type === 'scale-room' ? exhibit.params : undefined
  const candidate = params?.candidates?.[0]
  const statistic = candidate?.statistic ?? exhibit.statistic
  const activity = candidate?.activity ?? statistic.id.split('.')[0] ?? 'coffee'
  const isHour = HOUR_ACTIVITIES.has(activity) || statistic.unit === 'hour'
  const countValue = representedCount(statistic.value)
  let units = isHour
    ? (countValue > 50_000 ? 500 : 100)
    : (objectWallScale(countValue).unitsPerModel)
  let full = Math.floor(countValue / units)
  const cap = low ? LOW_INSTANCE_CAP : DESKTOP_INSTANCE_CAP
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
  for (let i = 0; i < full; i++) {
    const col = i % cols
    const row = Math.floor(i / cols) % rows
    const layer = Math.floor(i / (cols * rows))
    positions[3 * i] = -w / 2 + pitchX * (col + 0.5)
    positions[3 * i + 1] = pitchY * (row + 0.5)
    positions[3 * i + 2] = -d / 2 + pitchZ * (layer + 0.5)
  }

  return {
    geometry: isHour ? 'hour-block' : (exhibit.geometry || objectKindFor(statistic.id).geometry),
    positions,
    count: full,
    unitsPerModel: units,
    materialHint: isHour ? 'hour-block' : 'object',
    heroZ: SCALE_HERO_PEDESTAL.distance,
    heroSize: SCALE_HERO_PEDESTAL.size,
    activity,
  }
}
