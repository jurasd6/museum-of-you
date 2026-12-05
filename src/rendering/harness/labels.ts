import type { Exhibit } from '../../core/schema'
import {
  formatStatisticHeadline,
  formatStatisticUnit,
  resolveMaybeTranslation,
  resolveStatisticOrigin,
} from '../../localization'
import type { EmptyRoomLabel, ExhibitLabel } from '../../museum/exhibits/views'

/** Teksty harnessu (dev-only) — metody i jednostki z i18n EN, bez surowych kluczy na tabliczce. */
const NAMES: Readonly<Record<string, { title: string; noun: string }>> = {
  'coffee.total': { title: 'Cups of coffee', noun: 'cups' },
  'tea.total': { title: 'Cups of tea', noun: 'cups' },
  'water.total': { title: 'Glasses of water', noun: 'glasses' },
  'steps.total': { title: 'Steps walked', noun: 'steps' },
  'reading-pages.total': { title: 'Pages read', noun: 'pages' },
  'life.days': { title: 'Days of life', noun: 'days' },
  'sleep.hours': { title: 'Hours of sleep', noun: 'hours' },
  'screen.hours': { title: 'Hours on screens', noun: 'hours' },
  'work-study.hours': { title: 'Hours of work and study', noun: 'hours' },
  'music.hours': { title: 'Hours of music', noun: 'hours' },
}
const KIND = { fact: 'FACT', calculated: 'CALCULATED', estimate: 'ESTIMATE' } as const

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 0 })

export function harnessLabel(exhibit: Exhibit): ExhibitLabel {
  const { statistic, scale } = exhibit
  const named = NAMES[statistic.id.replace(/\.year-/, '.')]
  // Tytuł z katalogu i18n eksponatu (np. Scenariusz przyszłości); surowe id statystyki tylko w ostateczności.
  const translated = resolveMaybeTranslation(exhibit.title, 'en')
  const hasCatalogTitle = translated !== exhibit.title
  const known = {
    title: hasCatalogTitle ? translated : (named?.title ?? translated),
    noun: named?.noun ?? statistic.unit,
  }
  const headline = formatStatisticHeadline(statistic, 'en')
  const unitLabel = formatStatisticUnit(statistic, headline.rounded, 'en', 'short')
  const method = resolveStatisticOrigin(statistic.method, 'en')
  const legend = scale && scale.unitsPerModel > 1
    ? `1 model = ${number.format(scale.unitsPerModel)} ${known.noun}` + (scale.remainder > 0 ? ` · +${number.format(scale.remainder)} shown apart` : '')
    : undefined
  const what = resolveMaybeTranslation(exhibit.description, 'en')
  return {
    title: known.title,
    ...(what && !/^[a-z][a-z0-9-]*(\.[a-z0-9-]+)+$/i.test(what) && { what }),
    value: `${headline.formatted} ${unitLabel}`.trim(),
    kindLabel: KIND[statistic.kind],
    method,
    ...(legend && { scaleLegend: legend }),
    hint: '[E] Details',
  }
}

/** Tabliczka pustej sali (klucz `room.empty` po stronie aplikacji). */
export function harnessEmptyRoom(): EmptyRoomLabel {
  return { title: 'No data for this room yet', description: 'Add more details about your life to fill it.' }
}
