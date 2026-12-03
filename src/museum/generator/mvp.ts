import type { z } from 'zod'
import type { InterestSchema, LifeStatistics, MvpInputsSchema, ProfileInput, SculptureParametersSchema } from '../../core/schema'
import { DAYS_PER_YEAR, hourglass, lifeTimeline, typicalWeek, wallOfDays } from '../../statistics'
import { round4 } from '../layout'
import { createRandom } from './random'

export type MvpInputs = z.infer<typeof MvpInputsSchema>
export type SculptureParameters = z.infer<typeof SculptureParametersSchema>
type Interest = z.infer<typeof InterestSchema>

const SCULPTURE_SHARES = ['sleep', 'work-study', 'screen', 'movement'] as const
const clamp = (lo: number, hi: number, v: number) => Math.min(hi, Math.max(lo, v))

/**
 * Parametry rzeźby atrium (art direction §5, installations-mvp §3.4): wysokość i liczba warstw z lat życia
 * (brak wieku → 2,6 m i 4 warstwy), udziały z dziennych stawek godzin (wagi wizualne, nie bilans doby),
 * akcenty z zainteresowań, skręt ±12°…45° deterministycznie z seeda i liczby zainteresowań.
 */
export function sculptureParameters(statistics: LifeStatistics, seed: number, interests: readonly Interest[] = []): SculptureParameters {
  const days = statistics.values.find(s => s.id === 'life.days' && s.unit === 'day' && Number.isFinite(s.value))
  const years = days ? days.value / DAYS_PER_YEAR : undefined
  const timeShares: SculptureParameters['timeShares'] = {}
  for (const activity of SCULPTURE_SHARES) {
    const rate = statistics.values.find(s => s.id === `${activity}.rate` && s.unit === 'hour')
    if (rate && Number.isFinite(rate.value) && rate.value >= 0) timeShares[activity] = round4(clamp(0, 1, rate.value / 24))
  }
  const random = createRandom((seed ^ 0x5c0179e5 ^ (interests.length * 0x9e3779b1)) >>> 0)
  const sign = random() < 0.5 ? -1 : 1
  const twist = sign * (12 + 33 * random()) * Math.PI / 180
  return {
    height: years === undefined ? 2.6 : round4(clamp(2.2, 4.8, 2.2 + 2.6 * Math.min(years, 100) / 100)),
    elements: years === undefined ? 4 : clamp(4, 8, 4 + Math.floor(years / 20)),
    timeShares, accents: [...interests].slice(0, 5), twist: round4(twist),
  }
}

/**
 * Projekcje profilu dla generatora MVP (`config.mvp`, ARCHITECTURE §5) — wyłącznie w sesji prywatnej.
 * Pola bez danych (np. brak wieku) są pomijane; tablice ponad limit schematu też (instalacja nie powstaje).
 */
export function buildMvpInputs(profile: ProfileInput, statistics: LifeStatistics, seed: number): MvpInputs {
  const out: MvpInputs = { sculpture: sculptureParameters(statistics, seed, profile.interests ?? []) }
  const timeline = lifeTimeline(profile)
  if (timeline && timeline.segments.length <= 130 && timeline.segments.every(s => s.activities.length <= 64) && timeline.unknownStart.length <= 256) {
    out.timeline = { type: 'life-timeline', segments: timeline.segments, unknownStart: timeline.unknownStart }
  }
  const days = wallOfDays(profile, statistics)
  if (days && days.rows.length <= 130) out.days = { type: 'wall-of-days', rows: days.rows, partialDay: days.partialDay }
  const week = typicalWeek(profile, statistics)
  if (week.activities.length <= 256) {
    out.week = {
      type: 'week-168', hoursInWeek: 168, activities: week.activities, relations: week.relations.map(r => ({ ...r, activities: [...r.activities] })),
      omitted: week.omitted, additive: week.additive, exceedsWeek: week.exceedsWeek, declaredSum: week.declaredSum,
      ...(week.unallocatedHours !== undefined && { unallocatedHours: week.unallocatedHours }),
    }
  }
  const glass = hourglass(profile, statistics)
  if (glass.activities.length <= 256) {
    out.hourglass = {
      type: 'hourglass', activities: glass.activities, relations: glass.relations.map(r => ({ ...r, activities: [...r.activities] })),
      omitted: glass.omitted, balanced: glass.balanced, exceedsDay: glass.exceedsDay, hoursPerDay: glass.hoursPerDay,
      ...(glass.rest && { rest: glass.rest }),
    }
  }
  return out
}
