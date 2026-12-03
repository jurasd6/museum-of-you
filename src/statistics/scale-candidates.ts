import type { LifeStatistics, Statistic } from '../core/schema'
import { objectKindFor, objectKinds } from '../museum/exhibits/definitions/object-wall'
import { monumentalCounterDefinition } from '../museum/exhibits/definitions/monumental-counter'
import { scaleStory } from './scale'

export interface ScaleCandidate {
  activity: string
  period: 'activity-total' | 'typical-year'
  statistic: Statistic
  scaleStory: Statistic[]
  /** Object geometry if registered; otherwise the registered numeric exhibit type. */
  suggestedType: string
}

/** Effect = number of units to represent, not a physical comparison across dimensions. */
export function scaleCandidates(stats: LifeStatistics): ScaleCandidate[] {
  const best = new Map<string, ScaleCandidate>()
  for (const statistic of stats.values) {
    const match = /^(.+)\.(year-total|year-hours|total|hours)$/.exec(statistic.id)
    if (!match || statistic.value < 0) continue
    const [, activity, suffix] = match
    if (!activity || !suffix) continue
    if (suffix.endsWith('hours') ? statistic.unit !== 'hour'
      : !['count', 'page', 'step', 'litre', 'km'].includes(statistic.unit)) continue
    const period = suffix.startsWith('year-') ? 'typical-year' : 'activity-total'
    const old = best.get(activity)
    if (old && (old.period !== period ? old.period === 'activity-total' : old.statistic.id <= statistic.id)) continue
    const registered = Object.hasOwn(objectKinds, `${activity}.total`)
    const objectUnit = statistic.unit === 'count' || statistic.unit === 'step' || statistic.unit === 'page'
    best.set(activity, { activity, statistic, period, scaleStory: scaleStory(statistic),
      suggestedType: registered && objectUnit ? objectKindFor(statistic.id).geometry : monumentalCounterDefinition.type })
  }
  return [...best.values()].sort((a, b) => b.statistic.value - a.statistic.value ||
    (a.activity < b.activity ? -1 : a.activity > b.activity ? 1 : 0))
}
