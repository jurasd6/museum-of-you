import type { LifeStatistics, ProfileInput, Statistic } from '../core/schema'
import { resolveAge } from './age'
import { DAYS_PER_WEEK, DAYS_PER_YEAR, dayNumber } from './units'
import { typicalWeek } from './week'

/** Rows represent years of age, not named calendar years or inferred birthdays. */
export function wallOfDays(profile: ProfileInput, stats: LifeStatistics) {
  const age = resolveAge(profile)
  const days = stats.values.find(s => s.id === 'life.days' && s.unit === 'day' && s.kind === 'estimate')
  if (!age || !days || stats.asOf !== profile.asOf) return undefined
  const rows = Array.from({ length: Math.ceil(age.years) }, (_, startAge) => {
    const endAge = Math.min(startAge + 1, age.years)
    const firstCell = Math.floor(startAge * DAYS_PER_YEAR)
    // Round cumulative boundaries only: rounding each 365.25-day row would lose days.
    const endDay = endAge * DAYS_PER_YEAR
    return { startAge, endAge, firstCell, cells: Math.floor(endDay) - firstCell }
  })
  return { days, age, rows, partialDay: days.value - Math.floor(days.value), method: 'stat.method.wall-of-days' }
}

interface ActivitySpan { recordId: string; activity: string; startAge: number; endAge: number }

/** Marks supported portions of each [age, age+1) row; never backfills an unknown start. */
export function lifeTimeline(profile: ProfileInput) {
  const age = resolveAge(profile)
  if (!age) return undefined
  const segments = Array.from({ length: Math.ceil(age.years) }, (_, startAge) => ({
    startAge, endAge: Math.min(startAge + 1, age.years), activities: [] as ActivitySpan[],
  }))
  const unknownStart: string[] = []
  const asOfDay = dayNumber(profile.asOf)
  const toAge = (v: string | number) => typeof v === 'number' ? v : age.years + (dayNumber(v) - asOfDay) / DAYS_PER_YEAR
  for (const record of [...profile.activities].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)) {
    const { start, end, breaks, intensity } = record.period
    if (start === undefined) { unknownStart.push(record.id); continue }
    if (record.frequency.value === 0) continue
    let cursor = Math.max(0, toAge(start))
    const stop = end === undefined ? age.years : Math.min(age.years, toAge(end))
    const mark = (from: number, until: number) => {
      if (from >= until) return
      for (let i = Math.floor(from); i < until; i++) {
        segments[i]?.activities.push({ activity: record.activity, recordId: record.id,
          startAge: Math.max(from, i), endAge: Math.min(until, i + 1) })
      }
    }
    const inactive = [...breaks, ...intensity.filter(p => p.multiplier === 0)]
      .map(p => ({ a: toAge(p.start), b: toAge(p.end) })).sort((x, y) => x.a - y.a)
    for (const { a, b } of inactive) {
      mark(cursor, Math.min(a, stop))
      cursor = Math.max(cursor, b)
      if (cursor >= stop) break
    }
    mark(cursor, stop)
  }
  return { age, segments, unknownStart, method: 'stat.method.life-timeline' }
}

/** Only known calendar-day rates, including explicit zero. A workday is not a calendar day. */
export function activityClocks(stats: LifeStatistics) {
  return stats.values.filter(s => s.unit === 'hour' && s.id.endsWith('.rate'))
    .map((statistic: Statistic) => ({ activity: statistic.id.slice(0, -5), hoursPerDay: statistic.value, statistic }))
    .sort((a, b) => a.activity < b.activity ? -1 : a.activity > b.activity ? 1 : 0)
}

export function hourglass(profile: ProfileInput, stats: LifeStatistics) {
  const week = typicalWeek(profile, stats)
  const activities = week.activities.map(a => ({ activity: a.activity, kind: a.kind,
    hoursPerDay: a.hoursPerWeek / DAYS_PER_WEEK, share: a.hoursPerWeek / week.hoursInWeek }))
  const hoursPerDay = week.declaredSum / DAYS_PER_WEEK
  const balanced = activities.length > 0 && week.additive && !week.exceedsWeek
  return { method: 'stat.method.hourglass', activities, hoursPerDay, exceedsDay: week.exceedsWeek,
    relations: week.relations, omitted: week.omitted, balanced,
    ...(balanced && { rest: { hoursPerDay: 24 - hoursPerDay, share: (24 - hoursPerDay) / 24 } }) }
}
