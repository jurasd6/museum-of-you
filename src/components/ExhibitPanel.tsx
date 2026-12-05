import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import type { Exhibit } from '../core/schema'
import type { FutureHorizonYears, FutureScenarioOverride } from '../app/futureScenarioSession'
import {
  formatStatisticHeadline,
  formatStatisticMethod,
  formatStatisticSource,
  formatStatisticUnit,
  collectionValueLabel,
  describeExhibitComparison,
  resolveMaybeTranslation,
} from '../localization'
import { useTranslation } from '../localization/useTranslation'
import { FutureHorizonControls } from './FutureHorizonControls'

interface ExhibitPanelProps {
  exhibit: Exhibit | null
  onClose: () => void
  onEditData: (exhibit: Exhibit) => void
  /** Session controls for future-scenario (E2-12); omitted for other exhibits. */
  futureControls?: FutureScenarioOverride | null
  onFutureControlsChange?: (next: FutureScenarioOverride) => void
}

const KIND_BADGE_CLASS = {
  fact: 'bg-[var(--color-status-fact-bg)] text-[var(--color-status-fact-fg)]',
  calculated: 'bg-[var(--color-status-calculated-bg)] text-[var(--color-status-calculated-fg)]',
  estimate: 'bg-[var(--color-status-estimate-bg)] text-[var(--color-status-estimate-fg)]',
} as const

