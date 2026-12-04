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

/** Typy z pełnym widokiem (nie placeholder). */
export const FULL_EXHIBIT_VIEWS = ['object-wall', 'life-timeline', 'monumental-counter'] as const

export const MVP_PLACEHOLDER_VIEWS = GENERATOR_EXHIBIT_TYPES.filter(
  t => !(FULL_EXHIBIT_VIEWS as readonly string[]).includes(t),
) as readonly Exclude<GeneratorExhibitType, (typeof FULL_EXHIBIT_VIEWS)[number]>[]