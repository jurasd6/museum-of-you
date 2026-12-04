import { useMemo } from 'react'
import {
  PHOTO_ASPECTS,
  PHOTO_FOV_MAX,
  PHOTO_FOV_MIN,
  fitAspectRect,
  type PhotoAspectId,
  type PhotoFileFormat,
} from '../app/photoCapture'
import { useTranslation } from '../localization/useTranslation'

export interface PhotoModeOverlayProps {
  aspectId: PhotoAspectId
  fov: number
  format: PhotoFileFormat
  viewportWidth: number
  viewportHeight: number
  capturing?: boolean
  /** Guest session: keep the refresh-keeps-#m= notice visible while framing (R-03 D2). */
  guestMode?: boolean
  onAspectChange: (id: PhotoAspectId) => void
  onFovChange: (fov: number) => void
  onFormatChange: (format: PhotoFileFormat) => void
  onCapture: () => void
  onExit: () => void
}

/** Letterbox/pillarbox frame + bottom photo toolbar (docs/design/hud.md §6). */
export function PhotoModeOverlay({
  aspectId,
  fov,
  format,
  viewportWidth,
  viewportHeight,
  capturing = false,
  guestMode = false,
  onAspectChange,
  onFovChange,
  onFormatChange,
  onCapture,
  onExit,
}: PhotoModeOverlayProps) {
  const { t } = useTranslation()
  const aspect = PHOTO_ASPECTS.find(a => a.id === aspectId) ?? PHOTO_ASPECTS[0]
  const rect = useMemo(
    () => fitAspectRect(viewportWidth, viewportHeight, aspect.width, aspect.height),
    [viewportWidth, viewportHeight, aspect.width, aspect.height],
  )

  const shade = 'bg-[#141413]/70'

  return (
    <div data-testid="photo-mode" className="pointer-events-none absolute inset-0 z-40">
      {/* Letterbox / pillarbox */}
      <div className="absolute inset-0" aria-hidden="true">
        <div className={`absolute top-0 left-0 right-0 ${shade}`} style={{ height: rect.y }} />
        <div
          className={`absolute bottom-0 left-0 right-0 ${shade}`}
          style={{ height: Math.max(0, viewportHeight - rect.y - rect.height) }}
        />
        <div
          className={`absolute left-0 ${shade}`}
          style={{ top: rect.y, width: rect.x, height: rect.height }}
        />
        <div
          className={`absolute right-0 ${shade}`}
          style={{
            top: rect.y,
            width: Math.max(0, viewportWidth - rect.x - rect.width),
            height: rect.height,
          }}
        />
        <div
          data-testid="photo-frame"
          className="absolute border border-white/35"
          style={{
            left: rect.x,
            top: rect.y,
            width: rect.width,
            height: rect.height,
          }}
        />
      </div>

      {/* Guest refresh notice stays readable in Foto mode (R-03 D2). DOM-only: never part of the canvas capture. */}
      {guestMode && (
        <div className="absolute inset-x-0 top-2 flex justify-center px-3">
          <p
            role="status"
            data-testid="photo-guest-refresh-notice"
            className="pointer-events-none max-w-[min(92vw,28rem)] rounded-[var(--radius-xs)] border border-[#E3B341]/50 bg-[var(--color-hud-bg-glass)] px-3 py-1.5 text-center text-[11px] leading-snug text-[var(--color-hud-text-primary)] backdrop-blur-md"
          >
            {t('guest.refreshNotice')}
          </p>
        </div>
      )}

      {/* Toolbar */}
      <div
        data-testid="photo-toolbar"
        className="pointer-events-auto absolute inset-x-0 bottom-0 flex h-[52px] items-center gap-2 overflow-x-auto border-t border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3 backdrop-blur-md"
      >
        <span className="sr-only">{t('photo.title')}</span>

        <div
          role="group"
          aria-label={t('photo.aspectLabel')}
          className="flex shrink-0 gap-1"
        >
          {PHOTO_ASPECTS.map(item => (
            <button
              key={item.id}
              type="button"
              data-testid={`photo-aspect-${item.id.replace(':', 'x')}`}
              aria-pressed={item.id === aspectId}
              onClick={() => onAspectChange(item.id)}
              className={`min-h-[36px] cursor-pointer rounded-[var(--radius-sm)] border px-2 text-xs font-medium ${
                item.id === aspectId
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-accent-primary)] text-[var(--color-accent-primary-text)]'
                  : 'border-[var(--color-hud-border)] text-[var(--color-hud-text-primary)] hover:border-[var(--color-border-strong)]'
              }`}
            >
              {item.id}
            </button>
          ))}
        </div>

        <label className="flex shrink-0 items-center gap-2 text-xs text-[var(--color-hud-text-secondary)]">
          <span>{t('photo.fovLabel')}</span>
          <input
            data-testid="photo-fov-slider"
            type="range"
            min={PHOTO_FOV_MIN}
            max={PHOTO_FOV_MAX}
            step={1}
            value={fov}
            onChange={e => onFovChange(Number(e.target.value))}
            className="w-24 accent-[var(--color-accent-primary)]"
          />
          <span data-testid="photo-fov-value" className="font-mono-data w-8 text-[var(--color-hud-text-primary)]">
            {fov}°
          </span>
        </label>

        <div role="group" aria-label={t('photo.formatLabel')} className="flex shrink-0 gap-1">
          {(['png', 'jpeg'] as const).map(item => (
            <button
              key={item}
              type="button"
              data-testid={`photo-format-${item}`}
              aria-pressed={format === item}
              onClick={() => onFormatChange(item)}
              className={`min-h-[36px] cursor-pointer rounded-[var(--radius-sm)] border px-2 text-xs font-medium uppercase ${
                format === item
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-hud-bg-solid)] text-[var(--color-hud-text-primary)]'
                  : 'border-[var(--color-hud-border)] text-[var(--color-hud-text-secondary)]'
              }`}
            >
              {item === 'png' ? t('photo.formatPng') : t('photo.formatJpeg')}
            </button>
          ))}
        </div>

        <button
          type="button"
          data-testid="photo-capture-btn"
          disabled={capturing}
          onClick={onCapture}
          className="ml-auto min-h-[40px] cursor-pointer rounded-[var(--radius-sm)] bg-[var(--color-accent-primary)] px-4 text-sm font-medium text-[var(--color-accent-primary-text)] disabled:opacity-60"
        >
          {capturing ? t('photo.capturing') : t('photo.capture')}
        </button>

        <button
          type="button"
          data-testid="photo-exit-btn"
          onClick={onExit}
          className="min-h-[40px] cursor-pointer rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3 text-sm text-[var(--color-hud-text-primary)]"
        >
          {t('photo.exit')}
        </button>
      </div>
    </div>
  )
}
