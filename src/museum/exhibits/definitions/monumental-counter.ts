import type { ExhibitDefinition } from '../../../core/contracts'
import { selectPreferred } from './select'
import { COUNTER_PREFERRED } from './statistic-ids'

export const COUNTER_CLEARANCE = 2.2
const round2 = (v: number) => Math.round(v * 100) / 100

/** Monumentalny licznik: płyta 3,0 × 0,8 m; wysokość rośnie z liczbą cyfr (2,4–3,6 m, sala standardowa ma 4,2 m). */
export const monumentalCounterDefinition: ExhibitDefinition = {
  type: 'monumental-counter',
  select: statistics => selectPreferred(statistics, COUNTER_PREFERRED),
  measure: statistic => {
    const digits = Number.isFinite(statistic.value) && statistic.value >= 1 ? Math.floor(Math.log10(statistic.value)) + 1 : 1
    const height = Math.min(3.6, Math.max(2.4, 2.4 + 0.2 * (digits - 3)))
    return { size: [3.0, round2(height), 0.8], clearance: COUNTER_CLEARANCE, mount: 'floor' }
  },
}
