import type { LifeStatistics, Statistic } from '../../../core/schema'
import type { PreferredId } from './statistic-ids'

/** Dla każdej pary w stałej kolejności bierze statystykę główną, a gdy jej brak — zapasową; brak obu → pomija. */
export function selectPreferred(statistics: LifeStatistics, preferred: readonly PreferredId[]): Statistic[] {
  return preferred.flatMap(([primary, fallback]) => {
    const found = statistics.values.find(s => s.id === primary) ?? (fallback ? statistics.values.find(s => s.id === fallback) : undefined)
    return found ? [found] : []
  })
}
