import type { ExhibitDefinition } from '../../../core/contracts'
import { selectPreferred } from './select'
import { TIMELINE_PREFERRED } from './statistic-ids'

export const TIMELINE_MIN_LENGTH = 4
export const TIMELINE_MAX_LENGTH = 9
export const TIMELINE_METRES_PER_YEAR = 0.3
export const TIMELINE_CLEARANCE = 2.2
const round2 = (v: number) => Math.round(v * 100) / 100

/** Oś życia do przejścia: długość ∝ lata życia (0,3 m/rok), ograniczona do 4–9 m, by zmieścić się w galerii z przejściem 2,2 m. */
export const lifeTimelineDefinition: ExhibitDefinition = {
  type: 'life-timeline',
  select: statistics => selectPreferred(statistics, TIMELINE_PREFERRED),
  measure: statistic => {
    const years = Number.isFinite(statistic.value) && statistic.value > 0 ? statistic.value / 365.25 : 0
    const length = Math.min(TIMELINE_MAX_LENGTH, Math.max(TIMELINE_MIN_LENGTH, years * TIMELINE_METRES_PER_YEAR))
    return { size: [round2(length), 2.4, 1.2], clearance: TIMELINE_CLEARANCE, mount: 'floor' }
  },
}
