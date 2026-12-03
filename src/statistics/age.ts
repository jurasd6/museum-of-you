import type { ProfileInput } from '../core/schema'
import { input, type Kind, type StatInput } from './units'

export interface ResolvedAge {
  /** Wiek w latach w dniu asOf użyty do obliczeń. */
  years: number
  kind: Kind
  /** Inclusive possible ages; no upper bound for an open band. */
  bounds?: { min: number; max?: number }
  /** Ujawnione wejścia: wiek zadeklarowany albo granice przedziału i przyjęta wartość `age.assumed`. */
  inputs: StatInput[]
}

/**
 * Liczba → fakt. Przedział {min,max} → środek przedziału (estimate).
 * Pasmo otwarte {min} → dolna granica (estimate, wynik jest dolnym oszacowaniem).
 * Rok urodzenia → dwa możliwe wieki w asOf (r−1 albo r), środek (estimate).
 */
export function resolveAge(profile: ProfileInput): ResolvedAge | undefined {
  const age = profile.age
  if (age === undefined) return undefined
  if (typeof age === 'number') return { years: age, kind: 'fact', inputs: [input('age', age, 'year')] }
  if ('birthYear' in age) {
    const diff = Number(profile.asOf.slice(0, 4)) - age.birthYear
    const min = Math.max(0, diff - 1)
    const max = diff
    const years = (min + max) / 2
    return { years, kind: 'estimate', bounds: { min, max }, inputs: [
      input('birth-year', age.birthYear), input('age.min', min, 'year'), input('age.max', max, 'year'),
      input('age.assumed', years, 'year'),
    ] }
  }
  if (age.max === undefined) {
    return { years: age.min, kind: 'estimate', bounds: { min: age.min }, inputs: [input('age.min', age.min, 'year'), input('age.assumed', age.min, 'year')] }
  }
  const years = (age.min + age.max) / 2
  return { years, kind: 'estimate', bounds: { min: age.min, max: age.max }, inputs: [
    input('age.min', age.min, 'year'), input('age.max', age.max, 'year'), input('age.assumed', years, 'year'),
  ] }
}
