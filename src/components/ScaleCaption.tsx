import { useTranslation } from '../localization/useTranslation'
import type { Statistic } from '../core/schema'
import { SCALE_CAPTION_REDUCED_STEPS, scaleCaptionText, type ScaleCaptionStep } from '../localization'

/**
 * E3-19: podpis kroku choreografii Scale (bezpieczne pole dolne kadru). `reduced`: tylko kroki 1 i 4 + opis
 * „Pokaż jedną i wszystkie”. Krok wyznacza wywołujący (`scaleCaptionStepAt(t)`).
 */
export function ScaleCaption({
  step,
  statistic,
  unitsPerModel,
  reduced = false,
}: {
  readonly step: ScaleCaptionStep
  readonly statistic: Pick<Statistic, 'id' | 'unit' | 'value' | 'kind'>
  readonly unitsPerModel: number
  readonly reduced?: boolean
}) {
  const { t, locale } = useTranslation()
  const shown: ScaleCaptionStep = reduced && !SCALE_CAPTION_REDUCED_STEPS.includes(step) ? (step < 3 ? 1 : 4) : step
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[14%] z-20 flex flex-col items-center gap-1 px-4 text-center">
      <p
        role="status"
        aria-live="polite"
        data-testid="scale-caption"
        className="rounded-[var(--radius-sm)] bg-[var(--color-hud-bg-glass)] px-3 py-1.5 text-base font-medium text-[var(--color-hud-text-primary)]"
      >
        {scaleCaptionText(shown, statistic, unitsPerModel, locale)}
      </p>
      {reduced && <p className="text-xs text-[var(--color-hud-text-secondary)]">{t('scale.caption.reducedHint')}</p>}
    </div>
  )
}
