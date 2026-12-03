import type { Statistic } from '../../core/schema'
import { scaleId } from '../scale-id'
import { input, weakest, type Unit } from '../units'
import { REFERENCES, type Reference } from './references'

export { REFERENCES, type Reference } from './references'

/** Tylko referencje o identycznym wymiarze fizycznym i jednostce. Kroki, strony i sztuki nie mają porównań. */
export function compatibleReferences(unit: Unit): Reference[] {
  return REFERENCES.filter(r => r.unit === unit)
}

/**
 * Dobiera porównanie: największa referencja nie większa od wartości (stosunek ≥ 1),
 * a gdy wszystkie są większe — najmniejsza (stosunek < 1). Zwraca Statistic z ratio (jednostka count).
 */
export function compareStatistic(statistic: Statistic, referenceId?: string): Statistic | undefined {
  const candidates = compatibleReferences(statistic.unit)
    .filter(r => referenceId === undefined || r.id === referenceId)
    .sort((a, b) => a.value - b.value || (a.id < b.id ? -1 : 1))
  if (candidates.length === 0 || !(statistic.value > 0)) return undefined
  const fitting = candidates.filter(r => statistic.value >= r.value)
  const ref = fitting.at(-1) ?? candidates[0]
  if (ref === undefined) return undefined
  const kind = weakest(statistic.kind, 'calculated', ref.basis === 'convention' ? 'estimate' : 'calculated')
  return {
    schemaVersion: 1, id: scaleId(statistic.id, `vs.${ref.id}`), value: statistic.value / ref.value, unit: 'count', kind,
    method: 'stat.method.comparison-ratio', source: `ref.${ref.id}`,
    inputs: [input('value', statistic.value, statistic.unit), input(`ref.${ref.id}`, ref.value, ref.unit)],
  }
}
