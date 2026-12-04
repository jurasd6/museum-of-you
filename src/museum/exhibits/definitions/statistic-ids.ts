import type { SliceDerivedStatisticId, SliceStatisticId } from '../../../core/statistic-ids'

// Identyfikatory z D-017 i D-018 (typowane stałymi z core) — jedyne miejsce wiązania eksponatów ze statystykami.
export const OBJECT_WALL_STATISTIC_IDS = [
  'coffee.total', 'tea.total', 'water.total', 'pizza.total', 'reading-pages.total', 'steps.total', 'km.total',
] as const satisfies readonly SliceStatisticId[]
export const TIMELINE_STATISTIC_IDS = ['life.days'] as const satisfies readonly SliceStatisticId[]
export const COUNTER_STATISTIC_IDS = ['sleep.hours', 'work-study.hours', 'screen.hours', 'music.hours', 'movement.hours'] as const satisfies readonly SliceStatisticId[]

export const OBJECT_WALL_YEAR_STATISTIC_IDS = [
  'coffee.year-total', 'tea.year-total', 'water.year-total', 'pizza.year-total', 'reading-pages.year-total',
  'steps.year-total', 'km.year-total',
] as const satisfies readonly SliceDerivedStatisticId[]
export const COUNTER_YEAR_STATISTIC_IDS = ['sleep.year-hours', 'work-study.year-hours', 'screen.year-hours', 'music.year-hours', 'movement.year-hours'] as const satisfies readonly SliceDerivedStatisticId[]
/** Ostatnia opcja licznika pracy/nauki, gdy znamy tylko godziny dnia roboczego (bez dni w tygodniu). */
export const COUNTER_LAST_RESORT_IDS = ['work-study.workday-hours'] as const satisfies readonly SliceDerivedStatisticId[]

/** Łańcuch preferencji: pierwszy id obecny w statystykach wygrywa; żaden → pomijamy. */
export type PreferredIds = readonly string[]

const prefix = (id: string) => id.split('.')[0]
export const OBJECT_WALL_PREFERRED: readonly PreferredIds[] = OBJECT_WALL_STATISTIC_IDS.map(id => [id, ...OBJECT_WALL_YEAR_STATISTIC_IDS.filter(y => prefix(y) === prefix(id))])
export const COUNTER_PREFERRED: readonly PreferredIds[] = COUNTER_STATISTIC_IDS.map(id => [
  id,
  ...COUNTER_YEAR_STATISTIC_IDS.filter(y => prefix(y) === prefix(id)),
  ...COUNTER_LAST_RESORT_IDS.filter(y => prefix(y) === prefix(id)),
])
export const TIMELINE_PREFERRED: readonly PreferredIds[] = TIMELINE_STATISTIC_IDS.map(id => [id])
