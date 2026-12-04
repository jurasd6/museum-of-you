import { AlertTriangle } from 'lucide-react'
import { useEffect } from 'react'
import { describeDataError } from '../app/persistence'
import type { DataCode } from '../profiles'
import { useTranslation } from '../localization/useTranslation'

interface HashErrorToastProps {
  readonly code: DataCode
  readonly onDismiss: () => void
}

/**
 * F-20: uszkodzony `#m=` przy aktywnej sesji prywatnej — komunikat w muzeum (sesja nietknięta, jak F-11).
 * Element DOM (poza canvasem), więc nie trafia do eksportu trybu Foto. Zamykany przyciskiem lub Esc.
 */
export function HashErrorToast({ code, onDismiss }: HashErrorToastProps) {
  const { t, locale } = useTranslation()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDismiss])

  return (
    <div
      role="alert"
      data-testid="museum-hash-error"
      className="fixed top-4 left-1/2 z-[60] flex w-[min(92vw,30rem)] -translate-x-1/2 items-start justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--color-status-estimate-fg)]/40 bg-[var(--color-status-estimate-bg)] px-4 py-3 text-sm text-[var(--color-status-estimate-fg)] shadow-md"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle size={18} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-medium">{t('guest.brokenLinkTitle')}</p>
          <p className="text-xs opacity-90">{describeDataError(code, locale)}</p>
        </div>
      </div>
      <button
        type="button"
        data-testid="museum-hash-error-dismiss"
        onClick={onDismiss}
        className="min-h-[36px] cursor-pointer rounded-[var(--radius-sm)] border border-current/30 px-3 py-1 text-xs font-medium hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {t('guest.dismiss')}
      </button>
    </div>
  )
}
