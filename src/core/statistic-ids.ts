// D-017. Każda stawka .rate dotyczy dnia, także przy deklaracji tygodniowej.
export const SLICE_STATISTIC_IDS = [
  'coffee.total', 'tea.total', 'water.total', 'reading-pages.total', 'steps.total',
  'sleep.hours', 'work-study.hours', 'screen.hours', 'music.hours', 'movement.hours', 'life.days',
  'coffee.rate', 'tea.rate', 'water.rate', 'reading-pages.rate', 'steps.rate',
  'sleep.rate', 'work-study.rate', 'screen.rate', 'music.rate', 'movement.rate',
] as const

export type SliceStatisticId = typeof SLICE_STATISTIC_IDS[number]

// D-018. Zastępniki sum przy nieznanym początku aktywności (rate × 365,25) oraz godziny dnia roboczego.
// Nawyki: .year-total tylko bez .total. Czasy: .year-hours zawsze przy znanej stawce, .hours tylko przy znanym początku.
export const SLICE_DERIVED_STATISTIC_IDS = [
  'coffee.year-total', 'tea.year-total', 'water.year-total', 'reading-pages.year-total', 'steps.year-total',
  'sleep.year-hours', 'work-study.year-hours', 'screen.year-hours', 'music.year-hours', 'movement.year-hours',
  'work-study.workday-hours',
] as const

export type SliceDerivedStatisticId = typeof SLICE_DERIVED_STATISTIC_IDS[number]
