import { expect, it } from 'vitest'
import { quickAnswersToProfile } from '../../core/quick'
import { calculateStatistics } from '../../statistics'
import { latticeDimensions } from '../layout/reachability'
import { buildMvpInputs } from './mvp'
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

it('R-01: geometria widoczna i przeszkody fizyczne muszą się zgadzać', () => {
  const layout = generateLayout(makeConfig(stats, 2, [...SLICE_ROOMS]))
  layout.collision.solids = []
  expect(validateLayout(layout).length).toBeGreaterThan(0)
})

it('W1: budżet węzłów przed alokacją, także po przepełnieniu wymiaru', () => {
  const layout = generateLayout(makeConfig(stats, 2, ['atrium']))
  const grid = { ...layout.collision, width: 3, depth: 2, cellSize: 1 }
  expect(latticeDimensions(grid, 24)).toMatchObject({ nx: 6, nz: 4 })
  expect(latticeDimensions(grid, 23)).toBeNull()
  for (const cellSize of [100, Number.MAX_VALUE]) {
    expect(validateLayout({ ...layout, collision: { ...layout.collision, cellSize } })).toEqual(['grid-node-limit'])
  }
})

it('W2: kolejność przeszkód jest dowolna, pominięta ściana i duplikat są błędami', () => {
  const layout = generateLayout(makeConfig(stats, 2, ['atrium']))
  layout.collision.solids.reverse()
  expect(validateLayout(layout)).toEqual([])
  layout.collision.solids.push({ ...layout.walls[0]!.bounds })
  expect(validateLayout(layout)).toContain('collision-unexpected')
  layout.collision.solids = layout.collision.solids.filter(b => JSON.stringify(b) !== JSON.stringify(layout.walls[0]!.bounds))
  expect(validateLayout(layout)).toContain(`collision-missing: ${layout.walls[0]!.id}`)
})

it('D1: zachowuje wartość graniczną, odrzuca zbyt duże dane przed planowaniem', () => {
  const config = makeConfig(stats, 0, ['habits'])
  const coffee = config.statistics.values.find(s => s.id === 'coffee.total')!
  coffee.value = Number.MAX_SAFE_INTEGER
  expect(generateLayout(config).exhibits.find(e => e.type === 'object-wall' && e.statistic.id === coffee.id)?.statistic.value).toBe(coffee.value)
  coffee.value = 1e20
  expect(() => generateLayout(config)).toThrow('INVALID_CONFIG: statistic-range: coffee.total')
})

it('F-01: brak bilansu czasu przy możliwym nakładaniu się aktywności', () => {
  const profile = quickAnswersToProfile({ screen: { value: 1 }, movement: { value: 7 } }, '2026-03-01')
  const statistics = calculateStatistics(profile)
  const config = makeConfig(statistics, 0, ['time'])
  config.mvp = buildMvpInputs(profile, statistics, 0)
  const layout = generateLayout(config)
  const week = layout.exhibits.find(e => e.type === 'week-168')?.params
  const glass = layout.exhibits.find(e => e.type === 'hourglass')?.params
  expect(week).toMatchObject({ additive: false })
  expect(week).not.toHaveProperty('unallocatedHours')
  expect(glass).toMatchObject({ balanced: false })
  expect(glass).not.toHaveProperty('rest')
})

it('R-01: poprawna statystyka objętości nie staje się liczbą szklanek 1:1', () => {
  const p = quickAnswersToProfile({ water: { value: 2, fromAge: 18 }, age: 25 }, '2026-03-01')
  p.activities[0]!.frequency.unit = 'litre'
  const layout = generateLayout(makeConfig(calculateStatistics(p), 2, [...SLICE_ROOMS]))
  expect(layout.exhibits.some(e => e.statistic.unit === 'litre' && e.geometry === 'glass')).toBe(false)
})
