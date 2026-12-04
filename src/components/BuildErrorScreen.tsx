import { BrandMark } from './BrandMark'
import { LanguageSwitch } from './LanguageSwitch'
import type { BuildMuseumErrorCode } from '../app/buildMuseum'
import { useTranslation } from '../localization/useTranslation'

interface BuildErrorScreenProps {
  code: BuildMuseumErrorCode
  onRetry: () => void
  onEditAnswers: () => void
}

export function BuildErrorScreen({ code, onRetry, onEditAnswers }: BuildErrorScreenProps) {
  const { t } = useTranslation()
  const bodyKey = `build.error.${code}` as const

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <header className="border-b border-[var(--color-border-subtle)]">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6 lg:px-12">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-5 w-5 text-[var(--color-text-primary)]" />
            <span className="font-display text-lg font-medium tracking-[-0.01em]">{t('app.brand')}</span>
          </div>
          <LanguageSwitch />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
        <h1 className="font-display text-3xl font-normal tracking-[-0.015em]">{t('build.error.title')}</h1>
        <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">{t(bodyKey)}</p>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            data-testid="build-error-retry"
            onClick={onRetry}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-accent-primary)] px-6 py-2.5 text-sm font-medium text-[var(--color-accent-primary-text)] hover:opacity-90"
          >
            {t('build.error.retry')}
          </button>
          <button
            type="button"
            data-testid="build-error-edit"
            onClick={onEditAnswers}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-4 py-2 text-sm font-medium hover:bg-[var(--color-bg-subtle)]"
          >
            {t('build.error.editAnswers')}
          </button>
        </div>
      </main>
    </div>
  )
}