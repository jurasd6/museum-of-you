import { en, type Dictionary, type TranslationKey } from './en'
import { pl } from './pl'
import { formatDate, formatNumber, formatPlural, interpolate, resolveLocale } from './format'
import type { Locale, PluralForms } from './types'

export type { Locale, PluralForms, TranslationKey, Dictionary }
export { formatDate, formatNumber, formatPlural, interpolate, resolveLocale }
export { describeExhibitComparison, describeStoryLines, formatYears } from './exhibitCompare'
export { collectionValueLabel } from './collectionLabels'
export {
  SCALE_CAPTION_REDUCED_STEPS,
  SCALE_CAPTION_STEPS,
  scaleCaptionStepAt,
  scaleCaptionText,
  type ScaleCaptionStep,
} from './scaleCaption'
export {
  formatStatisticHeadline,
  formatStatisticInputValue,
  formatStatisticMethod,
  formatStatisticSource,
  formatStatisticUnit,
  habitOfStatistic,
  formatUnitLabel,
  formatValueWithUnit,
  resolveMaybeTranslation,
  resolveStatisticInputLabel,
  resolveStatisticMethodLabel,
  resolveStatisticOrigin,
  roundStatisticValue,
  type FormattedInputItem,
  type FormattedStatisticMethod,
} from './statistics'

export const dictionaries: Record<Locale, Dictionary> = { en, pl }

export function translate(
  locale: Locale,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  const dict = dictionaries[locale] ?? dictionaries.en
  const template = dict[key] ?? dictionaries.en[key]
  return interpolate(template, params)
}
