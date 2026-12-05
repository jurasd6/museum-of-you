import type { Exhibit, Statistic } from '../core/schema'
import { dictionaries, translate, type TranslationKey } from './index'
import { formatNumber } from './format'
import {
  formatStatisticInputValue,
  formatStatisticUnit,
  formatUnitLabel,
  habitOfStatistic,
  resolveStatisticInputLabel,
} from './statistics'
import type { Locale } from './types'

/** Godziny w roku wg konwencji produktu §9 (365,25 doby). */
const YEAR_HOURS = 8766
const MODEL_TYPES = new Set(['object-wall', 'object-stack', 'scale-room'])

/** Lata: poniżej 20 jedno miejsce po przecinku (np. 10,7 roku), od 20 zaokrąglone (decyzja E3-18). */
export function formatYears(years: number, locale: Locale): string {
  const value = years < 20 ? Math.round(years * 10) / 10 : Math.round(years)
  const number = formatNumber(value, locale, { maximumFractionDigits: years < 20 ? 1 : 0 })
  return `${number} ${formatUnitLabel(value, 'year', locale)}`
}

const SKIP_REFS = new Set(['day', 'year', 'year-hours', 'group-of-ten', 'input-statistic'])

function storyOf(exhibit: Exhibit): readonly Statistic[] {
  const p = exhibit.params
  if (!p) return []
  if (p.type === 'physical-comparison') return p.scaleStory
  if (p.type === 'scale-room') return p.candidates[0]?.scaleStory ?? []
  if (p.type === 'monumental-counter') return p.comparisons ?? []
  return []
}

/**
 * E3-19 (exhibit-copy §4 A/B/E): zdania ze statystyk porównań zwróconych przez silnik (`scaleStory`/`compareStatistic`),
 * z wartością i źródłem referencji oraz kwalifikatorem (półoś, dolna granica, przykład). Bez własnych przeliczników.
 */
export function describeStoryLines(story: readonly Statistic[], locale: Locale): string[] {
  const lines: string[] = []
  const intl = locale === 'pl' ? 'pl-PL' : 'en-US'
  for (const s of story) {
    if (s.method === 'stat.method.extent-line' && s.unit === 'km') {
      const len = `${formatNumber(Math.round(s.value * 100) / 100, locale, { maximumFractionDigits: 2 })} ${formatUnitLabel(s.value, 'km', locale)}`
      lines.push(translate(locale, 'plaque.compare.row', { len }))
    } else if (s.method === 'stat.method.groups-of-ten') {
      lines.push(translate(locale, 'plaque.compare.groups', { g: formatNumber(Math.round(s.value), locale) }))
    } else if (s.method === 'stat.method.comparison-ratio') {
      const ref = s.inputs.find(i => i.key.startsWith('ref.'))
      if (!ref) continue
      const id = ref.key.replace('ref.', '')
      if (SKIP_REFS.has(id)) continue
      const params = { ref: resolveStatisticInputLabel(ref.key, locale).label, refValue: formatStatisticInputValue(ref, locale) }
      if (s.value >= 1) {
        const r = s.value < 20 ? Math.round(s.value * 10) / 10 : Math.round(s.value)
        const times = translate(locale, ('plaque.times.' + new Intl.PluralRules(intl).select(r)) as TranslationKey)
        lines.push(translate(locale, 'plaque.compare.ratioUp', { ...params, r: formatNumber(r, locale, { maximumFractionDigits: 1 }), times }))
      } else if (s.value * 100 < 1) {
        lines.push(translate(locale, 'plaque.compare.ratioTiny', params))
      } else {
        lines.push(translate(locale, 'plaque.compare.ratioDown', { ...params, p: formatNumber(Math.round(s.value * 100), locale) }))
      }
      const note = 'plaque.refnote.' + id
      if (Object.hasOwn(dictionaries.en, note)) lines.push(translate(locale, note as TranslationKey))
    }
  }
  return lines
}

/**
 * E3-18 (exhibit-copy §4): zdania „dla porównania”, wyłącznie z danych eksponatu — liczba modeli ze skali,
 * doby/lata z przeliczenia godzin (rok umownie 365,25 dnia). Brak porównania z odległością dla kroków i stron.
 * Porównania z `ref.*` pochodzą z metody comparison-ratio (źródło widać w „Skąd ta liczba”).
 */
export function describeExhibitComparison(exhibit: Exhibit, locale: Locale): string[] {
  const { statistic } = exhibit
  const lines: string[] = []
  const habit = habitOfStatistic(statistic.id)

  if (statistic.unit === 'hour' && !/\.(rate|workday-hours)$/.test(statistic.id) && statistic.value > 0) {
    if (statistic.value >= YEAR_HOURS) {
      lines.push(translate(locale, 'plaque.compare.years', { y: formatYears(statistic.value / YEAR_HOURS, locale) }))
      lines.push(translate(locale, 'plaque.compare.yearConvention'))
    } else if (statistic.value >= 24) {
      lines.push(translate(locale, 'plaque.compare.days', { d: formatNumber(Math.round(statistic.value / 24), locale) }))
    }
  }

  const scale = exhibit.scale
  if (habit && scale && MODEL_TYPES.has(exhibit.type) && scale.fullModels > 0) {
    const model = translate(locale, `plaque.model.${habit}` as TranslationKey)
    const models = formatNumber(scale.fullModels, locale)
    if (scale.unitsPerModel > 1) {
      lines.push(
        translate(locale, 'plaque.compare.model', {
          model,
          models,
          u: formatNumber(scale.unitsPerModel, locale),
          noun: formatStatisticUnit(statistic, scale.unitsPerModel, locale, 'full'),
        }),
      )
    } else {
      lines.push(translate(locale, 'plaque.compare.model1', { model, models }))
    }
  }
  lines.push(...describeStoryLines(storyOf(exhibit), locale))
  // Brak przeliczenia na odległość/wysokość: powód zależy od nawyku (krok → długość kroku, czytanie → format książek).
  if (habit === 'steps') lines.push(translate(locale, 'plaque.compare.noRef.steps'))
  else if (habit === 'reading-pages') lines.push(translate(locale, 'plaque.compare.noRef.reading'))
  return lines
}
