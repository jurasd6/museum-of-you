import { ActivityClocksView } from './ActivityClocksView'
import { CinemaScreenView } from './CinemaScreenView'
import { FutureScenarioView } from './FutureScenarioView'
import { HourglassView } from './HourglassView'
import { HoursCorridorView } from './HoursCorridorView'
import { LifeTimelineView } from './LifeTimelineView'
import { MethodKioskView } from './MethodKioskView'
import { MonumentalCounterView } from './MonumentalCounterView'
import { ObjectStackView } from './ObjectStackView'
import { ObjectWallView } from './ObjectWallView'
import { PhysicalComparisonView } from './PhysicalComparisonView'
import { ScaleRoomView } from './ScaleRoomView'
import { ScreenWallView } from './ScreenWallView'
import { SpatialChartView } from './SpatialChartView'
import { WallOfDaysView } from './WallOfDaysView'
import { Week168View } from './Week168View'
import { GENERATOR_EXHIBIT_TYPES, MVP_PLACEHOLDER_VIEWS } from './mvp-types'
import type { ExhibitView } from './types'

export type { EmptyRoomLabel, EmptyRoomLabels, ExhibitLabel, ExhibitLabels, ExhibitView, ExhibitViewProps } from './types'
export { GENERATOR_EXHIBIT_TYPES, FULL_EXHIBIT_VIEWS, MVP_PLACEHOLDER_VIEWS } from './mvp-types'
export { Plaque, PlaqueStand } from './Plaque'
export { PlaceholderExhibitView } from './PlaceholderExhibitView'
export { objectWallLayout } from './wall-layout'
export { timelineLayout } from './timeline-layout'
export { sampleScaleReveal, SCALE_REVEAL_DURATION, SCALE_REVEAL_16x9, SCALE_REVEAL_9x16 } from './scale-reveal'
export { sampleScaleTransform, SCALE_TRANSFORM_TOTAL_MS } from './scale-transform'
export { scaleRoomLayout, scaleRoomCandidates } from './scale-layout'

/**
 * Rejestr widoków E2-09: pełne proceduralne widoki PBR dla wszystkich typów generatora MVP
 * (bez `atrium-sculpture` — rysuje renderer).
 */
export const exhibitViews: Readonly<Record<string, ExhibitView>> = Object.freeze({
  'object-wall': ObjectWallView,
  'object-stack': ObjectStackView,
  'monumental-counter': MonumentalCounterView,
  'life-timeline': LifeTimelineView,
  'wall-of-days': WallOfDaysView,
  'week-168': Week168View,
  hourglass: HourglassView,
  'activity-clocks': ActivityClocksView,
  'screen-wall': ScreenWallView,
  'hours-corridor': HoursCorridorView,
  'cinema-screen': CinemaScreenView,
  'spatial-chart': SpatialChartView,
  'future-scenario': FutureScenarioView,
  'scale-room': ScaleRoomView,
  'physical-comparison': PhysicalComparisonView,
  'method-kiosk': MethodKioskView,
})

/** Każdy typ z generatora (bez rzeźby atrium) ma widok w rejestrze. */
export function assertGeneratorViewsRegistered(): void {
  for (const type of GENERATOR_EXHIBIT_TYPES) {
    if (!Object.hasOwn(exhibitViews, type)) throw new Error(`missing exhibit view: ${type}`)
  }
  if (MVP_PLACEHOLDER_VIEWS.length > 0) {
    throw new Error(`unexpected placeholders: ${MVP_PLACEHOLDER_VIEWS.join(',')}`)
  }
}

export function getExhibitView(type: string): ExhibitView | undefined {
  return Object.hasOwn(exhibitViews, type) ? exhibitViews[type] : undefined
}
