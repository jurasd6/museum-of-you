import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  RefreshCw,
  X,
} from 'lucide-react'
import type { MuseumSnapshot, SharePackage, Statistic } from '../core/schema'
import {
  formatStatisticHeadline,
  formatStatisticMethod,
  formatStatisticSource,
  formatUnitLabel,
} from '../localization'
import { useTranslation } from '../localization/useTranslation'
import {
  buildSharePackage,
  encodeShareFragment,
  exportShareFile,
  previewShare,
  shareChoices,
} from '../sharing'
import {
  buildPublicShareDownload,
  describeDataError,
  extractDataErrorCode,
  generatePublicSeed,
  triggerTextDownload,
} from '../app/persistence'
import type { DataCode } from '../profiles'

export interface ShareDialogProps {
  open: boolean
  snapshot: MuseumSnapshot
  onClose: () => void
}

export function ShareDialog({ open, snapshot, onClose }: ShareDialogProps) {
  const { locale, t, num } = useTranslation()
  const titleId = useId()
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const candidates = useMemo(() => shareChoices(snapshot), [snapshot])

  const [selectedRooms, setSelectedRooms] = useState<Set<string>>(
    () => new Set(['atrium']),
  )
  const [selectedStatIds, setSelectedStatIds] = useState<Set<string>>(
    () => new Set(),
  )
  const [publicSeed, setPublicSeed] = useState<number>(() =>
    generatePublicSeed(snapshot.config.seed),
  )
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)
  const [copySuccess, setCopySuccess] = useState(false)
  const [shareErrorCode, setShareErrorCode] = useState<DataCode | null>(null)
  const [showRawJson, setShowRawJson] = useState(false)

  // Reset to safe empty defaults every time the dialog opens
  useEffect(() => {
    if (!open) return
    setSelectedRooms(new Set(['atrium']))
    setSelectedStatIds(new Set())
    setPublicSeed(generatePublicSeed(snapshot.config.seed))
    setCopiedUrl(null)
    setCopySuccess(false)
    setShareErrorCode(null)
    setShowRawJson(false)
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, snapshot.config.seed, onClose])

  const approvedStatistics: Statistic[] = useMemo(
    () => candidates.filter(stat => selectedStatIds.has(stat.id)),
    [candidates, selectedStatIds],
  )

  const orderedRooms = useMemo(
    () => snapshot.config.rooms.filter(r => r === 'atrium' || selectedRooms.has(r)),
    [snapshot.config.rooms, selectedRooms],
  )

  const preview: SharePackage | null = useMemo(() => {
    try {
      const pkg = buildSharePackage(snapshot, {
        rooms: orderedRooms as SharePackage['rooms'],
        publicSeed,
        statistics: approvedStatistics,
      })
      return previewShare(pkg)
    } catch {
      return null
    }
  }, [snapshot, orderedRooms, publicSeed, approvedStatistics])

  if (!open) return null

  const toggleRoom = (room: string) => {
    if (room === 'atrium') return
    setCopiedUrl(null)
    setCopySuccess(false)
    setShareErrorCode(null)
    setSelectedRooms(prev => {
      const next = new Set(prev)
      if (next.has(room)) next.delete(room)
      else next.add(room)
      return next
    })
  }

  const toggleStatistic = (statId: string, forceValue?: boolean) => {
    setCopiedUrl(null)
    setCopySuccess(false)
    setShareErrorCode(null)
    setSelectedStatIds(prev => {
      const next = new Set(prev)
      const shouldInclude = forceValue ?? !next.has(statId)
      if (shouldInclude) next.add(statId)
      else next.delete(statId)
      return next
    })
  }

  const handleRegenerateSeed = () => {
    setCopiedUrl(null)
    setCopySuccess(false)
    setShareErrorCode(null)
    setPublicSeed(generatePublicSeed(snapshot.config.seed))
  }

  const handleCopyLink = async () => {
    if (!preview) return
    setShareErrorCode(null)
    setCopySuccess(false)
    try {
      const base =
        typeof window !== 'undefined' ? window.location.href : 'https://museum.local/'
      const fragment = await encodeShareFragment(preview, base)
      const parsed = new URL(base)
      parsed.hash = ''
      const fullUrl = `${parsed.href}${fragment}`
      setCopiedUrl(fullUrl)

      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        try {
          await navigator.clipboard.writeText(fullUrl)
        } catch {
          // Clipboard permission may be restricted; the read-only URL box remains visible.
        }
      }
      setCopySuccess(true)
    } catch (error) {
      setShareErrorCode(extractDataErrorCode(error, 'url-too-long'))
    }
  }

  const handleDownloadPublicFile = () => {
    if (!preview) return
    setShareErrorCode(null)
    try {
      const json = exportShareFile(preview)
      const download = buildPublicShareDownload(json, snapshot.name)
      triggerTextDownload(download.filename, download.content)
    } catch (error) {
      setShareErrorCode(extractDataErrorCode(error, 'too-large'))
    }
  }

  return (
    <div
      data-testid="share-dialog-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="share-dialog"
        className="flex max-h-[calc(100dvh-32px)] w-full max-w-[700px] flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-solid)] text-[var(--color-hud-text-primary)] shadow-[var(--shadow-hud)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-hud-border)] px-5 py-4">
          <div>
            <h2
              id={titleId}
              className="font-display text-2xl font-medium tracking-[-0.01em]"
            >
              {t('share.title')}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-hud-text-secondary)]">
              {t('share.subtitle')}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            data-testid="share-close-btn"
            onClick={onClose}
            aria-label={t('share.close')}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] text-[var(--color-hud-text-secondary)] hover:bg-white/10 hover:text-[var(--color-hud-text-primary)]"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* 1. Room selection */}
          <section aria-label={t('share.roomsTitle')} className="space-y-2.5">
            <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase">
              {t('share.roomsTitle')}
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {snapshot.config.rooms.map(roomKind => {
                const isAtrium = roomKind === 'atrium'
                const checked = isAtrium || selectedRooms.has(roomKind)
                return (
                  <label
                    key={roomKind}
                    className={`flex min-h-[44px] items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-sm ${
                      checked
                        ? 'border-[var(--color-hud-text-primary)] bg-white/10'
                        : 'border-[var(--color-hud-border)]'
                    } ${isAtrium ? 'opacity-85' : 'cursor-pointer hover:bg-white/5'}`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        data-testid={`share-room-${roomKind}`}
                        checked={checked}
                        disabled={isAtrium}
                        onChange={() => toggleRoom(roomKind)}
                        className="h-4 w-4 accent-[var(--color-hud-text-primary)]"
                      />
                      <span>{t(`room.kind.${roomKind}`)}</span>
                    </span>
                    {isAtrium && (
                      <span className="text-[11px] text-[var(--color-hud-text-secondary)]">
                        {t('share.roomRequired')}
                      </span>
                    )}
                  </label>
                )
              })}
            </div>
          </section>

          {/* 2. Statistics selection (default empty) */}
          <section aria-label={t('share.statsTitle')} className="space-y-2.5">
            <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase">
              {t('share.statsTitle')}
            </h3>

            {candidates.length === 0 ? (
              <p className="rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3 py-3 text-xs text-[var(--color-hud-text-secondary)]">
                {t('share.noStatsAvailable')}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {candidates.map(stat => {
                  const isChecked = selectedStatIds.has(stat.id)
                  const headline = formatStatisticHeadline(stat, locale)
                  const unitLabel = formatUnitLabel(headline.rounded, stat.unit, locale)
                  const method = formatStatisticMethod(stat, locale)
                  const source = formatStatisticSource(stat.source, locale)

                  return (
                    <li
                      key={stat.id}
                      data-testid={`share-stat-item-${stat.id}`}
                      className={`rounded-[var(--radius-sm)] border p-3 ${
                        isChecked
                          ? 'border-[var(--color-hud-text-primary)] bg-white/10'
                          : 'border-[var(--color-hud-border)] bg-white/[0.02]'
                      }`}
                    >
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          data-testid={`share-stat-${stat.id}`}
                          checked={isChecked}
                          onChange={() => toggleStatistic(stat.id)}
                          className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-hud-text-primary)]"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-mono-data text-sm font-medium">
                              {stat.id}
                            </span>
                            <span className="font-mono-data text-sm font-semibold">
                              {headline.formatted} {unitLabel}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--color-hud-text-secondary)]">
                            {source} · {t('share.statAsOf', { date: snapshot.config.statistics.asOf })}
                          </p>
                          <p className="text-xs text-[var(--color-hud-text-secondary)]">
                            {method.description}
                          </p>
                          <p className="font-mono-data text-[11px] text-[var(--color-hud-text-primary)]">
                            {method.formula}
                          </p>
                        </div>
                      </label>

                      {method.inputs.length > 0 && (
                        <div className="mt-2.5 border-t border-[var(--color-hud-border)] pt-2 pl-7">
                          <p className="mb-1 text-[11px] text-[var(--color-hud-text-secondary)]">
                            {t('share.statInputsTitle')}
                          </p>
                          <ul className="space-y-1">
                            {method.inputs.map(inputItem => (
                              <li key={inputItem.key}>
                                <label className="flex cursor-pointer items-center justify-between gap-2 text-xs">
                                  <span className="flex items-center gap-2">
                                    <input
                                      type="checkbox"
                                      data-testid={`share-stat-input-${stat.id}-${inputItem.key}`}
                                      checked={isChecked}
                                      onChange={e =>
                                        toggleStatistic(stat.id, e.target.checked)
                                      }
                                      className="h-3.5 w-3.5 accent-[var(--color-hud-text-primary)]"
                                    />
                                    <span className="text-[var(--color-hud-text-secondary)]">
                                      {inputItem.label}
                                    </span>
                                  </span>
                                  <span className="font-mono-data text-[var(--color-hud-text-primary)]">
                                    {inputItem.formattedValue}
                                  </span>
                                </label>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* Public seed */}
          <section className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-3.5 py-2.5">
            <div>
              <p className="text-xs font-medium">{t('share.seedLabel')}</p>
              <p className="text-[11px] text-[var(--color-hud-text-secondary)]">
                {t('share.seedHint')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                data-testid="share-public-seed"
                className="font-mono-data rounded-[var(--radius-xs)] border border-[var(--color-hud-border)] px-2 py-1 text-xs"
              >
                {publicSeed}
              </span>
              <button
                type="button"
                data-testid="share-regenerate-seed-btn"
                onClick={handleRegenerateSeed}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-2.5 text-xs hover:bg-white/10"
              >
                <RefreshCw size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>{t('share.seedRegenerate')}</span>
              </button>
            </div>
          </section>

          {/* 3. Exact preview of link payload (previewShare) */}
          <section
            aria-label={t('share.previewTitle')}
            data-testid="share-preview"
            className="space-y-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-black/25 p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase">
                {t('share.previewTitle')}
              </h3>
              {preview && (
                <button
                  type="button"
                  data-testid="share-toggle-json-btn"
                  onClick={() => setShowRawJson(v => !v)}
                  className="cursor-pointer text-xs underline underline-offset-2 text-[var(--color-hud-text-secondary)] hover:text-[var(--color-hud-text-primary)]"
                >
                  {t('share.previewJsonToggle')}
                </button>
              )}
            </div>

            {preview && (
              <div className="space-y-2 text-xs">
                <p className="font-mono-data text-[var(--color-hud-text-primary)]">
                  {t('share.previewSummary', {
                    rooms: num(preview.rooms.length),
                    stats: num(preview.statistics.values.length),
                    seed: String(preview.seed),
                  })}
                </p>
                <p className="text-[var(--color-hud-text-secondary)]">
                  {preview.rooms.map(r => t(`room.kind.${r}`)).join(' · ')} ·{' '}
                  {t('share.statAsOf', { date: preview.statistics.asOf })}
                </p>
                {preview.statistics.values.length > 0 && (
                  <ul className="space-y-1 border-t border-[var(--color-hud-border)] pt-2">
                    {preview.statistics.values.map(s => (
                      <li
                        key={s.id}
                        className="font-mono-data flex flex-wrap items-center justify-between gap-2 text-[11px]"
                      >
                        <span>
                          {s.id} ({s.source})
                        </span>
                        <span>
                          {formatStatisticHeadline(s, locale).formatted}{' '}
                          {formatUnitLabel(
                            formatStatisticHeadline(s, locale).rounded,
                            s.unit,
                            locale,
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {showRawJson && (
                  <pre
                    data-testid="share-preview-json"
                    className="font-mono-data max-h-48 overflow-auto rounded-[var(--radius-xs)] border border-[var(--color-hud-border)] bg-black/40 p-2.5 text-[11px] leading-relaxed text-[var(--color-hud-text-secondary)]"
                  >
                    {JSON.stringify(preview, null, 2)}
                  </pre>
                )}
              </div>
            )}
          </section>

          {/* D-014 Warning BEFORE copy */}
          <div
            role="note"
            data-testid="share-d014-warning"
            className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-[#8A5314]/60 bg-[#3B260C]/60 px-3.5 py-2.5 text-xs leading-relaxed text-[#F5D3A3]"
          >
            <AlertTriangle size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>{t('share.d014Warning')}</p>
          </div>

          {/* Share error alert (e.g. url-too-long or too-large) */}
          {shareErrorCode && (
            <div
              role="alert"
              data-testid="share-error-alert"
              className="rounded-[var(--radius-sm)] border border-red-400/50 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200"
            >
              {describeDataError(shareErrorCode, locale)}
            </div>
          )}

          {/* Read-only generated link box after copying */}
          {copiedUrl && (
            <div className="space-y-1">
              <label className="block text-[11px] text-[var(--color-hud-text-secondary)]">
                {t('share.urlReadyLabel')}
              </label>
              <input
                type="text"
                readOnly
                data-testid="share-generated-url"
                value={copiedUrl}
                onFocus={e => e.currentTarget.select()}
                className="font-mono-data w-full rounded-[var(--radius-xs)] border border-[var(--color-hud-border)] bg-black/40 px-2.5 py-1.5 text-xs text-[var(--color-hud-text-primary)]"
              />
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-col gap-2 border-t border-[var(--color-hud-border)] px-5 py-3.5 sm:flex-row">
          <button
            type="button"
            data-testid="share-copy-btn"
            disabled={!preview}
            onClick={handleCopyLink}
            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-hud-text-primary)] px-4 py-2 text-sm font-medium text-[var(--color-hud-bg-solid)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {copySuccess ? (
              <>
                <Check size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('share.copied')}</span>
              </>
            ) : (
              <>
                <Copy size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('share.copyLink')}</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="share-export-file-btn"
            disabled={!preview}
            onClick={handleDownloadPublicFile}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] px-4 py-2 text-sm font-medium text-[var(--color-hud-text-primary)] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download size={15} strokeWidth={1.5} aria-hidden="true" />
            <span>{t('share.exportPublicFile')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
