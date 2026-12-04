import { quickAnswersToProfile } from '../core/quick'
import type { MuseumLayout, ProfileInput } from '../core/schema'
import {
  MVP_ROOMS,
  buildMvpInputs,
  generateLayout,
  makeConfig,
  seedFromProfile,
} from '../museum/generator'
import { calculateStatistics } from '../statistics'

/**
 * Generuje rzeczywisty układ muzeum (`generateLayout`) używany w `MuseumView`,
 * gdy kontener nadrzędny (E1-06) nie przekaże gotowego `MuseumLayout`.
 * E3-01: ta sama ścieżka co sesja prywatna — `MVP_ROOMS` + `mvp` (6 sal).
 */
export function buildPreviewLayout(profile?: ProfileInput | null): MuseumLayout {
  const effectiveProfile =
    profile ??
    quickAnswersToProfile(
      { age: 28, coffee: { value: 2, fromAge: 19 }, sleep: { value: 7.5 }, steps: { value: 7500 } },
      '2026-12-03',
    )

  const stats = calculateStatistics(effectiveProfile)
  const seed = seedFromProfile(effectiveProfile)
  return generateLayout({
    ...makeConfig(stats, seed, [...MVP_ROOMS]),
    mvp: buildMvpInputs(effectiveProfile, stats, seed),
  })
}
