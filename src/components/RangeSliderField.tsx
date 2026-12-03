import { useId } from 'react'
import { useTranslation } from '../localization/useTranslation'

interface RangeSliderFieldProps {
  label: string
  value: number | undefined
  placeholderValue: number
  min: number
  max: number
  step: number
  unit: string
  integerOnly?: boolean
  onChange: (value: number | undefined) => void
}

export function RangeSliderField({
  label,
  value,
  placeholderValue,
  min,
  max,
  step,
  unit,
  integerOnly = false,
  onChange,
}: RangeSliderFieldProps) {
  const { t } = useTranslation()
  const inputId = useId()
  const errorId = useId()

  const displayValue = value ?? placeholderValue
  const isOutOfRange = value !== undefined && (value < min || value > max || Number.isNaN(value))
  const isNotInteger = integerOnly && value !== undefined && !Number.isInteger(value)
  const hasError = isOutOfRange || isNotInteger

  const handleNumberChange = (raw: string) => {
    if (raw.trim() === '') {
      onChange(undefined)
      return
    }
    const parsed = Number(raw)
    if (Number.isFinite(parsed)) {
      onChange(parsed)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[var(--color-text-primary)]"
        >
          {label}
        </label>
        <div className="flex items-center gap-2">
          <input
            id={inputId}
            type="number"
            min={min}
            max={max}
            step={step}
            value={value ?? ''}
            placeholder={String(placeholderValue)}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : undefined}
            onChange={e => handleNumberChange(e.target.value)}
            className="font-mono-data min-h-[44px] w-24 rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-right text-base text-[var(--color-text-primary)] focus:border-[var(--color-border-strong)]"
          />
          <span className="font-mono-data text-xs text-[var(--color-text-muted)]">
            {unit}
          </span>
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, displayValue))}
        aria-label={label}
        onChange={e => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer accent-[var(--color-accent-primary)]"
      />

      <div className="font-mono-data flex justify-between text-xs text-[var(--color-text-muted)]">
        <span>{min}</span>
        <span>{max}</span>
      </div>

      {hasError && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[var(--color-status-danger-fg)]"
        >
          {isNotInteger
            ? t('onboarding.validation.integer')
            : t('onboarding.validation.range', { min, max })}
        </p>
      )}
    </div>
  )
}
