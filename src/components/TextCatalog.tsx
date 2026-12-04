import { ArrowLeft, Box } from 'lucide-react'
import type { Exhibit, MuseumLayout, Statistic } from '../core/schema'
import {
  formatDate,
  formatStatisticHeadline,
  formatStatisticMethod,
  formatStatisticSource,
  formatStatisticUnit,

  describeExhibitComparison,
  resolveMaybeTranslation,
} from '../localization'
import { useTranslation } from '../localization/useTranslation'
import { BrandMark } from './BrandMark'
import { LanguageSwitch } from './LanguageSwitch'
import { buildAtriumSignposts } from './atrium/atriumSignage'

interface TextCatalogProps {
  layout: MuseumLayout
  museumTitle?: string
  foundedOn?: string
  topStats?: readonly Statistic[]
  onEditExhibit?: (exhibit: Exhibit) => void
  onBack?: () => void
  onOpen3D?: () => void
  webGlAvailable?: boolean
}

const KIND_BADGE_CLASS = {
  fact: 'bg-[var(--color-status-fact-bg)] text-[var(--color-status-fact-fg)]',
  calculated: 'bg-[var(--color-status-calculated-bg)] text-[var(--color-status-calculated-fg)]',
  estimate: 'bg-[var(--color-status-estimate-bg)] text-[var(--color-status-estimate-fg)]',
} as const

