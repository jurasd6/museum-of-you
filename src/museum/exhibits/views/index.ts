import { LifeTimelineView } from './LifeTimelineView'
import { MonumentalCounterView } from './MonumentalCounterView'
import { ObjectWallView } from './ObjectWallView'
import { PlaceholderExhibitView } from './PlaceholderExhibitView'
import { GENERATOR_EXHIBIT_TYPES, MVP_PLACEHOLDER_VIEWS } from './mvp-types'
import type { ExhibitView } from './types'

export type { EmptyRoomLabel, EmptyRoomLabels, ExhibitLabel, ExhibitLabels, ExhibitView, ExhibitViewProps } from './types'
export { GENERATOR_EXHIBIT_TYPES, MVP_PLACEHOLDER_VIEWS } from './mvp-types'
export { Plaque, PlaqueStand } from './Plaque'
export { PlaceholderExhibitView } from './PlaceholderExhibitView'
export { objectWallLayout } from './wall-layout'
export { timelineLayout } from './timeline-layout'

const placeholderEntries = Object.fromEntries(
  MVP_PLACEHOLDER_VIEWS.map(type => [type, PlaceholderExhibitView]),
) as Record<string, ExhibitView>

/**
 * Rejestr widoków: stabilny `type` eksponatu → komponent `View({ exhibit })` (+ opcjonalny `label` z tekstami tabliczki).
 * `exhibitDefinitions` (slice v1) ⊂ typy generatora MVP; brakujące typy mają placeholder do czasu pełnej sztuki.
 */
export const exhibitViews: Readonly<Record<string, ExhibitView>> = Object.freeze({
  'object-wall': ObjectWallView,
  'life-timeline': LifeTimelineView,
  'monumental-counter': MonumentalCounterView,
  ...placeholderEntries,
})

/** Każdy typ z generatora (bez rzeźby atrium) ma widok w rejestrze. */
export function assertGeneratorViewsRegistered(): void {
  for (const type of GENERATOR_EXHIBIT_TYPES) {
    if (!Object.hasOwn(exhibitViews, type)) throw new Error(`missing exhibit view: ${type}`)
  }
}

export function getExhibitView(type: string): ExhibitView | undefined {
  return Object.hasOwn(exhibitViews, type) ? exhibitViews[type] : undefined
}
