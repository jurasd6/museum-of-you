import type { ExhibitDefinition } from '../../../core/contracts'
import { lifeTimelineDefinition } from './life-timeline'
import { monumentalCounterDefinition } from './monumental-counter'
import { objectWallDefinition } from './object-wall'

export { OBJECT_WALL_STATISTIC_IDS, OBJECT_WALL_YEAR_STATISTIC_IDS, TIMELINE_STATISTIC_IDS, COUNTER_STATISTIC_IDS, COUNTER_YEAR_STATISTIC_IDS, COUNTER_LAST_RESORT_IDS } from './statistic-ids'
export { selectPreferred } from './select'
export { objectWallScale, capExhibitScale, defaultUnitsPerModel, representedCount, SINGLE_MAX, ONE_TO_ONE_MAX, GROUPS_OF_10_MAX, BLOCKS_OF_1000_MAX } from './scale'
export type { ExhibitScale } from './scale'
export { objectKindFor, objectKinds, objectWallAccepts, objectWallCount, OBJECT_WALL_CLEARANCE } from './object-wall'
export type { ObjectKind } from './object-wall'

/** Rejestr czystych definicji, stały porządek, indeksowany stabilnym `type`. */
export const exhibitDefinitions: readonly ExhibitDefinition[] = Object.freeze([
  objectWallDefinition,
  lifeTimelineDefinition,
  monumentalCounterDefinition,
])

export function getExhibitDefinition(type: string): ExhibitDefinition | undefined {
  return exhibitDefinitions.find(d => d.type === type)
}

export interface RoomInterior { readonly width: number; readonly depth: number }

/**
 * Czy zmierzony eksponat mieści się w wnętrzu sali (wymiary po odjęciu grubości ścian) z przejściem ≥ clearance.
 * Montaż ścienny: szerokość wzdłuż jednej ściany, głębokość + prześwit w poprzek sali.
 * Montaż podłogowy: eksponat wyśrodkowany, prześwit z każdej strony. Sprawdza obie orientacje.
 */
export function exhibitFitsRoom(measured: ReturnType<ExhibitDefinition['measure']>, interior: RoomInterior): boolean {
  const [w, , d] = measured.size
  const c = measured.clearance
  const fit = (along: number, cross: number) => measured.mount === 'wall'
    ? w <= along && d + c <= cross
    : w + 2 * c <= along && d + 2 * c <= cross
  return fit(interior.width, interior.depth) || fit(interior.depth, interior.width)
}
