import type { Exhibit } from '../core/schema'
import { translate, type TranslationKey } from './index'
import { formatNumber } from './format'
import { formatStatisticUnit, formatUnitLabel, habitOfStatistic } from './statistics'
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
  if (habit === 'steps' || habit === 'reading-pages') {
    lines.push(translate(locale, 'plaque.compare.noRef'))
  }
  return lines
}
