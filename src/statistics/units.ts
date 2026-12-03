import type { Statistic } from '../core/schema'

/** Uproszczony rok kalendarzowy (§9). Rok juliański, zob. comparisons/references.ts → julian-year. */
export const DAYS_PER_YEAR = 365.25
export const DAYS_PER_WEEK = 7
export const HOURS_PER_WEEK = 168
export const MONTHS_PER_YEAR = 12
export const MINUTES_PER_HOUR = 60

export type Kind = Statistic['kind']
export type Unit = Statistic['unit']
export type StatInput = Statistic['inputs'][number]

const RANK: Record<Kind, number> = { fact: 0, calculated: 1, estimate: 2 }

/** Najsłabszy rodzaj wygrywa: fact < calculated < estimate (szacunek się propaguje). */
export function weakest(...kinds: Kind[]): Kind {
  return kinds.reduce<Kind>((a, b) => (RANK[b] > RANK[a] ? b : a), 'fact')
}

/** Numer dnia UTC dla daty ISO YYYY-MM-DD. Bez zegara systemowego. */
export function dayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1) / 86_400_000
}

export function input(key: string, value: number | string, unit?: Unit): StatInput {
  return unit === undefined ? { key, value } : { key, value, unit }
}
