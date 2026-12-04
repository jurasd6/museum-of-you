import type { Locale, TranslationKey } from '../localization'
import {
  formatStatisticHeadline,
  formatStatisticMethod,
  formatUnitLabel,
  resolveMaybeTranslation,
  translate,
} from '../localization'
import type { EmptyRoomLabel, ExhibitLabel, ExhibitLabels, EmptyRoomLabels } from '../museum/exhibits/views'
import type { Exhibit } from '../core/schema'

type NumFn = (value: number, options?: Intl.NumberFormatOptions) => string

/** Etykiety tabliczek 3D i pustych sal — wyłącznie z i18n (bez literałów w rendererze). */
export function createMuseumSceneLabels(
  locale: Locale,
  num: NumFn,
): { exhibitLabels: ExhibitLabels; emptyRoomLabel: EmptyRoomLabels } {
  const t = (key: TranslationKey, params?: Record<string, string | number>) => translate(locale, key, params)

  const exhibitLabels: ExhibitLabels = (exhibit: Exhibit): ExhibitLabel => {
    const title = resolveMaybeTranslation(exhibit.title, locale)
    const headline = formatStatisticHeadline(exhibit.statistic, locale)
    const unitLabel = formatUnitLabel(headline.rounded, exhibit.statistic.unit, locale)
    const method = formatStatisticMethod(exhibit.statistic, locale)
    const scaleLegend =
      exhibit.scale && exhibit.scale.unitsPerModel > 1
        ? t('panel.scaleRule', {
            units: `${num(exhibit.scale.unitsPerModel)} ${formatUnitLabel(exhibit.scale.unitsPerModel, exhibit.statistic.unit, locale)}`,
          })
        : undefined
    return {
      title,
      value: `${headline.formatted} ${unitLabel}`.trim(),
      kindLabel: t(`stat.kind.${exhibit.statistic.kind}`),
      method: method.description,
      ...(scaleLegend && { scaleLegend }),
      hint: t('hud.inspectDefault'),
    }
  }

  const emptyRoomLabel: EmptyRoomLabels = (): EmptyRoomLabel => ({
    title: t('room.empty'),
  })

  return { exhibitLabels, emptyRoomLabel }
}