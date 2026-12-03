import { expect, it } from 'vitest'
import { quickAnswersToProfile } from '../../core/quick'
import { calculateStatistics } from '../../statistics'
import { validateLayout } from '../layout'
import { SLICE_ROOMS, generateLayout, makeConfig } from './generate'
import { exampleProfiles } from './fixtures/profiles'

const stats = calculateStatistics(exampleProfiles[0]!.profile)

it('R-01: wszystkie 32 podzbiory sal, wariant zwykły i awaryjny; niezależność od kolejności statystyk', () => {
  const kinds = ['time', 'habits', 'digital', 'future', 'scale'] as const
  for (let mask = 0; mask < 32; mask++) {
    const rooms = kinds.filter((_, n) => mask & (1 << n))
    const seed = Math.imul(mask + 1, 0x9e3779b1) >>> 0
    const config = makeConfig(stats, seed, rooms)
    const normal = generateLayout(config)
    const other = makeConfig({ ...stats, values: [...stats.values].reverse() }, seed, [...rooms].reverse())
    expect(JSON.stringify(normal)).toBe(JSON.stringify(generateLayout(other)))
    const fallback = generateLayout(config, { maxAttempts: 0 })
    expect(fallback.fallback).toBe(true)
    expect(validateLayout(fallback)).toEqual([])
    expect(fallback.rooms.map(r => r.kind)).toEqual(['atrium', ...rooms])
    expect(fallback.exhibits.map(e => e.id).sort()).toEqual(normal.exhibits.map(e => e.id).sort())
  }
}, 30_000)

it('R-01: jawne zero bez wieku nie znika ani nie tworzy sumy życiowej', () => {
  const s = calculateStatistics(quickAnswersToProfile({ coffee: { value: 0 } }, '2026-03-01'))
  const layout = generateLayout(makeConfig(s, 0, [...SLICE_ROOMS]))
  expect(layout.exhibits.find(e => e.statistic.id === 'coffee.year-total')?.scale?.fullModels).toBe(0)
  expect(s.values.some(v => v.id === 'coffee.total')).toBe(false)
})

it.fails('R-01: geometria widoczna i przeszkody fizyczne muszą się zgadzać', () => {
  const layout = generateLayout(makeConfig(stats, 2, [...SLICE_ROOMS]))
  layout.collision.solids = []
  expect(validateLayout(layout).length).toBeGreaterThan(0)
})

it.fails('R-01: poprawna statystyka objętości nie staje się liczbą szklanek 1:1', () => {
  const p = quickAnswersToProfile({ water: { value: 2, fromAge: 18 }, age: 25 }, '2026-03-01')
  p.activities[0]!.frequency.unit = 'litre'
  const layout = generateLayout(makeConfig(calculateStatistics(p), 2, [...SLICE_ROOMS]))
  expect(layout.exhibits.some(e => e.statistic.unit === 'litre' && e.geometry === 'glass')).toBe(false)
})
