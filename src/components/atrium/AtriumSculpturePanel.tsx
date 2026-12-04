import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import type { Statistic } from '../../core/schema'
import { useTranslation } from '../../localization/useTranslation'
import { BigNumbersList } from './BigNumbersList'

/** E3-19 (§5.2–5.3): panel [E] na rzeźbie atrium — opis rzeźby i „Największe liczby”; bez zmian geometrii. */
export function AtriumSculpturePanel({
  open,
  topStats,
  onClose,
}: {
  readonly open: boolean
  readonly topStats: readonly Statistic[]
  readonly onClose: () => void
}) {
  const { t } = useTranslation()
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      data-testid="sculpture-panel"
      className="fixed inset-x-0 bottom-0 z-30 flex max-h-[65dvh] flex-col rounded-t-[var(--radius-md)] border border-[var(--color-hud-border)] bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] shadow-[var(--shadow-hud)] md:inset-x-auto md:inset-y-4 md:right-4 md:max-h-[calc(100dvh-32px)] md:w-[380px] md:rounded-[var(--radius-md)]"
    >
      <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border-subtle)] px-5 py-4">
        <h2 id={titleId} className="font-display text-2xl leading-tight font-medium tracking-[-0.01em]">
          {t('atrium.sculpture.title')}
        </h2>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t('panel.close')}
          className="inline-flex min-h-[36px] min-w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-subtle)]"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">{t('atrium.sculpture.what')}</p>
        <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">{t('atrium.sculpture.how')}</p>
        <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-4">
          <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-text-muted)] uppercase">
            {t('catalog.atrium.topStats')}
          </h3>
          <BigNumbersList stats={topStats} />
        </div>
      </div>
    </aside>
  )
}
