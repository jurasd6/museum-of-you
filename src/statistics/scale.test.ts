import { describe, expect, it } from 'vitest'
import { quickAnswersToProfile } from '../core/quick'
import { StatisticSchema, type Statistic } from '../core/schema'
import { calculateStatistics, collectionExtent, compareStatistic, roundForDisplay, scaleStory, type Arrangement } from './index'

const size = { width: 0.08, height: 0.1, depth: 0.12 }
const stat = (value: number, unit: Statistic['unit'] = 'count', kind: Statistic['kind'] = 'fact'): Statistic =>
  ({ schemaVersion: 1, id: 'coffee.total', value, unit, kind, source: 'declared.coffee', method: 'test.value', inputs: [] })

describe('display only', () => {
  it.each([
    [stat(5113.5, 'count', 'estimate'), 5114, true, 0],
    [stat(1200501), 1200501, false, 0],
    [stat(1200501, 'count', 'estimate'), 1201000, true, 0],
    [stat(7.5, 'hour', 'calculated'), 7.5, false, 1],
    [stat(7.567, 'day', 'calculated'), 7.6, true, 1],
    [stat(0, 'count', 'estimate'), 0, true, 0],
    [stat(0.00008, 'km', 'calculated'), 0.00008, false, 5],
  ] as const)('rounds %j', (s, value, approximate, fractionDigits) => {
    expect(roundForDisplay(s)).toEqual({ value, approximate, fractionDigits })
  })
})

describe('model extents', () => {
  for (const n of [1, 5114]) {
    it.each<[Arrangement, Statistic['unit'], number]>([
      ['line', 'km', n * 0.08 / 1000], ['stack', 'km', n * 0.1 / 1000],
      ['volume', 'litre', n * 0.08 * 0.1 * 0.12 * 1000],
    ])(`uses the appropriate model axes for ${n}: %s`, (mode, unit, expected) => {
      const result = StatisticSchema.parse(collectionExtent(n, size, mode))
      expect(result).toMatchObject({ kind: 'calculated', unit, source: 'declared.collection-count' })
      expect(result.value).toBeCloseTo(expected, 10)
      expect(result.inputs.slice(1).every(i => /^museum-model\..+-metres$/.test(i.key))).toBe(true)
    })
  }
  it('distinguishes zero from invalid geometry and count units', () => {
    expect(collectionExtent(0, size, 'volume').value).toBe(0)
    expect(() => collectionExtent(-1, size, 'line')).toThrow(RangeError)
    expect(() => collectionExtent(1, { ...size, depth: Infinity }, 'stack')).toThrow(RangeError)
    expect(() => collectionExtent(stat(1, 'hour'), size, 'volume')).toThrow(RangeError)
  })
})

describe('plaque story', () => {
  it('turns the actual Quick estimate into a model line before comparing; never rounds the input', () => {
    const profile = quickAnswersToProfile({ age: 25, coffee: { value: 2, fromAge: 18 } }, '2026-12-03')
    const coffee = calculateStatistics(profile).values.find(s => s.id === 'coffee.total')!
    const story = scaleStory(coffee, size)
    expect(story.map(s => s.method)).toEqual(['stat.method.extent-line', 'stat.method.comparison-ratio'])
    expect(story[0]?.value).toBeCloseTo(5113.5 * size.width / 1000, 12)
    expect(story.every(s => s.kind === 'estimate')).toBe(true)
    expect(story[1]?.source).toBe('ref.football-pitch-min')
  })
  it('returns time in an actual time unit, not count; no model years or hours', () => {
    expect(scaleStory(stat(8766 * 2, 'hour'), size)).toMatchObject([{ value: 2, unit: 'year', source: 'ref.year-hours', kind: 'estimate' }])
    expect(scaleStory(stat(48, 'hour'))).toMatchObject([{ value: 2, unit: 'day', kind: 'calculated' }])
    expect(scaleStory(stat(90, 'minute'))).toMatchObject([{ value: 1.5, unit: 'hour', kind: 'calculated' }])
  })
  it('chooses by multiplicative closeness; never compares a volume with a length or guesses stride', () => {
    expect(scaleStory(stat(0.34, 'litre'))[0]?.source).toBe('ref.soda-can')
    expect(compareStatistic(stat(1000, 'litre'), 'liberty-torch')).toBeUndefined()
    expect(compareStatistic(stat(1, 'km'), 'soda-can')).toBeUndefined()
    expect(scaleStory(stat(500, 'step'), size)).toMatchObject([{ value: 50, source: 'ref.group-of-ten' }])
  })
  it('produces 1–3 deterministic, source-tagged, schema-valid rows for every schema unit', () => {
    for (const unit of ['count', 'km', 'page', 'litre', 'minute', 'hour', 'day', 'year', 'step'] as const) {
      const s = { ...stat(100, unit), id: 'a'.repeat(96), source: 'legacy' }
      const story = scaleStory(s, size)
      expect(story.length).toBeGreaterThanOrEqual(1)
      expect(story.length).toBeLessThanOrEqual(3)
      expect(JSON.stringify(scaleStory(s, size))).toBe(JSON.stringify(story))
      for (const row of story) expect(StatisticSchema.parse(row).source).toMatch(/^(ref|declared)\./)
    }
  })
})