export function TextCatalog({
  layout,
  museumTitle,
  foundedOn,
  topStats = [],
  onEditExhibit,
  onBack,
  onOpen3D,
  webGlAvailable = false,
}: TextCatalogProps) {
  const { locale, t, num } = useTranslation()
  const displayTitle = museumTitle?.trim() || t('app.untitledMuseum')
  const signposts = buildAtriumSignposts(layout)

  return (
    <div className="min-h-dvh bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <header className="border-b border-[var(--color-border-subtle)]">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-6 lg:px-12">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] px-3 py-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)]"
              >
                <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
                <span>{t('catalog.back')}</span>
              </button>
            )}
            <div className="flex items-center gap-2">
              <BrandMark className="h-5 w-5 text-[var(--color-text-primary)]" />
              <span className="font-display text-lg font-medium tracking-[-0.01em]">
                {displayTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {webGlAvailable && onOpen3D && (
              <button
                type="button"
                onClick={onOpen3D}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-accent-primary)] px-4 py-1.5 text-sm font-medium text-[var(--color-accent-primary-text)] hover:opacity-90"
              >
                <Box size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>{t('catalog.open3d')}</span>
              </button>
            )}
            <LanguageSwitch />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] space-y-10 px-6 py-10 lg:px-12">
        <div className="space-y-2 border-b border-[var(--color-border-subtle)] pb-6">
          <h1 className="font-display text-3xl font-normal tracking-[-0.015em] text-[var(--color-text-primary)]">
            {t('catalog.title')}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            {t('catalog.subtitle')}
          </p>
        </div>

        <div className="space-y-10">
          {layout.rooms.map(room => {
            const roomExhibits = layout.exhibits.filter(exhibit => exhibit.roomId === room.id)
            return (
              <section
                key={room.id}
                aria-labelledby={`room-heading-${room.id}`}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2">
                  <h2
                    id={`room-heading-${room.id}`}
                    className="font-display text-2xl font-medium tracking-[-0.01em] text-[var(--color-text-primary)]"
                  >
                    {t(`room.kind.${room.kind}`)}
                  </h2>
                  <span className="font-mono-data text-xs text-[var(--color-text-muted)]">
                    {t('catalog.exhibitCount', { count: num(roomExhibits.length) })}
                  </span>
                </div>

                {room.kind === 'atrium' && (
                  <div
                    data-testid="catalog-atrium-overview"
                    className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-4"
                  >
                    <p className="font-display text-lg font-medium tracking-[-0.01em]">
                      {displayTitle}
                    </p>
                    {foundedOn && (
                      <p className="text-sm text-[var(--color-text-secondary)]">
                        {t('catalog.atrium.created')}:{' '}
                        <span className="font-mono-data text-[var(--color-text-primary)]">
                          {formatDate(foundedOn, locale)}
                        </span>
                      </p>
                    )}
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      {t('catalog.atrium.symbol')}
                    </p>
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      {t('catalog.atrium.map')}
                    </p>
                    {signposts.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-text-muted)] uppercase">
                          {t('catalog.atrium.signposts')}
                        </h3>
                        <ul className="mt-1 flex flex-wrap gap-2">
                          {signposts.map(sign => (
                            <li
                              key={sign.roomId}
                              className="rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] px-2 py-1 text-sm"
                            >
                              {t(`room.kind.${sign.roomKind}`)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {topStats.length > 0 ? (
                      <div data-testid="catalog-atrium-topstats">
                        <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-text-muted)] uppercase">
                          {t('catalog.atrium.topStats')}
                        </h3>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{t('catalog.atrium.topStats.note')}</p>
                        <ul className="mt-2 space-y-2">
                          {topStats.map(stat => {
                            const headline = formatStatisticHeadline(stat, locale)
                            const unit = formatStatisticUnit(stat, headline.rounded, locale, 'full')
                            const head = stat.id.split('.')[0] ?? ''
                            const nameKey = `plaque.name.${head}`
                            const name = resolveMaybeTranslation(nameKey, locale)
                            const periodKey = stat.id.endsWith('.year-total') || stat.id.endsWith('.year-hours')
                              ? 'plaque.period.year'
                              : stat.id.endsWith('.rate')
                                ? 'plaque.period.rate'
                                : stat.id.endsWith('.workday-hours')
                                  ? 'plaque.period.workday'
                                  : 'plaque.period.total'
                            const how = formatStatisticMethod(stat, locale).description
                            return (
                              <li key={stat.id} className="space-y-0.5 text-sm">
                                <p className="text-[var(--color-text-primary)]">
                                  <span className="font-medium">{name}</span>{' — '}
                                  <span className="font-mono-data">{headline.formatted} {unit}</span>{' · '}
                                  {t(`stat.kind.${stat.kind}`)}
                                </p>
                                <p className="text-xs text-[var(--color-text-secondary)]">{t(periodKey)}. {how}</p>
                                <p className="text-xs text-[var(--color-text-muted)]">
                                  {t('panel.sourceTitle')}: {formatStatisticSource(stat.source, locale)}
                                </p>
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    ) : (
                      <p className="text-sm text-[var(--color-text-muted)]">{t('catalog.atrium.topStats.empty')}</p>
                    )}
                  </div>
                )}

                {roomExhibits.length === 0 && room.kind !== 'atrium' ? (
                  <p className="py-3 text-sm text-[var(--color-text-muted)]">
                    {t('room.empty')}
                  </p>
                ) : roomExhibits.length > 0 ? (
                  <ul className="divide-y divide-[var(--color-border-subtle)] border-b border-[var(--color-border-subtle)]">
                    {roomExhibits.map(exhibit => {
                      const title = resolveMaybeTranslation(exhibit.title, locale)
                      const description = resolveMaybeTranslation(exhibit.description, locale)
                      const headline = formatStatisticHeadline(exhibit.statistic, locale)
                      const unitLabel = formatStatisticUnit(exhibit.statistic, headline.rounded, locale, 'full')
                      const comparison = describeExhibitComparison(exhibit, locale)
                      const method = formatStatisticMethod(exhibit.statistic, locale)
                      const source = formatStatisticSource(exhibit.statistic.source, locale)
                      const showScaleLegend = Boolean(
                        exhibit.scale && exhibit.scale.unitsPerModel > 1,
                      )

                      return (
                        <li key={exhibit.id} className="py-6">
                          <article className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            <div className="space-y-2 lg:col-span-5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-[var(--radius-xs)] px-2 py-0.5 text-xs font-medium ${KIND_BADGE_CLASS[exhibit.statistic.kind]}`}
                                >
                                  {t(`stat.kind.${exhibit.statistic.kind}`)}
                                </span>
                              </div>
                              <h3 className="font-display text-xl font-medium tracking-[-0.01em] text-[var(--color-text-primary)]">
                                {title}
                              </h3>
                              <div className="flex flex-wrap items-baseline gap-2">
                                <span className="font-mono-data text-3xl font-medium tracking-[-0.02em] text-[var(--color-text-primary)]">
                                  {headline.formatted}
                                </span>
                                <span className="text-sm text-[var(--color-text-secondary)]">
                                  {unitLabel}
                                </span>
                              </div>
                              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                                {description}
                              </p>
                              {comparison.map(line => (
                                <p key={line} className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                                  {line}
                                </p>
                              ))}
                              {showScaleLegend && exhibit.scale && (
                                <p className="font-mono-data text-xs text-[var(--color-text-primary)]">
                                  {t('panel.scaleRule', {
                                    units: `${num(exhibit.scale.unitsPerModel)} ${formatStatisticUnit(exhibit.statistic, exhibit.scale.unitsPerModel, locale, 'short')}`,
                                  })}{' '}
                                  ·{' '}
                                  {exhibit.scale.remainder > 0
                                    ? t('panel.scaleBreakdown', {
                                        models: num(exhibit.scale.fullModels),
                                        remainder: num(exhibit.scale.remainder),
                                      })
                                    : t('panel.scaleExact', {
                                        models: num(exhibit.scale.fullModels),
                                      })}
                                </p>
                              )}
                            </div>

                            <div className="space-y-3 lg:col-span-5">
                              <div className="space-y-1">
                                <h4 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-text-muted)] uppercase">
                                  {t('panel.originTitle')}
                                </h4>
                                <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                                  {method.description}
                                </p>
                                <details className="text-xs">
                                  <summary className="min-h-[32px] cursor-pointer py-1 text-[var(--color-text-muted)] hover:underline">
                                    {t('panel.showCalculation')}
                                  </summary>
                                  <p className="py-1 leading-relaxed text-[var(--color-text-secondary)]">
                                    {method.calculation}
                                  </p>
                                  <p className="font-mono-data rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-xs text-[var(--color-text-primary)]">
                                    {method.formula}
                                  </p>
                                </details>
                              </div>
                              <p className="text-xs text-[var(--color-text-muted)]">
                                {t('panel.sourceTitle')}: {source}
                              </p>
                            </div>

                            <div className="flex items-start lg:col-span-2 lg:justify-end">
                              {onEditExhibit && (
                                <button
                                  type="button"
                                  onClick={() => onEditExhibit(exhibit)}
                                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-4 py-2 text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]"
                                >
                                  {t('panel.editData')}
                                </button>
                              )}
                            </div>
                          </article>
                        </li>
                      )
                    })}
                  </ul>
                ) : null}
              </section>
            )
          })}
        </div>
      </main>
    </div>
  )
}
