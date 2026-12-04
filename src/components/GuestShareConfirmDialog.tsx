import { useEffect, useId, useRef } from 'react'
import { useTranslation } from '../localization/useTranslation'

interface GuestShareConfirmDialogProps {
  onConfirm: () => void
  onCancel: () => void
}

/** Confirm before `#m=` replaces an in-memory private museum session (R-03 W1 / F-11). */
export function GuestShareConfirmDialog({
  onConfirm,
  onCancel,
}: GuestShareConfirmDialogProps) {
  const { t } = useTranslation()
  const titleId = useId()
  const descId = useId()
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    cancelRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCancel()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div
      data-testid="guest-share-confirm-backdrop"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        data-testid="guest-share-confirm-dialog"
        className="w-full max-w-[420px] rounded-[var(--radius-md)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-solid)] p-5 text-[var(--color-hud-text-primary)] shadow-[var(--shadow-hud)]"
      >
        <h2 id={titleId} className="font-display text-xl font-medium tracking-[-0.01em]">
          {t('guest.shareConfirmTitle')}
        </h2>
        <p
          id={descId}
          className="mt-2 text-sm leading-relaxed text-[var(--color-hud-text-secondary)]"
        >
          {t('guest.shareConfirmBody')}
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            data-testid="guest-share-confirm-cancel"
            onClick={onCancel}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-4 text-sm text-[var(--color-hud-text-primary)] hover:bg-white/10"
          >
            {t('guest.shareConfirmCancel')}
          </button>
          <button
            type="button"
            data-testid="guest-share-confirm-enter"
            onClick={onConfirm}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-hud-text-primary)] bg-white/10 px-4 text-sm font-medium text-[var(--color-hud-text-primary)] hover:bg-white/15"
          >
            {t('guest.shareConfirmEnter')}
          </button>
        </div>
      </div>
    </div>
  )
}
