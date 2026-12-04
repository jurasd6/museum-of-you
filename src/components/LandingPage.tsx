import { useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  FolderOpen,
  Lock,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react'
import { quickAnswersToProfile, type QuickAnswers } from '../core/quick'
import {
  formatStatisticHeadline,
  formatUnitLabel,
  translate,
} from '../localization'
import { useTranslation } from '../localization/useTranslation'
import { objectWallScale } from '../museum/exhibits/definitions'
import { calculateStatistics } from '../statistics'
import type { SavedMuseumSummary } from '../app/persistence'
import { describeDataError, extractDataErrorCode } from '../app/persistence'
import type { DataCode } from '../profiles'
import { BrandMark } from './BrandMark'
import { LanguageSwitch } from './LanguageSwitch'

interface LandingPageProps {
  onStartOnboarding: () => void
  /** Fikcyjny profil example-full → budowanie → muzeum 3D (D-022). */
  onExploreDemo?: () => void
  onResumeMuseum?: () => void
  hasSavedMuseum?: boolean
  savedMuseums?: readonly SavedMuseumSummary[]
  onOpenSavedMuseum?: (profileId: string, id: string) => void | Promise<void>
  onDeleteSavedMuseum?: (profileId: string) => void | Promise<void>
  onDeleteAllMuseums?: () => void | Promise<void>
  onImportFile?: (file: File) => Promise<'private' | 'public'>
  hashErrorCode?: DataCode | null
  onDismissHashError?: () => void
}

const EXAMPLE_PROFILE_ANSWERS: QuickAnswers = {
  age: 25,
  coffee: { value: 2, fromAge: 18 },
  sleep: { value: 7.5 },
  screen: { value: 4.5, duringWorkStudy: true },
}

const EXAMPLE_AS_OF = '2026-12-03'

const KIND_BADGE_CLASS = {
  fact: 'bg-[var(--color-status-fact-bg)] text-[var(--color-status-fact-fg)]',
  calculated: 'bg-[var(--color-status-calculated-bg)] text-[var(--color-status-calculated-fg)]',
  estimate: 'bg-[var(--color-status-estimate-bg)] text-[var(--color-status-estimate-fg)]',
} as const

export function LandingPage({
  onStartOnboarding,
  onExploreDemo,
  onResumeMuseum,
  hasSavedMuseum = false,
  savedMuseums = [],
  onOpenSavedMuseum,
  onDeleteSavedMuseum,
  onDeleteAllMuseums,
  onImportFile,
  hashErrorCode = null,
  onDismissHashError,
}: LandingPageProps) {
  const { locale, t, num } = useTranslation()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [confirmDeleteProfileId, setConfirmDeleteProfileId] = useState<string | null>(null)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)
  const [importErrorCode, setImportErrorCode] = useState<DataCode | null>(null)

  const formatTimestamp = (epochMs: number) =>
    new Intl.DateTimeFormat(locale === 'pl' ? 'pl-PL' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(epochMs))

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !onImportFile) return
    setImportErrorCode(null)
    try {
      await onImportFile(file)
    } catch (error) {
      setImportErrorCode(extractDataErrorCode(error, 'invalid-schema'))
    }
  }

  const exhibits = useMemo(() => {
    const stats = calculateStatistics(
      quickAnswersToProfile(EXAMPLE_PROFILE_ANSWERS, EXAMPLE_AS_OF),
    )
    const byId = new Map(stats.values.map(s => [s.id, s]))

    const coffee = byId.get('coffee.total')
    const sleep = byId.get('sleep.hours')
    const screen = byId.get('screen.year-hours')

    const coffeeScale = objectWallScale(coffee?.value ?? 5113.5)
    const coffeeHeadline = coffee
      ? formatStatisticHeadline(coffee, locale).formatted
      : num(5114)
    const scaleRule = translate(locale, 'panel.scaleRule', {
      units: `${num(coffeeScale.unitsPerModel)} ${formatUnitLabel(coffeeScale.unitsPerModel, 'count', locale)}`,
    })

    return [
      {
        kind: coffee?.kind ?? 'estimate',
        title: t('landing.exhibit.1.title', { count: coffeeHeadline }),
        desc: t('landing.exhibit.1.desc', {
          models: num(coffeeScale.fullModels),
          scale: scaleRule,
        }),
      },
      {
        kind: sleep?.kind ?? 'estimate',
        title: t('landing.exhibit.2.title', {
          count: sleep ? formatStatisticHeadline(sleep, locale).formatted : num(68484),
        }),
        desc: t('landing.exhibit.2.desc'),
      },
      {
        kind: screen?.kind ?? 'calculated',
        title: t('landing.exhibit.3.title', {
          count: screen ? formatStatisticHeadline(screen, locale).formatted : num(1644),
        }),
        desc: t('landing.exhibit.3.desc'),
      },
    ] as const
  }, [locale, t, num])

  const pillars = [
    {
      icon: Lock,
      title: t('landing.privacy.1.title'),
      body: t('landing.privacy.1.body'),
    },
    {
      icon: ShieldCheck,
      title: t('landing.privacy.2.title'),
      body: t('landing.privacy.2.body'),
    },
    {
      icon: Calculator,
      title: t('landing.privacy.3.title'),
      body: t('landing.privacy.3.body'),
    },
  ]

  return (
    <div className="min-h-dvh bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      {/* 1. Top Bar (64px) */}
      <header className="border-b border-[var(--color-border-subtle)]">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6 lg:px-12">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-5 w-5 text-[var(--color-text-primary)]" />
            <span className="font-display text-lg font-medium tracking-[-0.01em]">
              {t('app.brand')}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {hasSavedMuseum && onResumeMuseum && (
              <button
                type="button"
                onClick={onResumeMuseum}
                className="cursor-pointer text-sm font-medium text-[var(--color-accent-warm)] underline-offset-4 hover:underline"
              >
                {t('app.resume')}
              </button>
            )}
            <LanguageSwitch />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 lg:px-12">
        {/* Broken share link alert (if opened with invalid #m=...) */}
        {hashErrorCode && (
          <div
            role="alert"
            data-testid="hash-error-banner"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--color-status-estimate-fg)]/40 bg-[var(--color-status-estimate-bg)] px-4 py-3 text-sm text-[var(--color-status-estimate-fg)]"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={18} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium">{t('guest.brokenLinkTitle')}</p>
                <p className="text-xs opacity-90">{describeDataError(hashErrorCode, locale)}</p>
              </div>
            </div>
            {onDismissHashError && (
              <button
                type="button"
                data-testid="hash-error-dismiss-btn"
                onClick={onDismissHashError}
                className="min-h-[36px] cursor-pointer rounded-[var(--radius-sm)] border border-current/30 px-3 py-1 text-xs font-medium hover:bg-black/5"
              >
                {t('guest.dismiss')}
              </button>
            )}
          </div>
        )}

        {/* 2. Hero (Split 50/50 desktop, stack mobile) */}
        <section className="grid grid-cols-1 items-center gap-10 py-12 lg:grid-cols-2 lg:gap-12 lg:py-16">
          <div className="space-y-6">
            <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.08] font-normal tracking-[-0.02em] text-[var(--color-text-primary)]">
              {t('landing.hero.title')}
            </h1>
            <p className="max-w-xl text-lg leading-[1.55] text-[var(--color-text-secondary)]">
              {t('landing.hero.subtitle')}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onStartOnboarding}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-accent-primary)] px-6 py-2.5 text-sm font-medium text-[var(--color-accent-primary-text)] transition-opacity hover:opacity-90"
              >
                <span>{t('landing.cta.primary')}</span>
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={!onExploreDemo}
                aria-disabled={!onExploreDemo}
                title={onExploreDemo ? t('landing.cta.demoExampleNote') : t('landing.cta.demoDisabledHint')}
                onClick={onExploreDemo}
                className={
                  onExploreDemo
                    ? 'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]'
                    : 'inline-flex min-h-[44px] cursor-not-allowed items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-transparent px-5 py-2.5 text-sm font-medium text-[var(--color-text-muted)] opacity-65'
                }
              >
                {t('landing.cta.secondary')}
              </button>
            </div>

            <p className="text-xs tracking-wide text-[var(--color-text-muted)]">
              {t('landing.hero.trust')}
            </p>
          </div>

          {/* Right column: Calm architectural elevation drawing of the Atrium */}
          <div className="space-y-2.5">
            <div
              role="img"
              aria-label={t('landing.preview.ariaLabel')}
              className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] p-5"
            >
              <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.08em] text-[var(--color-text-muted)] uppercase">
                <span>{t('landing.preview.diagramTitle')}</span>
                <span className="font-mono-data">01</span>
              </div>

              <svg
                viewBox="0 0 480 220"
                fill="none"
                aria-hidden="true"
                className="h-auto w-full text-[var(--color-text-primary)]"
              >
                {/* Perspective gallery walls */}
                <rect
                  x="24"
                  y="16"
                  width="432"
                  height="188"
                  stroke="#9E9B93"
                  strokeWidth="1"
                />
                <rect
                  x="112"
                  y="52"
                  width="256"
                  height="116"
                  stroke="#9E9B93"
                  strokeWidth="1"
                />
                <line x1="24" y1="16" x2="112" y2="52" stroke="#DCD9D0" strokeWidth="1" />
                <line x1="456" y1="16" x2="368" y2="52" stroke="#DCD9D0" strokeWidth="1" />
                <line x1="24" y1="204" x2="112" y2="168" stroke="#DCD9D0" strokeWidth="1" />
                <line x1="456" y1="204" x2="368" y2="168" stroke="#DCD9D0" strokeWidth="1" />

                {/* Skylight & gallery portals */}
                <rect
                  x="176"
                  y="24"
                  width="128"
                  height="14"
                  stroke="#7A4E1D"
                  strokeWidth="1"
                />
                <rect
                  x="208"
                  y="88"
                  width="64"
                  height="80"
                  stroke="#161615"
                  strokeWidth="1.2"
                />
                {/* Central plinth & timeline axis */}
                <line x1="168" y1="186" x2="312" y2="186" stroke="#7A4E1D" strokeWidth="1.5" />
                <rect
                  x="224"
                  y="142"
                  width="32"
                  height="26"
                  fill="#F7F6F2"
                  stroke="#161615"
                  strokeWidth="1.2"
                />
                {/* Wall exhibit grid ticks */}
                <rect x="46" y="72" width="38" height="58" stroke="#9E9B93" strokeWidth="1" />
                <rect x="396" y="72" width="38" height="58" stroke="#9E9B93" strokeWidth="1" />
              </svg>

              <div className="flex items-center justify-between border-t border-[var(--color-border-subtle)] pt-2.5 text-xs text-[var(--color-text-secondary)]">
                <span className="font-display">{t('app.brand')}</span>
                <span className="font-mono-data text-[11px] text-[var(--color-text-muted)]">
                  {t('room.kind.atrium')} · 1:10
                </span>
              </div>
            </div>
            <p className="font-mono-data text-xs text-[var(--color-text-muted)]">
              {t('landing.preview.caption')}
            </p>
          </div>
        </section>

        {/* Your Museums & File Import (PRODUCT §32, §39, §40) */}
        <section
          aria-labelledby="saved-museums-heading"
          data-testid="saved-museums-section"
          className="border-t border-[var(--color-border-subtle)] py-10 lg:py-12"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2
                id="saved-museums-heading"
                className="font-display text-2xl font-medium tracking-[-0.01em] text-[var(--color-text-primary)]"
              >
                {t('saved.heading')}
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                {t('saved.subtitle')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onImportFile && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".museum,.json,application/json"
                    data-testid="import-file-input"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    data-testid="import-file-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-4 py-2 text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]"
                  >
                    <Upload size={15} strokeWidth={1.5} aria-hidden="true" />
                    <span>{t('saved.importFile')}</span>
                  </button>
                </>
              )}

              {savedMuseums.length > 0 && onDeleteAllMuseums && (
                confirmDeleteAll ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="delete-all-confirm-btn"
                      onClick={async () => {
                        setConfirmDeleteAll(false)
                        await onDeleteAllMuseums()
                      }}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] bg-[#8A2C2C] px-3.5 py-2 text-xs font-medium text-white hover:opacity-90"
                    >
                      {t('saved.deleteAllConfirm')}
                    </button>
                    <button
                      type="button"
                      data-testid="delete-all-cancel-btn"
                      onClick={() => setConfirmDeleteAll(false)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] px-3 py-2 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                    >
                      {t('saved.cancel')}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid="delete-all-btn"
                    onClick={() => setConfirmDeleteAll(true)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)]"
                  >
                    <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                    <span>{t('saved.deleteAll')}</span>
                  </button>
                )
              )}
            </div>
          </div>

          {onImportFile && (
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              {t('saved.importHint')}
            </p>
          )}

          {importErrorCode && (
            <div
              role="alert"
              data-testid="import-error-alert"
              className="mt-4 rounded-[var(--radius-sm)] border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {describeDataError(importErrorCode, locale)}
            </div>
          )}

          {savedMuseums.length === 0 ? (
            <p
              data-testid="saved-museums-empty"
              className="mt-4 rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-4 text-sm text-[var(--color-text-muted)]"
            >
              {t('saved.empty')}
            </p>
          ) : (
            <ul
              data-testid="saved-museums-list"
              className="mt-5 divide-y divide-[var(--color-border-subtle)] rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]"
            >
              {savedMuseums.map(item => {
                const rowKey = `${item.profileId}:${item.id}`
                const confirming = confirmDeleteProfileId === item.profileId
                return (
                  <li
                    key={rowKey}
                    data-testid={`saved-museum-row-${item.profileId}`}
                    className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate font-display text-lg font-medium text-[var(--color-text-primary)]">
                        {item.name}
                      </p>
                      <p className="font-mono-data text-xs text-[var(--color-text-muted)]">
                        {t('saved.updatedAt', { date: formatTimestamp(item.updatedAt) })}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {onOpenSavedMuseum && (
                        <button
                          type="button"
                          data-testid={`open-saved-${item.profileId}`}
                          onClick={() => void onOpenSavedMuseum(item.profileId, item.id)}
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-accent-primary)] px-4 py-1.5 text-xs font-medium text-[var(--color-accent-primary-text)] hover:opacity-90"
                        >
                          <FolderOpen size={14} strokeWidth={1.5} aria-hidden="true" />
                          <span>{t('saved.open')}</span>
                        </button>
                      )}

                      {onDeleteSavedMuseum && (
                        confirming ? (
                          <>
                            <button
                              type="button"
                              data-testid={`confirm-delete-saved-${item.profileId}`}
                              onClick={async () => {
                                setConfirmDeleteProfileId(null)
                                await onDeleteSavedMuseum(item.profileId)
                              }}
                              className="inline-flex min-h-[40px] cursor-pointer items-center rounded-[var(--radius-sm)] bg-[#8A2C2C] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
                            >
                              {t('saved.deleteConfirm')}
                            </button>
                            <button
                              type="button"
                              data-testid={`cancel-delete-saved-${item.profileId}`}
                              onClick={() => setConfirmDeleteProfileId(null)}
                              className="inline-flex min-h-[40px] cursor-pointer items-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                            >
                              {t('saved.cancel')}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            data-testid={`delete-saved-${item.profileId}`}
                            onClick={() => setConfirmDeleteProfileId(item.profileId)}
                            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)]"
                          >
                            <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                            <span>{t('saved.delete')}</span>
                          </button>
                        )
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* 3. Three Example Exhibits (horizontal divider strip, computed from real calculateStatistics) */}
        <section className="border-t border-[var(--color-border-subtle)] py-10 lg:py-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-[0.08em] text-[var(--color-text-secondary)] uppercase">
              {t('landing.exhibits.heading')}
            </h2>
            <span className="rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--color-text-secondary)]">
              {t('landing.exhibits.badge')}
            </span>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[var(--color-border-subtle)] border-t border-[var(--color-border-subtle)] md:grid-cols-3 md:divide-x md:divide-y-0">
            {exhibits.map((item, idx) => (
              <article
                key={idx}
                className="py-5 md:px-6 md:first:pl-0 md:last:pr-0"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-[var(--radius-xs)] px-2 py-0.5 text-[11px] font-medium ${KIND_BADGE_CLASS[item.kind]}`}
                  >
                    {t(`stat.kind.${item.kind}`)}
                  </span>
                </div>
                <h3 className="font-display text-2xl leading-tight font-medium tracking-[-0.01em] text-[var(--color-text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {item.desc}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 4. Privacy & Mechanics (3 columns) + minimalist footer */}
        <section className="border-t border-[var(--color-border-subtle)] py-10 lg:py-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon
              return (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center gap-2 text-[var(--color-text-primary)]">
                    <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                    <h2 className="text-base font-semibold tracking-[-0.005em]">
                      {pillar.title}
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {pillar.body}
                  </p>
                </div>
              )
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--color-border-subtle)] py-6">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-[var(--color-text-muted)] lg:px-12">
          <span>{t('landing.footer.brand')}</span>
          <div className="flex items-center gap-4">
            <span
              aria-disabled="true"
              className="text-[var(--color-text-muted)] opacity-70"
            >
              {t('landing.footer.a11y')}
            </span>
            <LanguageSwitch />
          </div>
        </div>
      </footer>
    </div>
  )
}
