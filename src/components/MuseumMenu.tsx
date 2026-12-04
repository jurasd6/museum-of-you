import { useEffect, useId, useRef } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Camera,
  Compass,
  Download,
  Home,
  Map,
  Play,
  Save,
  Share2,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import { describeDataError } from '../app/persistence'
import type { MuseumSettings } from '../app/settingsStore'
import { MAX_SENSITIVITY, MIN_SENSITIVITY } from '../app/settingsStore'
import { useAppStore } from '../app/store'
import { useTranslation } from '../localization/useTranslation'
import type { DataCode } from '../profiles'
import { GRAPHICS_QUALITY_OPTIONS } from '../rendering/quality'

export interface MuseumMenuProps {
  open: boolean
  settings: MuseumSettings
  guestMode?: boolean
  canShare?: boolean
  canExportPrivate?: boolean
  isSavedLocally?: boolean
  saveWarningCode?: DataCode | null
  onUpdateSettings: (patch: Partial<MuseumSettings>) => void
  onResume: () => void
  onReturnToAtrium: () => void
  onOpenMap: () => void
  onOpenCatalog: () => void
  onOpenPhoto?: () => void
  onOpenShare?: () => void
  onExportPrivate?: () => void
  onSaveLocal?: () => void
  onBuildOwn?: () => void
  onEditAnswers: () => void
  onExitHome: () => void
}

const QUALITY_OPTIONS = GRAPHICS_QUALITY_OPTIONS

