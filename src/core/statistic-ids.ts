// D-017. Każda stawka .rate dotyczy dnia, także przy deklaracji tygodniowej.
export const SLICE_STATISTIC_IDS = [
  'coffee.total', 'tea.total', 'water.total', 'reading-pages.total', 'steps.total',
  'sleep.hours', 'work-study.hours', 'screen.hours', 'music.hours', 'movement.hours', 'life.days',
  'coffee.rate', 'tea.rate', 'water.rate', 'reading-pages.rate', 'steps.rate',
  'sleep.rate', 'work-study.rate', 'screen.rate', 'music.rate', 'movement.rate',
] as const

export type SliceStatisticId = typeof SLICE_STATISTIC_IDS[number]
