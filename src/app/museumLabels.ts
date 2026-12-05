import type { Locale, TranslationKey } from '../localization'
import {
  collectionValueLabel,
  formatStatisticHeadline,
  formatStatisticMethod,
  formatStatisticUnit,
  resolveMaybeTranslation,
  translate,
} from '../localization'
import type { EmptyRoomLabel, ExhibitLabel, ExhibitLabels, EmptyRoomLabels } from '../museum/exhibits/views'
import type { Exhibit } from '../core/schema'
import type { InputMode } from '../controls/mobile'

type NumFn = (value: number, options?: Intl.NumberFormatOptions) => string

/** Etykiety tabliczek 3D i pustych sal — wyłącznie z i18n (bez literałów w rendererze). */
export function createMuseumSceneLabels(
  locale: Locale,
  num: NumFn,
  inputMode: InputMode = 'desktop',
): { exhibitLabels: ExhibitLabels; emptyRoomLabel: EmptyRoomLabels } {
  const t = (key: TranslationKey, params?: Record<string, string | number>) => translate(locale, key, params)

  const exhibitLabels: ExhibitLabels = (exhibit: Exhibit): ExhibitLabel => {
    const title = resolveMaybeTranslation(exhibit.title, locale)
    const headline = formatStatisticHeadline(exhibit.statistic, locale)
    const unitLabel = formatStatisticUnit(exhibit.statistic, headline.rounded, locale, 'short')
    const method = formatStatisticMethod(exhibit.statistic, locale)
    const scaleLegend =
      exhibit.scale && exhibit.scale.unitsPerModel > 1
        ? t('panel.scaleRule', {
            units: `${num(exhibit.scale.unitsPerModel)} ${formatStatisticUnit(exhibit.statistic, exhibit.scale.unitsPerModel, locale, 'short')}`,
          })
        : undefined
    const what = resolveMaybeTranslation(exhibit.description, locale)
    return {
      title,
      ...(what && !/^[a-z][a-z0-9-]*(\.[a-z0-9-]+)+$/i.test(what) && { what }),
      value: collectionValueLabel(exhibit, locale) ?? `${headline.formatted} ${unitLabel}`.trim(),
      kindLabel: t(`stat.kind.${exhibit.statistic.kind}`),
      method: method.description,
      ...(scaleLegend && { scaleLegend }),
      hint: inputMode === 'desktop' ? t('hud.inspectDefault') : '',
    }
  }

  const emptyRoomLabel: EmptyRoomLabels = (): EmptyRoomLabel => ({
    title: t('room.empty'),
  })

  return { exhibitLabels, emptyRoomLabel }
}
