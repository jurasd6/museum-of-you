import { expect, it } from 'vitest'
import { quickAnswersToProfile } from '../core/quick'
import { buildMvpInputs, generateLayout, makeConfig, SLICE_ROOMS } from '../museum/generator'
import { calculateStatistics } from '../statistics'
import { buildMuseumSnapshot, layoutFromConfig } from './persistence'
import { buildMuseum } from './buildMuseum'

const AS_OF = '2026-12-04'
const answers = {
  age: 25,
  coffee: { value: 2, fromAge: 18 },
  sleep: { value: 7.5 },
  screen: { value: 4.5 },
  movement: { value: 1 },
} as const

it.fails('R-02: zapis/ponowne otwarcie prywatne dołącza mvp (week-168 / wall-of-days / hourglass)', () => {
  const snapshot = buildMuseumSnapshot({
    profileId: 'profile-review-r02',
    museumName: 'Review Museum',
    fallbackName: 'Untitled',
    answersProfile: quickAnswersToProfile(answers, AS_OF),
    seed: 42,
  })
  const layout = layoutFromConfig(snapshot.config)
  const types = new Set(layout.exhibits.map(e => e.type))
  expect(snapshot.config.mvp).toBeDefined()
  expect(types.has('week-168')).toBe(true)
  expect(types.has('wall-of-days')).toBe(true)
  expect(types.has('hourglass')).toBe(true)
})

it('R-02: live buildMuseum ma mvp; sam makeConfig bez mvp ich nie daje', () => {
  const live = buildMuseum(answers, AS_OF, 42)
  expect(new Set(live.layout.exhibits.map(e => e.type)).has('week-168')).toBe(true)

  const profile = quickAnswersToProfile(answers, AS_OF)
  const statistics = calculateStatistics(profile)
  const bare = generateLayout(makeConfig(statistics, 42, [...SLICE_ROOMS]))
  expect(new Set(bare.exhibits.map(e => e.type)).has('week-168')).toBe(false)

  const withMvp = generateLayout({
    ...makeConfig(statistics, 42, [...SLICE_ROOMS]),
    mvp: buildMvpInputs(profile, statistics, 42),
  })
  expect(new Set(withMvp.exhibits.map(e => e.type)).has('week-168')).toBe(true)
})
