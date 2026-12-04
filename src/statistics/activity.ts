import type { ActivityRecord, Statistic } from '../core/schema'
import type { ResolvedAge } from './age'
import {
  DAYS_PER_WEEK, DAYS_PER_YEAR, MINUTES_PER_HOUR, MONTHS_PER_YEAR, dayNumber, input, weakest,
  type Kind, type StatInput, type Unit,
} from './units'

export type Measure = 'time' | 'quantity'

/** Aktywność, której `frequency.value` przy `per: 'day'` oznacza godziny dnia roboczego (ARCHITECTURE §2). */
export const WORKDAY_ACTIVITY = 'work-study'

const QUANTITY_UNITS: ReadonlySet<Unit> = new Set<Unit>(['count', 'page', 'step', 'litre', 'km'])

export function measureOf(unit: Unit): Measure | undefined {
  if (unit === 'hour' || unit === 'minute') return 'time'
  return QUANTITY_UNITS.has(unit) ? 'quantity' : undefined
}

export function outputUnit(unit: Unit): Unit {
  return unit === 'minute' ? 'hour' : unit
}

export interface Rate {
  /** Średnia na dzień kalendarzowy w jednostce wyjściowej, bez korekty okresu. */
  perDay: number
  kind: Kind
  method: string
  inputs: StatInput[]
}

/** Normalizacja deklaracji do stawki na dzień kalendarzowy. undefined = brak uzasadnionej normalizacji. */
export function baseRate(record: ActivityRecord): Rate | undefined {
  const f = record.frequency
  const toOut = f.unit === 'minute' ? 1 / MINUTES_PER_HOUR : 1
  const declared = input('declared', f.value, f.unit)
  const converted: Kind = toOut === 1 ? 'fact' : 'calculated'
  switch (f.per) {
    case 'day':
      if (f.daysPerWeek !== undefined) {
        return { perDay: f.value * toOut * f.daysPerWeek / DAYS_PER_WEEK, kind: 'calculated',
          method: 'stat.method.rate-days-per-week', inputs: [declared, input('days-per-week', f.daysPerWeek, 'day')] }
      }
      // Godziny dnia roboczego bez liczby dni w tygodniu: średnia kalendarzowa wymagałaby założenia → pomijamy.
      if (record.activity === WORKDAY_ACTIVITY) return undefined
      return { perDay: f.value * toOut, kind: converted, method: 'stat.method.rate-declared', inputs: [declared] }
    case 'week':
      return { perDay: f.value * toOut / DAYS_PER_WEEK, kind: 'calculated', method: 'stat.method.rate-per-week',
        inputs: [declared, input('days-per-week', DAYS_PER_WEEK, 'day')] }
    case 'month':
      return { perDay: f.value * toOut * MONTHS_PER_YEAR / DAYS_PER_YEAR, kind: 'calculated', method: 'stat.method.rate-per-month',
        inputs: [declared, input('months-per-year', MONTHS_PER_YEAR), input('days-per-year', DAYS_PER_YEAR, 'day')] }
    case 'year':
      return { perDay: f.value * toOut / DAYS_PER_YEAR, kind: 'calculated', method: 'stat.method.rate-per-year',
        inputs: [declared, input('days-per-year', DAYS_PER_YEAR, 'day')] }
  }
}

interface Span { start: number; end: number }
interface Weighted extends Span { multiplier: number }

function overlap(a: Span, b: Span): number {
  return Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start))
}

/**
 * Długość efektywna w [start, end): przerwy zerują czas (pierwszeństwo przed intensywnością),
 * mnożnik intensywności skaluje pozostały czas. Przedziały w obrębie listy są rozłączne (schemat).
 */
export function effectiveLength(span: Span, breaks: readonly Span[], intensity: readonly Weighted[]) {
  const length = Math.max(0, span.end - span.start)
  const broken = breaks.reduce((sum, b) => sum + overlap(span, b), 0)
  let extra = 0
  for (const w of intensity) {
    const clipped = { start: Math.max(span.start, w.start), end: Math.min(span.end, w.end) }
    const inside = Math.max(0, clipped.end - clipped.start) - breaks.reduce((sum, b) => sum + overlap(clipped, b), 0)
    extra += (w.multiplier - 1) * inside
  }
  return { length, broken, effective: length - broken + extra }
}

/** Mnożnik w chwili `at`: 0 poza [start, end) i w przerwie, w przeciwnym razie mnożnik intensywności albo 1. */
function factorAt(at: number, span: { start?: number | undefined; end?: number | undefined },
  breaks: readonly Span[], intensity: readonly Weighted[]): number {
  if (span.start !== undefined && at < span.start) return 0
  if (span.end !== undefined && at >= span.end) return 0
  if (breaks.some(b => at >= b.start && at < b.end)) return 0
  return intensity.find(w => at >= w.start && at < w.end)?.multiplier ?? 1
}

export interface RecordResult {
  rate: Rate
  /** Stawka bieżąca w asOf (z uwzględnieniem końca, przerwy i intensywności). */
  current: { perDay: number; kind: Kind; inputs: StatInput[] }
  /** Suma od początku aktywności do asOf. Brak = nieznany początek albo brak wieku. */
  total?: { value: number; kind: Kind; method: string; inputs: StatInput[] }
}

