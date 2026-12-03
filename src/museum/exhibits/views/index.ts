import { LifeTimelineView } from './LifeTimelineView'
import { MonumentalCounterView } from './MonumentalCounterView'
import { ObjectWallView } from './ObjectWallView'
import type { ExhibitView } from './types'

export type { EmptyRoomLabel, EmptyRoomLabels, ExhibitLabel, ExhibitLabels, ExhibitView, ExhibitViewProps } from './types'
export { Plaque, PlaqueStand } from './Plaque'
export { objectWallLayout } from './wall-layout'
export { timelineLayout } from './timeline-layout'

/**
 * Rejestr widoków: stabilny `type` eksponatu → komponent `View({ exhibit })` (+ opcjonalny `label` z tekstami tabliczki).
 * Para z `exhibitDefinitions` — test zgodności pilnuje, by oba rejestry miały te same typy.
 */
export const exhibitViews: Readonly<Record<string, ExhibitView>> = Object.freeze({
  'object-wall': ObjectWallView,
  'life-timeline': LifeTimelineView,
  'monumental-counter': MonumentalCounterView,
})

export function getExhibitView(type: string): ExhibitView | undefined {
  return Object.hasOwn(exhibitViews, type) ? exhibitViews[type] : undefined
}
