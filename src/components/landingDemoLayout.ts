import type { MuseumLayout } from '../core/schema'
import {
  buildMvpInputs,
  generateLayout,
  makeConfig,
  seedFromProfile,
} from '../museum/generator'
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { calculateStatistics } from '../statistics'

/** Deterministyczny layout tylko Atrium z profilu example-full — lekki podgląd landingu (bez sesji). */
export function buildLandingDemoLayout(): MuseumLayout {
  const example = exampleProfiles.find(p => p.id === 'example-full')
  if (!example) throw new Error('landing demo: missing example-full fixture')
  const statistics = calculateStatistics(example.profile)
  const seed = seedFromProfile(example.profile)
  return generateLayout({
    ...makeConfig(statistics, seed, ['atrium']),
    mvp: buildMvpInputs(example.profile, statistics, seed),
  })
}
