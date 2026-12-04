/** Typy eksponatów z generatora MVP v2 (E2-05); `atrium-sculpture` rysuje renderer, nie rejestr widoków. */
export const GENERATOR_EXHIBIT_TYPES = [
  'object-wall',
  'object-stack',
  'monumental-counter',
  'life-timeline',
  'wall-of-days',
  'week-168',
  'hourglass',
  'activity-clocks',
  'screen-wall',
  'hours-corridor',
  'cinema-screen',
  'spatial-chart',
  'future-scenario',
  'scale-room',
  'physical-comparison',
  'method-kiosk',
] as const

export type GeneratorExhibitType = (typeof GENERATOR_EXHIBIT_TYPES)[number]

/** Typy z pełnym widokiem proceduralnym (E2-09). */
export const FULL_EXHIBIT_VIEWS = GENERATOR_EXHIBIT_TYPES

/** Placeholdery wycofane — lista pusta po E2-09. */
export const MVP_PLACEHOLDER_VIEWS = [] as const
