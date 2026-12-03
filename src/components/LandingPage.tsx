import { ArrowRight, Box, Lock, Calculator, ShieldCheck } from 'lucide-react'
import { useTranslation } from '../localization/useTranslation'
import { BrandMark } from './BrandMark'
import { LanguageSwitch } from './LanguageSwitch'

interface LandingPageProps {
  onStartOnboarding: () => void
  onResumeMuseum?: () => void
  hasSavedMuseum?: boolean
}

export function LandingPage({
  onStartOnboarding,
  onResumeMuseum,
  hasSavedMuseum = false,
}: LandingPageProps) {
  const { t } = useTranslation()

  const exhibits = [
    {
      title: t('landing.exhibit.1.title'),
      desc: t('landing.exhibit.1.desc'),
    },
    {
      title: t('landing.exhibit.2.title'),
      desc: t('landing.exhibit.2.desc'),
    },
    {
      title: t('landing.exhibit.3.title'),
      desc: t('landing.exhibit.3.desc'),
    },
  ]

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
                disabled
                aria-disabled="true"
                title={t('landing.cta.demoDisabledHint')}
                className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-transparent px-5 py-2.5 text-sm font-medium text-[var(--color-text-muted)] opacity-65"
              >
                {t('landing.cta.secondary')}
              </button>
            </div>

            <p className="text-xs tracking-wide text-[var(--color-text-muted)]">
              {t('landing.hero.trust')}
            </p>
          </div>

          {/* Right column: Reserved 3D preview slot (no fake screenshots or stock images) */}
          <div className="space-y-2.5">
            <div
              role="region"
              aria-label={t('landing.preview.slotTitle')}
              className="flex aspect-[16/10] w-full flex-col items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] p-6 text-center"
            >
              <Box
                size={24}
                strokeWidth={1.5}
                className="mb-3 text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
              <p className="font-display text-lg text-[var(--color-text-primary)]">
                {t('landing.preview.slotTitle')}
              </p>
              <p className="mt-1 max-w-sm text-sm text-[var(--color-text-secondary)]">
                {t('landing.preview.slotDesc')}
              </p>
            </div>
            <p className="font-mono-data text-xs text-[var(--color-text-muted)]">
              {t('landing.preview.caption')}
            </p>
          </div>
        </section>

        {/* 3. Three Example Exhibits (horizontal divider strip, no heavy cards) */}
        <section className="border-t border-[var(--color-border-subtle)] py-10 lg:py-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-[0.08em] text-[var(--color-text-secondary)] uppercase">
              {t('landing.exhibits.heading')}
            </h2>
            <div className="flex items-center gap-2">
              <span className="rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--color-text-secondary)]">
                {t('landing.exhibits.badge')}
              </span>
              <span className="rounded-[var(--radius-xs)] bg-[var(--color-status-estimate-bg)] px-2 py-0.5 text-xs font-medium text-[var(--color-status-estimate-fg)]">
                {t('landing.exhibits.estimateBadge')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[var(--color-border-subtle)] border-t border-[var(--color-border-subtle)] md:grid-cols-3 md:divide-x md:divide-y-0">
            {exhibits.map((item, idx) => (
              <article
                key={idx}
                className="py-5 md:px-6 md:first:pl-0 md:last:pr-0"
              >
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
