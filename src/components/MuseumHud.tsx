import { useEffect, useState } from 'react'
import { Map, Menu } from 'lucide-react'
import { useTranslation } from '../localization/useTranslation'

export interface MuseumHudProps {
  currentRoomName?: string
  nearestExhibitId?: string | null
  nearestExhibitTitle?: string | null
  reducedMotion?: boolean
  controlsFadeMs?: number
  guestMode?: boolean
  onBuildOwn?: () => void
  onInspectNearest?: () => void
  onOpenMap: () => void
  onOpenMenu: () => void
}

export function MuseumHud({
  currentRoomName,
  nearestExhibitId = null,
  nearestExhibitTitle,
  reducedMotion = false,
  controlsFadeMs = 8000,
  guestMode = false,
  onBuildOwn,
  onInspectNearest,
  onOpenMap,
  onOpenMenu,
}: MuseumHudProps) {
  const { t } = useTranslation()
  const [controlsVisible, setControlsVisible] = useState(true)

  useEffect(() => {
    if (controlsFadeMs <= 0) {
      setControlsVisible(false)
      return
    }
    setControlsVisible(true)
    const timer = window.setTimeout(() => {
      setControlsVisible(false)
    }, controlsFadeMs)
    return () => window.clearTimeout(timer)
  }, [controlsFadeMs])

  const hasTarget = nearestExhibitId !== null && nearestExhibitId !== undefined
  const promptText = nearestExhibitTitle
    ? t('hud.inspectPrompt', { title: nearestExhibitTitle })
    : t('hud.inspectDefault')

  return (
    <div
      data-testid="museum-hud"
      className="pointer-events-none fixed inset-0 z-10 select-none"
    >
      {/* Top bar: current room pill (+ guest indicator) on the left, Map & Menu buttons on the right */}
      <div className="flex flex-wrap items-start justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div
            data-testid="hud-room-label"
            className="rounded-[var(--radius-xs)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3 py-1.5 text-xs font-medium tracking-wide text-[var(--color-hud-text-primary)] backdrop-blur-md"
          >
            {currentRoomName || t('room.kind.atrium')}
          </div>

          {guestMode && (
            <div
              data-testid="hud-guest-badge"
              className="pointer-events-auto flex max-w-[min(100%,22rem)] flex-col gap-1 rounded-[var(--radius-xs)] border border-[#E3B341]/50 bg-[var(--color-hud-bg-glass)] px-3 py-1.5 text-xs text-[var(--color-hud-text-primary)] backdrop-blur-md"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span>{t('guest.badge')}</span>
                {onBuildOwn && (
                  <button
                    type="button"
                    data-testid="guest-build-own-btn"
                    onClick={onBuildOwn}
                    className="cursor-pointer font-medium text-[#E3B341] underline underline-offset-2 hover:opacity-85"
                  >
                    {t('guest.buildOwn')}
                  </button>
                )}
              </div>
              <p
                role="status"
                data-testid="hud-guest-refresh-notice"
                className="text-[11px] leading-snug text-[var(--color-hud-text-secondary)]"
              >
                {t('guest.refreshNotice')}
              </p>
            </div>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            data-testid="hud-map-btn"
            onClick={onOpenMap}
            aria-label={t('hud.mapButton')}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3 text-xs font-medium text-[var(--color-hud-text-primary)] backdrop-blur-md hover:bg-[var(--color-hud-bg-solid)]"
          >
            <Map size={16} strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden sm:inline">{t('hud.mapButton')}</span>
          </button>

          <button
            type="button"
            data-testid="hud-menu-btn"
            onClick={onOpenMenu}
            aria-label={t('hud.menuButton')}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3 text-xs font-medium text-[var(--color-hud-text-primary)] backdrop-blur-md hover:bg-[var(--color-hud-bg-solid)]"
          >
            <Menu size={16} strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden sm:inline">{t('hud.menuButton')}</span>
          </button>
        </div>
      </div>

      {/* Center reticle & contextual [E] interaction prompt */}
      <div className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center">
        <div
          data-testid="hud-reticle"
          data-active={hasTarget ? 'true' : 'false'}
          aria-hidden="true"
          className={
            hasTarget
              ? 'h-2.5 w-2.5 rounded-full border-[1.5px] border-[var(--color-hud-reticle)] shadow-[0_0_0_1px_var(--color-hud-reticle-outline)]'
              : 'h-1 w-1 rounded-full bg-[var(--color-hud-reticle)] ring-1 ring-[var(--color-hud-reticle-outline)]'
          }
        />

        {hasTarget && (
          <button
            type="button"
            data-testid="hud-interact-prompt"
            onClick={onInspectNearest}
            className="pointer-events-auto mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-hud-text-primary)] shadow-[var(--shadow-hud)] backdrop-blur-md hover:bg-[var(--color-hud-bg-solid)] sm:min-h-[36px]"
          >
            {promptText}
          </button>
        )}
      </div>

      {/* Bottom-right discreet controls help (fades out after controlsFadeMs) */}
      {controlsVisible && (
        <div
          data-testid="hud-controls-help"
          className={`pointer-events-none fixed right-4 bottom-4 hidden rounded-[var(--radius-xs)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3 py-1.5 text-[11px] tracking-wide text-[var(--color-hud-text-secondary)] backdrop-blur-md sm:block ${
            reducedMotion ? '' : 'transition-opacity duration-300'
          }`}
        >
          {t('hud.controlsHelp')}
        </div>
      )}
    </div>
  )
}
