import { FUTURE_HORIZONS } from '../statistics'
import type { FutureHorizonYears } from '../app/futureScenarioSession'
import { useTranslation } from '../localization/useTranslation'

export interface FutureHorizonControlsProps {
  years: FutureHorizonYears
  ratePerDay: number
  rateMin: number
  rateMax: number
  rateStep: number
  /** Jednostka stawki dziennej; funkcja pozwala odmienić ją przez aktualną liczbę („8000 kroków”). */
  rateUnitLabel: string | ((ratePerDay: number) => string)
  onYearsChange: (years: FutureHorizonYears) => void
  onRateChange: (ratePerDay: number) => void
}

/** Sala Przyszłości: wybór horyzontu 1/5/10/20/50 + suwak stawki (ROADMAP #9). */
export function FutureHorizonControls({
  years,
  ratePerDay,
  rateMin,
  rateMax,
  rateStep,
  rateUnitLabel,
  onYearsChange,
  onRateChange,
}: FutureHorizonControlsProps) {
  const { t, num } = useTranslation()

  return (
    <div
      data-testid="future-horizon-controls"
      className="space-y-4 border-t border-[var(--color-hud-border)] pt-4"
    >
      <p
        data-testid="future-scenario-disclaimer"
        className="rounded-[var(--radius-sm)] border border-[var(--color-status-estimate-fg)]/40 bg-[var(--color-status-estimate-bg)] px-3 py-2 text-xs font-medium tracking-[0.04em] text-[var(--color-status-estimate-fg)] uppercase"
      >
        {t('future.disclaimer')}
      </p>

      <div className="space-y-2">
        <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase">
          {t('future.horizonTitle')}
        </h3>
        <div
          role="group"
          aria-label={t('future.horizonTitle')}
          className="flex flex-wrap gap-2"
        >
          {FUTURE_HORIZONS.map(horizon => {
            const selected = horizon === years
            return (
              <button
                key={horizon}
                type="button"
                data-testid={`future-horizon-${horizon}`}
                aria-pressed={selected}
                onClick={() => onYearsChange(horizon)}
                className={`min-h-[44px] min-w-[52px] cursor-pointer rounded-[var(--radius-sm)] border px-3 py-2 text-sm font-medium ${
                  selected
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-accent-primary)] text-[var(--color-accent-primary-text)]'
                    : 'border-[var(--color-hud-border)] bg-[var(--color-hud-bg-solid)] text-[var(--color-hud-text-primary)] hover:border-[var(--color-border-strong)]'
                }`}
              >
                {t('future.horizonYears', { years: horizon })}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor="future-rate-slider"
            className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase"
          >
            {t('future.rateTitle')}
          </label>
          <span
            data-testid="future-rate-value"
            className="font-mono-data text-xs text-[var(--color-hud-text-primary)]"
          >
            {num(ratePerDay)} {typeof rateUnitLabel === 'function' ? rateUnitLabel(ratePerDay) : rateUnitLabel}
          </span>
        </div>
        <input
          id="future-rate-slider"
          data-testid="future-rate-slider"
          type="range"
          min={rateMin}
          max={rateMax}
          step={rateStep}
          value={ratePerDay}
          onChange={event => onRateChange(Number(event.target.value))}
          className="h-2 w-full cursor-pointer accent-[var(--color-accent-primary)]"
        />
      </div>
    </div>
  )
}
