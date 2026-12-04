import type { Statistic } from '../core/schema'
import { translate, type TranslationKey } from './index'
import { formatNumber } from './format'
import { formatStatisticHeadline, formatStatisticUnit, habitOfStatistic } from './statistics'
import type { Locale } from './types'

/** Czasy kroków choreografii „Od jednej filiżanki do całej instalacji” (installations-mvp §2.6), sekundy. */
export const SCALE_CAPTION_STEPS = [
  { step: 1, from: 0, to: 1.8 },
  { step: 2, from: 1.8, to: 4.2 },
  { step: 3, from: 4.2, to: 7.6 },
  { step: 4, from: 7.6, to: 9.5 },
] as const
export type ScaleCaptionStep = 1 | 2 | 3 | 4

/** Który krok jest aktywny w chwili t (s); poza zakresem: pierwszy lub ostatni. */
export function scaleCaptionStepAt(tSeconds: number): ScaleCaptionStep {
  const hit = SCALE_CAPTION_STEPS.find(s => tSeconds >= s.from && tSeconds < s.to)
  if (hit) return hit.step
  return tSeconds < 0 ? 1 : 4
}

/** Przy prefers-reduced-motion: tylko kroki 1 i 4 (§6.5). */
export const SCALE_CAPTION_REDUCED_STEPS: readonly ScaleCaptionStep[] = [1, 4]

/** Podpis kroku dla aktywnego kandydata; bez znaków wzoru, ≤ 24 znaków na linię w typowych przypadkach. */
export function scaleCaptionText(
  step: ScaleCaptionStep,
  statistic: Pick<Statistic, 'id' | 'unit' | 'value' | 'kind'>,
  unitsPerModel: number,
  locale: Locale,
): string {
  const habit = habitOfStatistic(statistic.id) ?? (statistic.unit === 'hour' ? 'hour' : 'count')
  const headline = formatStatisticHeadline(statistic, locale)
  const unit = formatStatisticUnit(statistic, headline.rounded, locale, 'short')
  if (step === 1) {
    const phrase = translate(locale, ('plaque.model.' + habit + '.one') as TranslationKey)
    return translate(locale, 'scale.caption.step1', { model: phrase.charAt(0).toUpperCase() + phrase.slice(1) })
  }
  if (step === 2) return translate(locale, 'scale.caption.step2')
  const params = { n: headline.formatted, unit, u: formatNumber(unitsPerModel, locale) }
  return translate(locale, step === 3 ? 'scale.caption.step3' : 'scale.caption.step4', params)
}
