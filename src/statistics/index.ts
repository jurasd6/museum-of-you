import type { CalculateStatistics } from '../core/contracts'
import { ProfileInputSchema, StatisticSchema, type ActivityRecord, type LifeStatistics, type ProfileInput, type Statistic } from '../core/schema'
import { resolveAge, type ResolvedAge } from './age'
import { WORKDAY_ACTIVITY, computeRecord, measureOf, outputUnit, type RecordResult } from './activity'
import { DAYS_PER_YEAR, input, weakest, type StatInput, type Unit } from './units'

export { resolveAge } from './age'
export { typicalWeek, type TypicalWeek } from './week'
export { wallOfDays, lifeTimeline, hourglass, activityClocks } from './time-room'
export { scaleCandidates, type ScaleCandidate } from './scale-candidates'
export { REFERENCES, compareStatistic, compatibleReferences, type Reference } from './comparisons'
export { collectionExtent, roundForDisplay, scaleStory, type Arrangement, type ObjectSize } from './scale'
export { FUTURE_HORIZONS, futureScenario } from './future'
export { DAYS_PER_YEAR, HOURS_PER_WEEK } from './units'

const MAX_INPUTS = 64
const KEY = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/

function stat(id: string, value: number, unit: Unit, kind: Statistic['kind'], method: string, source: string,
  inputs: StatInput[]): Statistic | undefined {
  if (!KEY.test(id) || !KEY.test(source) || !Number.isFinite(value)) return undefined
  const bounded = inputs.length <= MAX_INPUTS ? inputs
    : [...inputs.slice(0, MAX_INPUTS - 1), input('inputs.omitted', inputs.length - MAX_INPUTS + 1)]
  return { schemaVersion: 1, id, value, unit, kind, method, source, inputs: bounded }
}

function prefixed(prefix: string | undefined, inputs: StatInput[]): StatInput[] {
  return prefix === undefined ? inputs : inputs.map(i => ({ ...i, key: `${prefix}.${i.key}` }))
}

function groupByActivity(records: readonly ActivityRecord[]): [string, ActivityRecord[]][] {
  const groups = new Map<string, ActivityRecord[]>()
  for (const r of [...records].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
    const list = groups.get(r.activity)
    if (list) list.push(r)
    else groups.set(r.activity, [r])
  }
  return [...groups.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
}

function activityStatistics(activity: string, records: ActivityRecord[], age: ResolvedAge | undefined, asOf: string): Statistic[] {
  const units = new Set(records.map(r => outputUnit(r.frequency.unit)))
  const first = records[0]
  if (!first || units.size !== 1) return [] // różne jednostki jednej aktywności nie są sumowalne
  const measure = measureOf(first.frequency.unit)
  if (measure === undefined) return []
  const unit = outputUnit(first.frequency.unit)
  const single = records.length === 1
  const source = single ? `declared.${first.id}` : `declared.${activity}`
  const out: (Statistic | undefined)[] = []

  // Godziny dnia roboczego jako fakt — także gdy brak liczby dni (średnia kalendarzowa wtedy nieznana).
  if (activity === WORKDAY_ACTIVITY && single && first.frequency.per === 'day') {
    const f = first.frequency
    const hours = f.unit === 'minute' ? f.value / 60 : f.value
    out.push(stat(`${activity}.workday-hours`, hours, 'hour', f.unit === 'minute' ? 'calculated' : 'fact',
      'stat.method.workday-declared', source, [input('declared', f.value, f.unit)]))
  }

  const assumeStartAtBirth = activity === 'sleep' && single
  const results: RecordResult[] = []
  for (const r of records) {
    const res = computeRecord(r, age, asOf, { assumeStartAtBirth })
    if (res === undefined) return out.filter((s): s is Statistic => s !== undefined)
    results.push(res)
  }

  const prefix = (i: number) => (single ? undefined : records[i]?.id)
  const ratePerDay = results.reduce((s, r) => s + r.current.perDay, 0)
  const rateKind = weakest(single ? 'fact' : 'calculated', ...results.map(r => r.current.kind))
  const rateInputs = results.flatMap((r, i) => prefixed(prefix(i), [...r.rate.inputs, ...r.current.inputs]))
  const rateMethod = single && results[0] ? results[0].rate.method : 'stat.method.rate-sum'
  out.push(stat(`${activity}.rate`, ratePerDay, unit, rateKind, rateMethod, source, rateInputs))

  const totals = results.map(r => r.total)
  const complete = totals.every(t => t !== undefined)
  const totalId = measure === 'time' ? `${activity}.hours` : `${activity}.total`
  if (complete && totals.length > 0) {
    const value = totals.reduce((s, t) => s + (t?.value ?? 0), 0)
    const kind = weakest(single ? 'fact' : 'calculated', ...totals.map(t => t?.kind ?? 'estimate'))
    const method = single && totals[0] ? totals[0].method : 'stat.method.sum-records'
    const inputs = totals.flatMap((t, i) => prefixed(prefix(i), t?.inputs ?? []))
    out.push(stat(totalId, value, unit, kind, method, source, inputs))
  }

  // D-018: czasy zawsze mają .year-hours; nawyki .year-total tylko bez sumy za życie.
  const yearInputs = [input('rate', ratePerDay, unit), input('days-per-year', DAYS_PER_YEAR, 'day'),
    ...(age?.bounds && rateKind === 'estimate' ? age.inputs : [])]
  const yearKind = weakest(rateKind, 'calculated')
  if (measure === 'time') {
    out.push(stat(`${activity}.year-hours`, ratePerDay * DAYS_PER_YEAR, unit, yearKind, 'stat.method.year-hours', source, yearInputs))
  } else if (!complete) {
    out.push(stat(`${activity}.year-total`, ratePerDay * DAYS_PER_YEAR, unit, yearKind, 'stat.method.year-total', source, yearInputs))
  }
  return out.filter((s): s is Statistic => s !== undefined)
}

/**
 * Life Statistics Engine (S1). Czysta i deterministyczna: dzień odniesienia wyłącznie z input.asOf.
 * Zwraca wartości dokładne — zaokrąglanie należy do UI.
 */
export const calculateStatistics: CalculateStatistics = (raw: ProfileInput): LifeStatistics => {
  const profile = ProfileInputSchema.parse(raw)
  const age = resolveAge(profile)
  const values: Statistic[] = []
  if (age) {
    const days = stat('life.days', age.years * DAYS_PER_YEAR, 'day', 'estimate', 'stat.method.life-days', 'declared.age',
      [...age.inputs, input('days-per-year', DAYS_PER_YEAR, 'day')])
    if (days) values.push(days)
  }
  for (const [activity, records] of groupByActivity(profile.activities)) {
    values.push(...activityStatistics(activity, records, age, profile.asOf))
  }
  return { schemaVersion: 1, asOf: profile.asOf, values: values.map(v => StatisticSchema.parse(v)) }
}
