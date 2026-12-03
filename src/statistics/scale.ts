import type { Statistic } from '../core/schema'
import { compareStatistic, compatibleReferences } from './comparisons'
import { scaleId } from './scale-id'
import { DAYS_PER_YEAR, input, weakest } from './units'

export type Arrangement = 'line' | 'stack' | 'volume'
/** Museum model bounds, in metres. Not measurements of a real cup, book, etc. */
export interface ObjectSize { width: number; height: number; depth: number }

export function roundForDisplay({ value, kind, unit }: Statistic) {
  const estimate = kind === 'estimate'
  if (!estimate && Number.isInteger(value)) return { value, approximate: false, fractionDigits: 0 }
  const magnitude = value === 0 ? 0 : Math.floor(Math.log10(Math.abs(value)))
  // Four significant digits for estimates; keep small nonzero lengths/rates visible.
  const places = Math.max(0, Math.min(100, Math.max(2, 1 - magnitude),
    estimate ? 3 - magnitude : 100,
    (unit === 'day' || unit === 'hour') && magnitude >= 0 ? 1 : 100))
  const rounded = estimate && magnitude > 3 ? Number(value.toPrecision(4)) : Number(value.toFixed(places))
  const digits = rounded.toFixed(places).split('.')[1]?.replace(/0+$/, '').length ?? 0
  return { value: rounded, approximate: estimate || rounded !== value, fractionDigits: digits }
}

export function collectionExtent(count: number | Statistic, size: ObjectSize, arrangement: Arrangement): Statistic {
  const raw = typeof count === 'number'
  const n = raw ? count : count.value
  if (!raw && count.unit !== 'count' && count.unit !== 'page') throw new RangeError('Expected object or page count')
  if (!Number.isFinite(n) || n < 0 || ![size.width, size.height, size.depth].every(x => Number.isFinite(x) && x > 0))
    throw new RangeError('Expected nonnegative count and positive finite model dimensions')
  const axes = arrangement === 'volume' ? ['width', 'height', 'depth'] as const
    : arrangement === 'line' ? ['width'] as const : ['height'] as const
  const volume = arrangement === 'volume'
  const value = axes.reduce((v, axis) => v * size[axis], n) * (volume ? 1000 : 0.001)
  if (!Number.isFinite(value)) throw new RangeError('Model extent exceeds numeric range')
  const parent = raw ? 'collection' : count.id
  return {
    schemaVersion: 1, id: scaleId(parent, `extent.${arrangement}`), value, unit: volume ? 'litre' : 'km',
    kind: raw ? 'calculated' : weakest('calculated', count.kind), method: `stat.method.extent-${arrangement}`,
    source: raw ? 'declared.collection-count' : /^(ref|declared)\./.test(count.source) ? count.source : 'ref.input-statistic',
    inputs: [input('collection.count', n, raw ? 'count' : count.unit),
      ...axes.map(axis => input(`museum-model.${axis}-metres`, size[axis]))],
  }
}

function timeComparison(s: Statistic): Statistic | undefined {
  const hoursPerYear = 24 * DAYS_PER_YEAR
  let unit: 'year' | 'day' | 'hour', factor: number, ref: string
  switch (s.unit) {
    case 'year': unit = 'day'; factor = DAYS_PER_YEAR; ref = 'year'; break
    case 'day': unit = 'year'; factor = 1 / DAYS_PER_YEAR; ref = 'year'; break
    case 'hour':
      unit = s.value >= hoursPerYear ? 'year' : 'day'
      factor = 1 / (unit === 'year' ? hoursPerYear : 24)
      ref = unit === 'year' ? 'year-hours' : 'day'; break
    case 'minute': unit = 'hour'; factor = 1 / 60; ref = 'day'; break
    default: return undefined
  }
  return { schemaVersion: 1, id: scaleId(s.id, `in.${unit}`), unit, value: s.value * factor,
    kind: weakest(s.kind, ref === 'day' ? 'calculated' : 'estimate'), method: 'stat.method.convert-time',
    source: `ref.${ref}`, inputs: [input('value', s.value, s.unit), input('conversion.factor', factor)] }
}

/** Ordered by what the plaque can justify. Without geometry, never infer a stride, cup size or book thickness. */
export function scaleStory(statistic: Statistic, objectSize?: ObjectSize): Statistic[] {
  const time = timeComparison(statistic)
  if (time) return [time]
  const extent = objectSize && (statistic.unit === 'count' || statistic.unit === 'page')
    ? collectionExtent(statistic, objectSize, 'line') : undefined
  const basis = extent ?? statistic
  // Nearest by multiplicative distance: 0.5× and 2× are equally close.
  const distance = (x: number) => Math.abs(Math.log(basis.value) - Math.log(x))
  const nearest = compatibleReferences(basis.unit).sort((a, b) => distance(a.value) - distance(b.value) || a.value - b.value)[0]
  const comparison = nearest && compareStatistic(basis, nearest.id)
  if (extent) return comparison ? [extent, comparison] : [extent]
  if (comparison) return [comparison]
  // A display grouping, not a physical reference or a claim about a real object.
  return [{ schemaVersion: 1, id: scaleId(statistic.id, 'groups-of-ten'), value: statistic.value / 10,
    unit: 'count', kind: weakest(statistic.kind, 'calculated'), source: 'ref.group-of-ten', method: 'stat.method.groups-of-ten',
    inputs: [input('value', statistic.value, statistic.unit), input('group.size', 10, statistic.unit)] }]
}
