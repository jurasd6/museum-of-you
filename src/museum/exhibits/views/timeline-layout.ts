import type { Exhibit } from '../../../core/schema'

export interface TimelineSegment {
  /** Początek i koniec na osi (m, lokalnie od −L/2). */
  readonly x0: number
  readonly x1: number
  readonly year: number
  /** Ostatni, niepełny rok (do dnia odniesienia). */
  readonly partial: boolean
}

export interface TimelineLayout {
  readonly length: number
  readonly years: number
  readonly metresPerYear: number
  readonly segments: readonly TimelineSegment[]
  /** Wiek (lata) przy znakach na bramkach, rosnąco: 0, co signStep lat i ostatni pełny rok. */
  readonly signAges: readonly number[]
  /** Położenie znaków: x lokalne (od −L/2 do L/2). */
  readonly signX: readonly number[]
}

/** Co ile lat stawiamy bramkę z liczbą: krótkie osie co rok, dłuższe co 5 lub 10 lat. */
export function signStep(years: number): number {
  return years <= 12 ? 1 : years <= 30 ? 5 : 10
}

/**
 * Oś życia: `statistic.value` w dniach (life.days) → lata (365,25 d). Długość osi z `exhibit.size[0]` (generator:
 * 0,3 m na rok, 4–9 m), więc skala m/rok wynika z długości, a nie z założeń widoku.
 */
export function timelineLayout(exhibit: Pick<Exhibit, 'size' | 'statistic'>): TimelineLayout {
  const length = exhibit.size[0]
  const days = Number.isFinite(exhibit.statistic.value) && exhibit.statistic.value > 0 ? exhibit.statistic.value : 0
  const years = days / 365.25
  const metresPerYear = years > 0 ? length / years : length
  const whole = Math.floor(years + 1e-9)
  const segments: TimelineSegment[] = []
  for (let i = 0; i < whole; i++) segments.push({ x0: -length / 2 + i * metresPerYear, x1: -length / 2 + (i + 1) * metresPerYear, year: i + 1, partial: false })
  if (years - whole > 1e-6) segments.push({ x0: -length / 2 + whole * metresPerYear, x1: length / 2, year: whole + 1, partial: true })
  const step = signStep(years)
  const signAges: number[] = []
  for (let age = 0; age <= whole; age += step) signAges.push(age)
  const last = signAges[signAges.length - 1]
  if (last === undefined || last < whole) signAges.push(whole)
  const signX = signAges.map(age => -length / 2 + Math.min(age, years) * metresPerYear)
  return { length, years, metresPerYear, segments, signAges, signX }
}
