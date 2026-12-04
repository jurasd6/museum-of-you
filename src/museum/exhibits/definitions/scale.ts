import type { Exhibit } from '../../../core/schema'

export type ExhibitScale = NonNullable<Exhibit['scale']>

/** Do tylu sztuk ściana pokazuje pełne modele (bez instancjonowania). Wybór implementacyjny, nie wymóg art direction. */
export const SINGLE_MAX = 16
/** Do tylu sztuk reprezentacja 1:1 (art direction §6). */
export const ONE_TO_ONE_MAX = 2000
/** Do tylu sztuk grupy po 10. */
export const GROUPS_OF_10_MAX = 20000
/** Do tylu sztuk bloki po 1000, powyżej po 10 000 (i dalej ×10, by liczba modeli nie przekroczyła ONE_TO_ONE_MAX). */
export const BLOCKS_OF_1000_MAX = 200000

/** Liczba reprezentowanych sztuk: zaokrąglenie do całości (metoda ujawnia zaokrąglenie), brak/ujemna wartość → 0. */
export function representedCount(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.round(value) : 0
}

/** Domyślna wielkość grupy dla liczby sztuk (progi art direction §6). */
export function defaultUnitsPerModel(count: number): number {
  const n = representedCount(count)
  if (n <= ONE_TO_ONE_MAX) return 1
  if (n <= GROUPS_OF_10_MAX) return 10
  let units = n <= BLOCKS_OF_1000_MAX ? 1000 : 10000
  while (Math.floor(n / units) > ONE_TO_ONE_MAX) units *= 10
  return units
}

/**
 * Skala ściany przedmiotów. Niezmiennik: `fullModels × unitsPerModel + remainder === count`, `0 ≤ remainder < unitsPerModel`.
 * `unitsPerModel` można wymusić (np. 100 dla przykładu 10 037 → 100 modeli + reszta 37).
 */
export function objectWallScale(count: number, unitsPerModel: number = defaultUnitsPerModel(count)): ExhibitScale {
  const n = representedCount(count)
  const units = Number.isInteger(unitsPerModel) && unitsPerModel >= 1 ? unitsPerModel : 1
  const fullModels = Math.floor(n / units)
  const remainder = n - fullModels * units
  const mode = units > 1 ? 'groups' : n <= SINGLE_MAX ? 'single' : 'instances'
  return { mode, unitsPerModel: units, fullModels, remainder }
}

/**
 * Podbija `unitsPerModel` ×10 aż `fullModels ≤ maxInstances` (Low 1000 / Med+High 2000).
 * Zachowuje `fullModels × units + remainder ===` pierwotną reprezentowaną liczbę.
 */
export function capExhibitScale(scale: ExhibitScale, maxInstances: number): ExhibitScale {
  const cap = Number.isFinite(maxInstances) && maxInstances >= 1 ? Math.floor(maxInstances) : ONE_TO_ONE_MAX
  const total = scale.fullModels * scale.unitsPerModel + scale.remainder
  if (scale.fullModels <= cap) return scale
  let units = scale.unitsPerModel
  let full = scale.fullModels
  while (full > cap) {
    units *= 10
    full = Math.floor(total / units)
  }
  return objectWallScale(total, units)
}
