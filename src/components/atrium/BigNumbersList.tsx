import type { Statistic } from '../../core/schema'
import {
  formatStatisticHeadline,
  formatStatisticMethod,
  formatStatisticSource,
  formatStatisticUnit,
  resolveMaybeTranslation,
} from '../../localization'
import { useTranslation } from '../../localization/useTranslation'

/** E3-19 (exhibit-copy §5.3.1): największe liczby muzeum jako tekst — katalog i panel rzeźby, bez stojaków 3D. */
export function BigNumbersList({ stats }: { readonly stats: readonly Statistic[] }) {
  const { t, locale } = useTranslation()
  if (stats.length === 0) {
    return <p className="text-sm text-[var(--color-text-muted)]">{t('catalog.atrium.topStats.empty')}</p>
  }
  return (
    <div data-testid="catalog-atrium-topstats">
      <p className="text-xs text-[var(--color-text-muted)]">{t('catalog.atrium.topStats.note')}</p>
      <ul className="mt-2 space-y-2">
        {stats.map(stat => {
          const headline = formatStatisticHeadline(stat, locale)
          const unit = formatStatisticUnit(stat, headline.rounded, locale, 'full')
          const name = resolveMaybeTranslation(`plaque.name.${stat.id.split('.')[0] ?? ''}`, locale)
          const periodKey =
            stat.id.endsWith('.year-total') || stat.id.endsWith('.year-hours')
              ? 'plaque.period.year'
              : stat.id.endsWith('.rate')
                ? 'plaque.period.rate'
                : stat.id.endsWith('.workday-hours')
                  ? 'plaque.period.workday'
                  : 'plaque.period.total'
          return (
            <li key={stat.id} className="space-y-0.5 text-sm">
              <p className="text-[var(--color-text-primary)]">
                <span className="font-medium">{name}</span>
                {' — '}
                <span className="font-mono-data">
                  {headline.formatted} {unit}
                </span>
                {' · '}
                {t(`stat.kind.${stat.kind}`)}
              </p>
              <p className="text-xs text-[var(--color-text-secondary)]">
                {t(periodKey)}. {formatStatisticMethod(stat, locale).description}
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {t('panel.sourceTitle')}: {formatStatisticSource(stat.source, locale)}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
