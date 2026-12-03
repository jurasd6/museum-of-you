import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useTranslation } from '../localization/useTranslation'
import { LanguageSwitch } from '../components/LanguageSwitch'
import type { ReactNode } from 'react'
import { TOTAL_QUICK_STEPS } from './stepMeta'

export { TOTAL_QUICK_STEPS }

interface QuickOnboardingShellProps {
  step: number
  title: string
  subtitle: string
  canProceed?: boolean
  onBack: () => void
  onSkip: () => void
  onNext: () => void
  children: ReactNode
}

export function QuickOnboardingShell({
  step,
  title,
  subtitle,
  canProceed = true,
  onBack,
  onSkip,
  onNext,
  children,
}: QuickOnboardingShellProps) {
  const { t } = useTranslation()
  const isLastStep = step >= TOTAL_QUICK_STEPS
  const progressPercent = Math.round((step / TOTAL_QUICK_STEPS) * 100)

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      {/* Top header + 2px progress bar */}
      <header className="sticky top-0 z-10 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]">
        <div className="mx-auto flex h-16 max-w-[720px] items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] px-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          >
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
            <span>{t('onboarding.nav.back')}</span>
          </button>

          <span className="hidden text-xs font-medium tracking-wide text-[var(--color-text-muted)] sm:inline">
            {t('app.brand')} · {t('onboarding.header.title')}
          </span>

          <div className="flex items-center gap-3">
            <span className="font-mono-data text-xs text-[var(--color-text-muted)]">
              {t('onboarding.stepCounter', { current: step, total: TOTAL_QUICK_STEPS })}
            </span>
            <LanguageSwitch />
          </div>
        </div>

        {/* 2px progress bar */}
        <div
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={TOTAL_QUICK_STEPS}
          aria-label={t('onboarding.stepCounter', { current: step, total: TOTAL_QUICK_STEPS })}
          className="h-[2px] w-full bg-[var(--color-bg-subtle)]"
        >
          <div
            className="h-full bg-[var(--color-accent-primary)] transition-[width] duration-[var(--motion-fast)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Main step card */}
      <main className="flex flex-1 flex-col justify-between px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto w-full max-w-[640px] space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-2xl leading-tight font-medium tracking-[-0.01em] text-[var(--color-text-primary)] sm:text-[2rem]">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
              {subtitle}
            </p>
          </div>

          <div className="border-t border-[var(--color-border-subtle)] pt-6">
            {children}
          </div>
        </div>

        {/* Bottom navigation: mobile stacks Next above Skip; desktop Skip left, Next right */}
        <div className="mx-auto mt-10 w-full max-w-[640px] border-t border-[var(--color-border-subtle)] pt-5">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-transparent px-5 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)] sm:w-auto"
            >
              {t('onboarding.nav.skip')}
            </button>

            <button
              type="button"
              disabled={!canProceed}
              onClick={onNext}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-accent-primary)] px-6 py-2.5 text-sm font-medium text-[var(--color-accent-primary-text)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
            >
              <span>
                {isLastStep ? t('onboarding.nav.generate') : t('onboarding.nav.next')}
              </span>
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
