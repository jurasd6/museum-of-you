import { useCallback } from 'react'
import { useAppStore } from '../app/store'
import { formatDate, formatNumber, formatPlural, translate, type PluralForms, type TranslationKey } from './index'

export function useTranslation() {
  const locale = useAppStore(state => state.locale)
  const setLocale = useAppStore(state => state.setLocale)

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => translate(locale, key, params),
    [locale],
  )

  const num = useCallback(
    (value: number, options?: Intl.NumberFormatOptions) => formatNumber(value, locale, options),
    [locale],
  )

  const date = useCallback(
    (isoDate: string | Date, options?: Intl.DateTimeFormatOptions) => formatDate(isoDate, locale, options),
    [locale],
  )

  const plural = useCallback(
    (count: number, forms: PluralForms) => formatPlural(count, locale, forms),
    [locale],
  )

  return { locale, setLocale, t, num, date, plural }
}
