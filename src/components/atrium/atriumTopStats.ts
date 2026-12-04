import type { LifeStatistics, Statistic } from '../../core/schema'
import { scaleCandidates } from '../../statistics'

/** Top highlights for atrium boards — from scaleCandidates, stable order. */
export function pickAtriumTopStats(statistics: LifeStatistics | undefined, limit = 3): Statistic[] {
  if (!statistics) return []
  return scaleCandidates(statistics)
    .slice(0, limit)
    .map(c => c.statistic)
}
