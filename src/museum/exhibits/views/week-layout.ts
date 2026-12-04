import type { Exhibit } from '../../../core/schema'
import { activityHex } from './shared'

/** E3-15: bloki (wys. 0,14) leżą na blacie stołu (0,85), warstwy na sobie — wcześniej wisiały 0,1–0,2 m nad blatem. */
export const WEEK_TABLE_TOP = 0.85
const WEEK_BLOCK_Y0 = WEEK_TABLE_TOP + 0.07
const WEEK_LAYER_STEP = 0.15

export interface Week168Layout {
  readonly positions: Float32Array
  readonly colors: Float32Array
  readonly count: number
  readonly layered: boolean
  readonly exceedsWeek: boolean
}

const FALLBACK = [
  { activity: 'sleep', hoursPerWeek: 56 },
  { activity: 'work-study', hoursPerWeek: 40 },
  { activity: 'screen', hoursPerWeek: 21 },
]

/**
 * Siatka 7×24 lub warstwy nakładające (installations-mvp §3.7).
 */
export function week168Layout(exhibit: Exhibit): Week168Layout {
  const params = exhibit.params?.type === 'week-168' ? exhibit.params : undefined
  const activities = params?.activities?.length ? params.activities : FALLBACK.map(a => ({ ...a, kind: 'estimate' as const }))
  const additive = params?.additive ?? true
  const exceedsWeek = params?.exceedsWeek ?? false
  const layered = !additive || exceedsWeek

  if (!layered) {
    const slots = new Array<string | null>(168).fill(null)
    let cursor = 0
    for (const a of activities) {
      const hours = Math.min(168 - cursor, Math.max(0, Math.round(a.hoursPerWeek)))
      for (let i = 0; i < hours && cursor < 168; i++, cursor++) slots[cursor] = a.activity
    }
    let count = 0
    for (const s of slots) if (s) count++
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    let w = 0
    for (let i = 0; i < 168; i++) {
      const act = slots[i]
      if (!act) continue
      const day = i % 7
      const hour = Math.floor(i / 7)
      positions[3 * w] = -1.2 + day * 0.34
      positions[3 * w + 1] = WEEK_BLOCK_Y0
      positions[3 * w + 2] = -1.0 + hour * 0.08
      const hex = activityHex(act)
      const r = parseInt(hex.slice(1, 3), 16) / 255
      const g = parseInt(hex.slice(3, 5), 16) / 255
      const b = parseInt(hex.slice(5, 7), 16) / 255
      colors[3 * w] = r
      colors[3 * w + 1] = g
      colors[3 * w + 2] = b
      w++
    }
    return { positions, colors, count: w, layered: false, exceedsWeek }
  }

  const count = activities.reduce((n, a) => n + Math.min(168, Math.max(0, Math.round(a.hoursPerWeek))), 0)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  let w = 0
  activities.forEach((a, layer) => {
    const hours = Math.min(168, Math.max(0, Math.round(a.hoursPerWeek)))
    const hex = activityHex(a.activity)
    const r = parseInt(hex.slice(1, 3), 16) / 255
    const g = parseInt(hex.slice(3, 5), 16) / 255
    const b = parseInt(hex.slice(5, 7), 16) / 255
    for (let i = 0; i < hours; i++) {
      const day = i % 7
      const hour = Math.floor(i / 7) % 24
      positions[3 * w] = -1.2 + day * 0.34
      positions[3 * w + 1] = WEEK_BLOCK_Y0 + WEEK_LAYER_STEP * layer
      positions[3 * w + 2] = -1.0 + hour * 0.08
      colors[3 * w] = r
      colors[3 * w + 1] = g
      colors[3 * w + 2] = b
      w++
    }
  })
  return { positions: positions.subarray(0, w * 3), colors: colors.subarray(0, w * 3), count: w, layered: true, exceedsWeek }
}
