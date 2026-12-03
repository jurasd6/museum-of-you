import { useTranslation } from '../localization/useTranslation'
import type { Locale } from '../localization'

export function LanguageSwitch() {
  const { locale, setLocale, t } = useTranslation()

  const buttonClass = (active: boolean) =>
    [
      'px-2.5 py-1 text-xs font-medium tracking-wider transition-colors',
      'min-h-[32px] min-w-[36px] rounded-[var(--radius-xs)] cursor-pointer',
      active
        ? 'bg-[var(--color-accent-primary)] text-[var(--color-accent-primary-text)]'
        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
    ].join(' ')

  const select = (next: Locale) => () => {
    setLocale(next)
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next
    }
  }

  return (
    <div
      role="group"
      aria-label={t('app.lang.label')}
      className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-0.5"
    >
      <button
        type="button"
        onClick={select('en')}
        aria-pressed={locale === 'en'}
        className={buttonClass(locale === 'en')}
      >
        {t('app.lang.en')}
      </button>
      <button
        type="button"
        onClick={select('pl')}
        aria-pressed={locale === 'pl'}
        className={buttonClass(locale === 'pl')}
      >
        {t('app.lang.pl')}
      </button>
    </div>
  )
}
