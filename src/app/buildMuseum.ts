import { quickAnswersToProfile, type QuickAnswers } from '../core/quick'
import type { LifeStatistics, MuseumLayout, ProfileInput } from '../core/schema'
import {
  GenerationError,
  SLICE_ROOMS,
  buildMvpInputs,
  generateLayout,
  makeConfig,
  seedFromProfile,
} from '../museum/generator'
import { validateLayout } from '../museum/layout'
import { calculateStatistics } from '../statistics'

/** Wszystko, co aplikacja trzyma o zbudowanym muzeum w sesji (nic z tego nie opuszcza urządzenia). */
export interface BuiltMuseum {
  readonly profile: ProfileInput
  readonly statistics: LifeStatistics
  readonly layout: MuseumLayout
  /** Seed użyty przy generacji (D-012: zapamiętany przy edycji odpowiedzi). */
  readonly seed: number
}

/** Kod błędu pokazywany użytkownikowi (klucz i18n `build.error.<code>`). */
export type BuildMuseumErrorCode = 'generation' | 'validation' | 'unexpected'

export class BuildMuseumError extends Error {
  constructor(
    readonly code: BuildMuseumErrorCode,
    /** Szczegóły techniczne (kody walidacji / generatora) — do konsoli i zgłoszeń, nie do UI. */
    readonly issues: readonly string[] = [],
  ) {
    super(`${code}${issues.length > 0 ? `: ${issues.join('; ')}` : ''}`)
    this.name = 'BuildMuseumError'
  }
}

/**
 * Czysty potok: profil → statystyki → konfiguracja → układ → walidacja.
 * `seed` pomijamy przy pierwszej budowie (wtedy `seedFromProfile`, D-012); przy edycji odpowiedzi przekazujemy
 * zapamiętany seed, żeby muzeum zmieniało się tylko tam, gdzie zmieniły się dane.
 */
export function buildMuseumFromProfile(profile: ProfileInput, seed?: number): BuiltMuseum {
  try {
    const statistics = calculateStatistics(profile)
    const effectiveSeed = seed ?? seedFromProfile(profile)
    // Prywatna sesja: projekcje MVP (week-168 / wall-of-days / hourglass / rzeźba) wymagają `config.mvp`.
    // Share / publiczne snapshoty bez zmian — nadal bez `mvp` (E1-08 W1 / F-04).
    const layout = generateLayout({
      ...makeConfig(statistics, effectiveSeed, [...SLICE_ROOMS]),
      mvp: buildMvpInputs(profile, statistics, effectiveSeed),
    })
    const issues = validateLayout(layout)
    if (issues.length > 0) throw new BuildMuseumError('validation', issues)
    return { profile, statistics, layout, seed: effectiveSeed }
  } catch (error) {
    if (error instanceof BuildMuseumError) throw error
    if (error instanceof GenerationError) throw new BuildMuseumError('generation', [error.code, ...error.issues])
    throw new BuildMuseumError('unexpected', [error instanceof Error ? error.message : String(error)])
  }
}

/** Odpowiedzi Quick + dzień odniesienia → muzeum (wszystkie kroki mogą być pominięte: `{}`). */
export function buildMuseum(answers: QuickAnswers, asOf: string, seed?: number): BuiltMuseum {
  let profile: ProfileInput
  try {
    profile = quickAnswersToProfile(answers, asOf)
  } catch (error) {
    throw new BuildMuseumError('unexpected', [error instanceof Error ? error.message : String(error)])
  }
  return buildMuseumFromProfile(profile, seed)
}
