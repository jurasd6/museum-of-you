import type { LifeStatistics, Statistic } from '../core/schema'
import { scaleId } from './scale-id'
import { DAYS_PER_YEAR, input } from './units'

/** Horyzonty Sali Przyszłości (§27). */
export const FUTURE_HORIZONS = [1, 5, 10, 20, 50] as const

/**
 * Scenariusz matematyczny (§27): ile przy stałym tempie `<activity>.rate` (opcjonalnie zmienionym suwakiem)
 * przez `years` lat. Zawsze estimate — to nie jest przewidywanie przyszłości.
 */
export function futureScenario(statistics: LifeStatistics, activity: string, years: number,
  ratePerDay?: number): Statistic | undefined {
  const rate = statistics.values.find(s => s.id === `${activity}.rate`)
  if (rate === undefined || !(years > 0) || !Number.isFinite(years)) return undefined
  const perDay = ratePerDay ?? rate.value
  const value = perDay * years * DAYS_PER_YEAR
  if (!(perDay >= 0) || !Number.isFinite(value)) return undefined
  return {
    schemaVersion: 1, id: scaleId(activity, `future-${String(years).replace('+', '')}y`), value, unit: rate.unit,
    kind: 'estimate', method: ratePerDay === undefined ? 'stat.method.future-scenario' : 'stat.method.future-scenario-adjusted',
    source: rate.source,
    inputs: [input('rate', perDay, rate.unit), ...(ratePerDay === undefined ? [] : [input('rate.current', rate.value, rate.unit)]),
      input('horizon.years', years, 'year'), input('days-per-year', DAYS_PER_YEAR, 'day')],
  }
}
