import type { SliceStatisticId } from '../../../core/statistic-ids'

// Identyfikatory z D-017 (typowane stałą z core). Zapasowe id `.year-total` / `.year-hours` z D-018 trzymamy
// tu jako literały do czasu dopisania ich przez Statistics do src/core/statistic-ids.ts — wtedy zmienić typ i usunąć ten komentarz.
export const OBJECT_WALL_STATISTIC_IDS = ['coffee.total', 'tea.total', 'water.total', 'reading-pages.total', 'steps.total'] as const satisfies readonly SliceStatisticId[]
export const TIMELINE_STATISTIC_IDS = ['life.days'] as const satisfies readonly SliceStatisticId[]
export const COUNTER_STATISTIC_IDS = ['sleep.hours', 'work-study.hours', 'screen.hours', 'music.hours', 'movement.hours'] as const satisfies readonly SliceStatisticId[]

export const OBJECT_WALL_YEAR_STATISTIC_IDS = ['coffee.year-total', 'tea.year-total', 'water.year-total', 'reading-pages.year-total', 'steps.year-total'] as const
/** sleep.hours jest zawsze (estimate od urodzenia), więc sen nie ma zapasowego `.year-hours`. */
export const COUNTER_YEAR_STATISTIC_IDS = ['work-study.year-hours', 'screen.year-hours', 'music.year-hours', 'movement.year-hours'] as const

/** Para (id główne, id zapasowe) — wybierane jest zapasowe tylko wtedy, gdy brakuje głównego. */
export type PreferredId = readonly [primary: string, fallback: string | null]

export const OBJECT_WALL_PREFERRED: readonly PreferredId[] = OBJECT_WALL_STATISTIC_IDS.map((id, i) => [id, OBJECT_WALL_YEAR_STATISTIC_IDS[i] ?? null])
export const COUNTER_PREFERRED: readonly PreferredId[] = COUNTER_STATISTIC_IDS.map(id => [id, COUNTER_YEAR_STATISTIC_IDS.find(y => y.split('.')[0] === id.split('.')[0]) ?? null])
export const TIMELINE_PREFERRED: readonly PreferredId[] = TIMELINE_STATISTIC_IDS.map(id => [id, null])
