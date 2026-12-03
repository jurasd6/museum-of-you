import type { LifeStatistics, Statistic } from '../../../core/schema'
import type { PreferredIds } from './statistic-ids'

/** Dla każdego łańcucha w stałej kolejności bierze pierwszą obecną statystykę; brak wszystkich → pomija. */
export function selectPreferred(statistics: LifeStatistics, preferred: readonly PreferredIds[]): Statistic[] {
  return preferred.flatMap(chain => {
    for (const id of chain) {
      const found = statistics.values.find(s => s.id === id)
      if (found) return [found]
    }
    return []
  })
}