export function ExhibitPanel({
  exhibit,
  onClose,
  onEditData,
  futureControls = null,
  onFutureControlsChange,
}: ExhibitPanelProps) {
  const { locale, t, num } = useTranslation()
  const titleId = useId()
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!exhibit) return
    closeButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [exhibit, onClose])

  if (!exhibit) return null

  const title = resolveMaybeTranslation(exhibit.title, locale)
  const description = resolveMaybeTranslation(exhibit.description, locale)
  const headline = formatStatisticHeadline(exhibit.statistic, locale)
  const unitLabel = formatStatisticUnit(exhibit.statistic, headline.rounded, locale, 'full')
  const futureRateUnit = exhibit.params?.type === 'future-scenario' ? exhibit.params.rate.unit : exhibit.statistic.unit
  const comparison = describeExhibitComparison(exhibit, locale)
  const collectionValue = collectionValueLabel(exhibit, locale)
  const method = formatStatisticMethod(exhibit.statistic, locale)
  const source = formatStatisticSource(exhibit.statistic.source, locale)
  const showScaleLegend = Boolean(exhibit.scale && exhibit.scale.unitsPerModel > 1)

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      className="fixed inset-x-0 bottom-0 z-30 flex max-h-[65dvh] flex-col rounded-t-[var(--radius-md)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] text-[var(--color-hud-text-primary)] shadow-[var(--shadow-hud)] backdrop-blur-md md:inset-x-auto md:inset-y-4 md:right-4 md:max-h-[calc(100dvh-32px)] md:w-[380px] md:rounded-[var(--radius-md)]"
    >
      {/* 1. Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[var(--color-hud-border)] px-5 py-4">
        <h2
          id={titleId}
          className="font-display text-2xl leading-tight font-medium tracking-[-0.01em]"
        >
          {title}
        </h2>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t('panel.close')}
          className="inline-flex min-h-[36px] min-w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] text-[var(--color-hud-text-secondary)] hover:bg-[var(--color-hud-bg-solid)] hover:text-[var(--color-hud-text-primary)]"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {/* 2. Primary value + unit & 3. Certainty badge */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span className="font-mono-data text-[clamp(2rem,3vw,2.75rem)] leading-[1.05] font-medium tracking-[-0.02em]">
              {collectionValue ?? headline.formatted}
            </span>
            {!collectionValue && (
              <span className="text-sm text-[var(--color-hud-text-secondary)]">{unitLabel}</span>
            )}
          </div>
          <div>
            <span
              className={`inline-block rounded-[var(--radius-xs)] px-2 py-0.5 text-xs font-medium ${KIND_BADGE_CLASS[exhibit.statistic.kind]}`}
            >
              {t(`stat.kind.${exhibit.statistic.kind}`)}
            </span>
          </div>
        </div>

        {/* 4. Description */}
        <p className="text-sm leading-relaxed text-[var(--color-hud-text-secondary)]">
          {description}
        </p>

        {/* 4b. Hall of Future horizon + rate (E2-12) */}
        {exhibit.params?.type === 'future-scenario' &&
          futureControls &&
          onFutureControlsChange && (
            <FutureHorizonControls
              years={futureControls.years}
              ratePerDay={futureControls.ratePerDay}
              rateMin={exhibit.params.slider.min}
              rateMax={exhibit.params.slider.max}
              rateStep={exhibit.params.slider.step}
              rateUnitLabel={(rate: number) =>
                formatStatisticUnit({ id: exhibit.statistic.id, unit: futureRateUnit }, rate, locale, 'short')
              }
              onYearsChange={(years: FutureHorizonYears) =>
                onFutureControlsChange({ ...futureControls, years })
              }
              onRateChange={ratePerDay =>
                onFutureControlsChange({ ...futureControls, ratePerDay })
              }
            />
          )}

        {/* 4c. Comparison (E3-18): model count, days/years — only from exhibit data */}
        {comparison.length > 0 && (
          <div data-testid="exhibit-compare" className="space-y-1 border-t border-[var(--color-hud-border)] pt-4">
            <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase">
              {t('panel.compareTitle')}
            </h3>
            {comparison.map(line => (
              <p key={line} className="text-sm leading-relaxed text-[var(--color-hud-text-secondary)]">
                {line}
              </p>
            ))}
          </div>
        )}

        {/* 5. Physical scale legend (when unitsPerModel > 1) */}
        {showScaleLegend && exhibit.scale && (
          <div className="space-y-1 border-t border-[var(--color-hud-border)] pt-4">
            <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase">
              {t('panel.scaleTitle')}
            </h3>
            <p className="font-mono-data text-sm text-[var(--color-hud-text-primary)]">
              {t('panel.scaleRule', {
                units: `${num(exhibit.scale.unitsPerModel)} ${formatStatisticUnit(exhibit.statistic, exhibit.scale.unitsPerModel, locale, 'short')}`,
              })}
            </p>
            <p className="font-mono-data text-xs text-[var(--color-hud-text-secondary)]">
              {exhibit.scale.remainder > 0
                ? t('panel.scaleBreakdown', {
                    models: num(exhibit.scale.fullModels),
                    remainder: num(exhibit.scale.remainder),
                  })
                : t('panel.scaleExact', { models: num(exhibit.scale.fullModels) })}
            </p>
          </div>
        )}

        {/* 6. Where the number comes from (plain words; calculation folded away) */}
        <div className="space-y-2 border-t border-[var(--color-hud-border)] pt-4">
          <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase">
            {t('panel.originTitle')}
          </h3>
          <p
            data-testid="exhibit-origin"
            className="text-sm leading-relaxed text-[var(--color-hud-text-secondary)]"
          >
            {method.description}
          </p>
          <details data-testid="exhibit-calculation" className="text-xs">
            <summary className="min-h-[32px] cursor-pointer py-1 text-[var(--color-hud-text-secondary)] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
              {t('panel.showCalculation')}
            </summary>
            <div className="space-y-2 pt-2">
              <p className="leading-relaxed text-[var(--color-hud-text-secondary)]">
                {method.calculation}
              </p>
              <p className="font-mono-data rounded-[var(--radius-xs)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-solid)] px-3 py-2 leading-relaxed text-[var(--color-hud-text-primary)]">
                {method.formula}
              </p>
              {method.inputs.length > 0 && (
                <dl className="space-y-1 pt-1">
                  {method.inputs.map(item => (
                    <div key={item.key} className="flex items-baseline justify-between gap-2">
                      <dt className="text-[var(--color-hud-text-secondary)]">{item.label}</dt>
                      <dd className="font-mono-data text-[var(--color-hud-text-primary)]">
                        {item.formattedValue}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </details>
        </div>

        {/* 7. Data source */}
        <div className="space-y-1 border-t border-[var(--color-hud-border)] pt-4">
          <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase">
            {t('panel.sourceTitle')}
          </h3>
          <p className="text-xs text-[var(--color-hud-text-secondary)]">{source}</p>
        </div>
      </div>

      {/* 8. Bottom action */}
      <div className="border-t border-[var(--color-hud-border)] px-5 py-3.5">
        <button
          type="button"
          onClick={() => onEditData(exhibit)}
          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-solid)] px-4 py-2 text-sm font-medium text-[var(--color-hud-text-primary)] hover:opacity-90"
        >
          {t('panel.editData')}
        </button>
      </div>
    </aside>
  )
}