export function MuseumMenu({
  open,
  settings,
  guestMode = false,
  canShare = false,
  canExportPrivate = false,
  isSavedLocally = false,
  saveWarningCode = null,
  onUpdateSettings,
  onResume,
  onReturnToAtrium,
  onOpenMap,
  onOpenCatalog,
  onOpenPhoto,
  onOpenShare,
  onExportPrivate,
  onSaveLocal,
  onBuildOwn,
  onEditAnswers,
  onExitHome,
}: MuseumMenuProps) {
  const { locale, t, num } = useTranslation()
  const setLocale = useAppStore(state => state.setLocale)
  const titleId = useId()
  const sensitivityId = useId()
  const resumeButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    resumeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onResume()
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      previousFocusRef.current?.focus?.()
    }
  }, [open, onResume])

  if (!open) return null

  return (
    <div
      data-testid="museum-menu-backdrop"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="museum-menu"
        className="flex max-h-[calc(100dvh-32px)] w-full max-w-[440px] flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-solid)] text-[var(--color-hud-text-primary)] shadow-[var(--shadow-hud)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-hud-border)] px-5 py-4">
          <h2
            id={titleId}
            className="font-display text-2xl font-medium tracking-[-0.01em]"
          >
            {t('menu.title')}
          </h2>
          <button
            type="button"
            onClick={onResume}
            aria-label={t('menu.close')}
            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] text-[var(--color-hud-text-secondary)] hover:bg-white/10 hover:text-[var(--color-hud-text-primary)]"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Guest banner */}
          {guestMode && (
            <div
              data-testid="menu-guest-notice"
              className="space-y-2.5 rounded-[var(--radius-sm)] border border-[#E3B341]/50 bg-[#3B260C]/50 p-3 text-xs text-[#F5D3A3]"
            >
              <p>{t('menu.guestNotice')}</p>
              <p data-testid="menu-guest-refresh-notice">{t('guest.refreshNotice')}</p>
              {onBuildOwn && (
                <button
                  type="button"
                  data-testid="menu-build-own-btn"
                  onClick={onBuildOwn}
                  className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[#E3B341] px-3 py-1.5 text-xs font-semibold text-[#141413] hover:opacity-90"
                >
                  <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t('menu.buildOwn')}</span>
                </button>
              )}
            </div>
          )}

          {/* Storage / quota warning with private export fallback */}
          {!guestMode && saveWarningCode && (
            <div
              role="alert"
              data-testid="menu-save-warning"
              className="space-y-2 rounded-[var(--radius-sm)] border border-[#8A5314]/70 bg-[#3B260C]/60 p-3 text-xs text-[#F5D3A3]"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle size={15} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
                <p>{describeDataError(saveWarningCode, locale)}</p>
              </div>
              {onExportPrivate && (
                <button
                  type="button"
                  data-testid="menu-quota-export-btn"
                  onClick={onExportPrivate}
                  className="inline-flex min-h-[36px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[#F5D3A3] px-3 py-1.5 text-xs font-semibold text-[#141413] hover:opacity-90"
                >
                  <Download size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t('share.quotaFallbackExport')}</span>
                </button>
              )}
            </div>
          )}

          {/* Primary navigation actions */}
          <nav aria-label={t('menu.title')} className="space-y-2">
            <button
              ref={resumeButtonRef}
              type="button"
              data-testid="menu-resume-btn"
              onClick={onResume}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-hud-text-primary)] px-4 py-2 text-sm font-medium text-[var(--color-hud-bg-solid)] hover:opacity-90"
            >
              <Play size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('menu.resume')}</span>
            </button>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                data-testid="menu-atrium-btn"
                onClick={onReturnToAtrium}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-start gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3.5 py-2 text-sm font-medium text-[var(--color-hud-text-primary)] hover:bg-white/10"
              >
                <Compass size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>{t('menu.returnAtrium')}</span>
              </button>

              <button
                type="button"
                data-testid="menu-map-btn"
                onClick={onOpenMap}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-start gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3.5 py-2 text-sm font-medium text-[var(--color-hud-text-primary)] hover:bg-white/10"
              >
                <Map size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>{t('menu.openMap')}</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="menu-catalog-btn"
              onClick={onOpenCatalog}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-start gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3.5 py-2 text-sm font-medium text-[var(--color-hud-text-primary)] hover:bg-white/10"
            >
              <BookOpen size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{t('menu.openCatalog')}</span>
            </button>

            {onOpenPhoto && (
              <button
                type="button"
                data-testid="menu-photo-btn"
                onClick={onOpenPhoto}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-start gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3.5 py-2 text-sm font-medium text-[var(--color-hud-text-primary)] hover:bg-white/10"
              >
                <Camera size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>{t('menu.openPhoto')}</span>
              </button>
            )}
          </nav>

          {/* Save, Export & Share (private museum only) */}
          {!guestMode && (canShare || canExportPrivate) && (
            <section className="space-y-2 border-t border-[var(--color-hud-border)] pt-4">
              {canShare && onOpenShare && (
                <button
                  type="button"
                  data-testid="menu-share-btn"
                  onClick={onOpenShare}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-start gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3.5 py-2 text-sm font-medium text-[var(--color-hud-text-primary)] hover:bg-white/10"
                >
                  <Share2 size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>{t('menu.share')}</span>
                </button>
              )}

              {canExportPrivate && onExportPrivate && (
                <div className="space-y-1">
                  <button
                    type="button"
                    data-testid="menu-export-private-btn"
                    onClick={onExportPrivate}
                    className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-start gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3.5 py-2 text-sm font-medium text-[var(--color-hud-text-primary)] hover:bg-white/10"
                  >
                    <Download size={15} strokeWidth={1.5} aria-hidden="true" />
                    <span>{t('menu.exportPrivate')}</span>
                  </button>
                  <p className="px-1 text-[11px] text-[var(--color-hud-text-secondary)]">
                    {t('menu.exportPrivateHint')}
                  </p>
                </div>
              )}

              {!isSavedLocally && onSaveLocal && (
                <button
                  type="button"
                  data-testid="menu-save-local-btn"
                  onClick={onSaveLocal}
                  className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-start gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3.5 py-2 text-xs font-medium text-[var(--color-hud-text-primary)] hover:bg-white/10"
                >
                  <Save size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span>{t('menu.saveLocal')}</span>
                </button>
              )}

              {isSavedLocally && (
                <p
                  data-testid="menu-saved-locally-badge"
                  className="px-1 text-[11px] text-[var(--color-hud-text-secondary)]"
                >
                  {t('menu.savedLocally')}
                </p>
              )}
            </section>
          )}

          {/* Settings */}
          <section
            aria-label={t('menu.settingsTitle')}
            className="space-y-4 border-t border-[var(--color-hud-border)] pt-4"
          >
            <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase">
              {t('menu.settingsTitle')}
            </h3>

            {/* Mouse sensitivity */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor={sensitivityId}>{t('settings.sensitivity')}</label>
                <span
                  data-testid="settings-sensitivity-value"
                  className="font-mono-data text-xs text-[var(--color-hud-text-secondary)]"
                >
                  {num(settings.mouseSensitivity, {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}
                  ×
                </span>
              </div>
              <input
                id={sensitivityId}
                data-testid="settings-sensitivity-input"
                type="range"
                min={MIN_SENSITIVITY}
                max={MAX_SENSITIVITY}
                step={0.1}
                value={settings.mouseSensitivity}
                onChange={event =>
                  onUpdateSettings({ mouseSensitivity: Number(event.target.value) })
                }
                className="h-2 w-full cursor-pointer accent-[var(--color-hud-text-primary)]"
              />
            </div>

            {/* Graphics quality */}
            <div className="space-y-1.5">
              <span className="block text-sm">{t('settings.quality')}</span>
              <div
                role="group"
                aria-label={t('settings.quality')}
                className="grid grid-cols-3 gap-1.5"
              >
                {QUALITY_OPTIONS.map(quality => {
                  const active = settings.graphicsQuality === quality
                  return (
                    <button
                      key={quality}
                      type="button"
                      data-testid={`settings-quality-${quality}`}
                      aria-pressed={active}
                      onClick={() => onUpdateSettings({ graphicsQuality: quality })}
                      className={`min-h-[40px] cursor-pointer rounded-[var(--radius-sm)] border px-2 py-1.5 text-xs font-medium ${
                        active
                          ? 'border-[var(--color-hud-text-primary)] bg-[var(--color-hud-text-primary)] text-[var(--color-hud-bg-solid)]'
                          : 'border-[var(--color-hud-border)] text-[var(--color-hud-text-secondary)] hover:bg-white/10 hover:text-[var(--color-hud-text-primary)]'
                      }`}
                    >
                      {t(`settings.quality.${quality}`)}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Reduced motion */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm">{t('settings.reducedMotion')}</p>
                <p className="text-xs text-[var(--color-hud-text-secondary)]">
                  {t('settings.reducedMotionDesc')}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                data-testid="settings-reduced-motion"
                aria-checked={settings.reducedMotion}
                aria-label={t('settings.reducedMotion')}
                onClick={() =>
                  onUpdateSettings({ reducedMotion: !settings.reducedMotion })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-[var(--color-hud-border)] px-0.5 transition-colors ${
                  settings.reducedMotion ? 'bg-[var(--color-hud-text-primary)]' : 'bg-white/10'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full transition-transform ${
                    settings.reducedMotion
                      ? 'translate-x-5 bg-[var(--color-hud-bg-solid)]'
                      : 'translate-x-0 bg-[var(--color-hud-text-primary)]'
                  }`}
                />
              </button>
            </div>

            {/* Language */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm">{t('settings.language')}</span>
              <div
                role="group"
                aria-label={t('settings.language')}
                className="inline-flex rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] p-0.5"
              >
                {(['en', 'pl'] as const).map(code => {
                  const active = locale === code
                  return (
                    <button
                      key={code}
                      type="button"
                      data-testid={`settings-lang-${code}`}
                      aria-pressed={active}
                      onClick={() => setLocale(code)}
                      className={`min-h-[34px] min-w-[44px] cursor-pointer rounded-[var(--radius-xs)] px-2.5 text-xs font-medium uppercase ${
                        active
                          ? 'bg-[var(--color-hud-text-primary)] text-[var(--color-hud-bg-solid)]'
                          : 'text-[var(--color-hud-text-secondary)] hover:text-[var(--color-hud-text-primary)]'
                      }`}
                    >
                      {code}
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Secondary exit / edit actions */}
          <div className="space-y-2 border-t border-[var(--color-hud-border)] pt-4">
            {!guestMode && (
              <button
                type="button"
                data-testid="menu-edit-btn"
                onClick={onEditAnswers}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-start gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3.5 py-2 text-sm font-medium text-[var(--color-hud-text-primary)] hover:bg-white/10"
              >
                <SlidersHorizontal size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>{t('menu.editAnswers')}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="menu-exit-btn"
              onClick={onExitHome}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-start gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3.5 py-2 text-sm font-medium text-[var(--color-hud-text-secondary)] hover:bg-white/10 hover:text-[var(--color-hud-text-primary)]"
            >
              <Home size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{t('menu.exitHome')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
