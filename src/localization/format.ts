import type { Locale, PluralForms } from './types'

const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'pl']

/**
 * Resolves the active locale in priority order:
 * 1. Explicit user preference
 * 2. Browser language list / tag
 * 3. Default fallback ('en')
 */
export function resolveLocale(
  userPreference?: string | null,
  browserLanguages?: readonly string[] | string | null,
): Locale {
  const fromUser = matchLocale(userPreference)
  if (fromUser) return fromUser

  if (typeof browserLanguages === 'string') {
    const matched = matchLocale(browserLanguages)
    if (matched) return matched
  } else if (Array.isArray(browserLanguages)) {
    for (const lang of browserLanguages) {
      const matched = matchLocale(lang)
      if (matched) return matched
    }
  }

  return 'en'
}

function matchLocale(tag?: string | null): Locale | null {
  if (!tag) return null
  const normalized = tag.trim().toLowerCase()
  for (const supported of SUPPORTED_LOCALES) {
    if (normalized === supported || normalized.startsWith(`${supported}-`)) {
      return supported
    }
  }
  return null
}

/**
 * Formats a finite number using Intl.NumberFormat for the active locale.
 */
export function formatNumber(
  value: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions,
): string {
  const intlLocale = locale === 'pl' ? 'pl-PL' : 'en-US'
  return new Intl.NumberFormat(intlLocale, options).format(value)
}

/**
 * Formats an ISO date string (YYYY-MM-DD) or Date in UTC using Intl.DateTimeFormat.
 */
export function formatDate(
  isoDate: string | Date,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  },
): string {
  const date = typeof isoDate === 'string' ? new Date(`${isoDate}T00:00:00.000Z`) : isoDate
  const intlLocale = locale === 'pl' ? 'pl-PL' : 'en-US'
  return new Intl.DateTimeFormat(intlLocale, { ...options, timeZone: 'UTC' }).format(date)
}

/**
 * Selects the grammatically correct plural form via Intl.PluralRules
 * (supporting Polish one/few/many/other and English one/other)
 * and interpolates `{count}` with locale-formatted number.
 */
export function formatPlural(count: number, locale: Locale, forms: PluralForms): string {
  const intlLocale = locale === 'pl' ? 'pl-PL' : 'en-US'
  const rules = new Intl.PluralRules(intlLocale)
  const category = rules.select(count)

  let template: string
  if (category === 'one') {
    template = forms.one
  } else if (category === 'few' && forms.few !== undefined) {
    template = forms.few
  } else if (category === 'many' && forms.many !== undefined) {
    template = forms.many
  } else {
    template = forms.other
  }

  return template.replace('{count}', formatNumber(count, locale))
}

/**
 * Simple template interpolation for `{key}` placeholders.
 */
export function interpolate(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const val = params[key]
    return val !== undefined ? String(val) : match
  })
}
