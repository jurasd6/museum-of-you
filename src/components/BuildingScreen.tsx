import { useEffect, useState } from 'react'
import { Check, Loader2 } from 'lucide-react'
import { useTranslation } from '../localization/useTranslation'
import { BrandMark } from './BrandMark'
import { LanguageSwitch } from './LanguageSwitch'

interface BuildingScreenProps {
  /** Generator zakończył — przycisk „Wejdź” i wszystkie etapy mogą być gotowe. */
  ready?: boolean
  onEnterMuseum: () => void
  onEditAnswers: () => void
}

const STAGE_DELAY_MS = 140

export function BuildingScreen({ ready = true, onEnterMuseum, onEditAnswers }: BuildingScreenProps) {
  const { t } = useTranslation()
  const [completedStages, setCompletedStages] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return 4
    }
    return 1
  })

  useEffect(() => {
    if (completedStages >= 4) return
    const timer = window.setTimeout(() => {
      setCompletedStages(prev => Math.min(4, prev + 1))
    }, STAGE_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [completedStages])

  useEffect(() => {
    if (ready) setCompletedStages(4)
  }, [ready])

  const stages = [
    t('building.stage.1'),
    t('building.stage.2'),
    t('building.stage.3'),
    t('building.stage.4'),
  ]

  const isReady = ready && completedStages >= 4

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <header className="border-b border-[var(--color-border-subtle)]">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6 lg:px-12">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-5 w-5 text-[var(--color-text-primary)]" />
            <span className="font-display text-lg font-medium tracking-[-0.01em]">
              {t('app.brand')}
            </span>
          </div>
          <LanguageSwitch />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-normal tracking-[-0.015em] text-[var(--color-text-primary)]">
              {t('building.title')}
            </h1>
          </div>

          <ol
            aria-live="polite"
            className="divide-y divide-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)]"
          >
            {stages.map((label, idx) => {
              const stageNumber = idx + 1
              const done = completedStages > stageNumber || (isReady && stageNumber === 4)
              const active = !done && completedStages === stageNumber

              return (
                <li
                  key={stageNumber}
                  className="flex items-center justify-between gap-3 py-3.5 text-sm"
                >
                  <span
                    className={
                      done || active
                        ? 'font-medium text-[var(--color-text-primary)]'
                        : 'text-[var(--color-text-muted)]'
                    }
                  >
                    {label}
                  </span>
                  <span className="flex h-5 w-5 items-center justify-center">
                    {done ? (
                      <Check
                        size={16}
                        strokeWidth={1.5}
                        className="text-[var(--color-status-fact-fg)]"
                        aria-hidden="true"
                      />
                    ) : active ? (
                      <Loader2
                        size={16}
                        strokeWidth={1.5}
                        className="animate-spin text-[var(--color-text-secondary)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--color-border-subtle)]"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </li>
              )
            })}
          </ol>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              disabled={!isReady}
              onClick={onEnterMuseum}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-accent-primary)] px-6 py-2.5 text-sm font-medium text-[var(--color-accent-primary-text)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {t('building.enter')}
            </button>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex min-h-[44px] flex-1 cursor-not-allowed items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] opacity-60"
              >
                {t('building.catalog')}
              </button>
              <button
                type="button"
                onClick={onEditAnswers}
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-4 py-2 text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]"
              >
                {t('building.editAnswers')}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