interface AxisData {
  present: number | undefined
  start: number | undefined
  end: number | undefined
  breaks: Span[]
  intensity: Weighted[]
}

function axisData(record: ActivityRecord, age: ResolvedAge | undefined, asOf: string): AxisData {
  if (record.axis === 'date') {
    const p = record.period
    return {
      present: dayNumber(asOf),
      start: p.start === undefined ? undefined : dayNumber(p.start),
      end: p.end === undefined ? undefined : dayNumber(p.end),
      breaks: p.breaks.map(b => ({ start: dayNumber(b.start), end: dayNumber(b.end) })),
      intensity: p.intensity.map(w => ({ start: dayNumber(w.start), end: dayNumber(w.end), multiplier: w.multiplier })),
    }
  }
  const p = record.period
  return { present: age?.years, start: p.start, end: p.end, breaks: p.breaks, intensity: p.intensity }
}

/** Sam początek oznacza aktywność trwającą do dziś; koniec, przerwy i intensywność zmieniają stawkę bieżącą. */
function hasTimeline(record: ActivityRecord): boolean {
  const p = record.period
  return p.end !== undefined || p.breaks.length > 0 || p.intensity.length > 0
}

/**
 * Oblicza stawkę bieżącą i sumę jednego rekordu.
 * `assumeStartAtBirth` — dla snu bez podanego początku na osi wieku (D-018).
 */
export function computeRecord(record: ActivityRecord, age: ResolvedAge | undefined, asOf: string,
  options: { assumeStartAtBirth?: boolean } = {}): RecordResult | undefined {
  const rate = baseRate(record)
  if (rate === undefined) return undefined
  const axis = axisData(record, age, asOf)
  const unit = outputUnit(record.frequency.unit)

  // Bieżąca stawka. Bez wieku nie wiemy, gdzie na osi wieku leży asOf — wtedy tylko rekord bez osi czasu.
  let current: RecordResult['current']
  if (axis.present === undefined) {
    if (hasTimeline(record)) return undefined
    current = { perDay: rate.perDay, kind: rate.kind, inputs: [] }
  } else {
    const factor = factorAt(axis.present, axis, axis.breaks, axis.intensity)
    current = factor === 1 || rate.perDay === 0
      ? { perDay: rate.perDay, kind: rate.kind, inputs: [] }
      : { perDay: rate.perDay * factor, kind: weakest(rate.kind, 'calculated'), inputs: [input('current-multiplier', factor)] }
    if (record.axis === 'age' && age?.bounds && rate.perDay !== 0) {
      const { min, max = Infinity } = age.bounds
      // [start,end) factors are constant between boundaries. Endpoints of the age band alone miss interior breaks.
      const probes = [min, axis.start, axis.end, ...[...axis.breaks, ...axis.intensity].flatMap(p => [p.start, p.end])]
      if (probes.some(at => at !== undefined && at >= min && at <= max && factorAt(at, axis, axis.breaks, axis.intensity) !== factor)) {
        current.kind = 'estimate'
        current.inputs.push(...age.inputs)
      }
    }
  }

  const result: RecordResult = { rate, current }
  if (axis.present === undefined) return result
  const assumedBirth = axis.start === undefined && record.axis === 'age' && options.assumeStartAtBirth === true
  const start = assumedBirth ? 0 : axis.start
  if (start === undefined) return result

  const end = Math.min(axis.end ?? axis.present, axis.present)
  const span = { start, end: Math.max(start, end) }
  const { length, broken, effective } = effectiveLength(span, axis.breaks, axis.intensity)
  const rateInput = input('rate', rate.perDay, unit)

  if (record.axis === 'age') {
    const ageInputs = age?.inputs ?? []
    const inputs: StatInput[] = [rateInput, ...rate.inputs.map(i => ({ ...i, key: `rate.${i.key}` })),
      input(assumedBirth ? 'start.age.assumed' : 'start.age', start, 'year'),
      ...(axis.end !== undefined ? [input('end.age', axis.end, 'year')] : []),
      ...ageInputs,
      input('span.years', length, 'year'),
      ...(broken > 0 ? [input('breaks.years', broken, 'year')] : []),
      input('active.years', effective, 'year'),
      input('days-per-year', DAYS_PER_YEAR, 'day')]
    const method = assumedBirth ? 'stat.method.sleep-from-birth'
      : measureOf(record.frequency.unit) === 'time' ? 'stat.method.hours-total' : 'stat.method.habit-total'
    result.total = { value: rate.perDay * effective * DAYS_PER_YEAR, kind: 'estimate', method, inputs }
    return result
  }

  const p = record.period
  const inputs: StatInput[] = [rateInput, ...rate.inputs.map(i => ({ ...i, key: `rate.${i.key}` })),
    ...(p.start !== undefined ? [input('start.date', p.start)] : []),
    ...(p.end !== undefined ? [input('end.date', p.end)] : []),
    input('as-of', asOf),
    input('span.days', length, 'day'),
    ...(broken > 0 ? [input('breaks.days', broken, 'day')] : []),
    input('active.days', effective, 'day')]
  const method = measureOf(record.frequency.unit) === 'time' ? 'stat.method.hours-total-dates' : 'stat.method.habit-total-dates'
  result.total = { value: rate.perDay * effective, kind: weakest(rate.kind, 'calculated'), method, inputs }
  return result
}

export type { Statistic }
