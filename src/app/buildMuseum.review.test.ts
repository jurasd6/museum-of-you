import { expect, it } from 'vitest'
import { buildMvpInputs, generateLayout, makeConfig, SLICE_ROOMS } from '../museum/generator'
import { calculateStatistics } from '../statistics'
import { quickAnswersToProfile } from '../core/quick'
import { buildMuseum } from './buildMuseum'

const AS_OF = '2026-12-04'
const answers = {
  age: 25,
  coffee: { value: 2, fromAge: 18 },
  sleep: { value: 7.5 },
  screen: { value: 4.5 },
  movement: { value: 1 },
} as const

it.fails('E1-08: prywatny przebieg buildMuseum dołącza projekcje mvp (week-168, wall-of-days, hourglass)', () => {
  const built = buildMuseum(answers, AS_OF)
  const types = new Set(built.layout.exhibits.map(e => e.type))
  expect(types.has('week-168')).toBe(true)
  expect(types.has('wall-of-days')).toBe(true)
  expect(types.has('hourglass')).toBe(true)
  const week = built.layout.exhibits.find(e => e.type === 'week-168')
  expect(week?.params).toMatchObject({ type: 'week-168', hoursInWeek: 168 })
})

it('E1-08: ta sama ankieta z buildMvpInputs daje instalacje sali czasu', () => {
  const profile = quickAnswersToProfile(answers, AS_OF)
  const statistics = calculateStatistics(profile)
  const seed = 1
  const layout = generateLayout({
    ...makeConfig(statistics, seed, [...SLICE_ROOMS]),
    mvp: buildMvpInputs(profile, statistics, seed),
  })
  const types = new Set(layout.exhibits.map(e => e.type))
  expect(types.has('week-168')).toBe(true)
  expect(types.has('wall-of-days')).toBe(true)
  expect(types.has('hourglass')).toBe(true)
})
