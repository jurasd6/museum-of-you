import { describe, expect, it } from 'vitest'
import {
  dictionaries,
  formatDate,
  formatNumber,
  formatPlural,
  resolveLocale,
  translate,
} from './index'

describe('localization', () => {
  it('has identical key sets in en and pl dictionaries', () => {
    const enKeys = Object.keys(dictionaries.en).sort()
    const plKeys = Object.keys(dictionaries.pl).sort()
    expect(plKeys).toEqual(enKeys)
    for (const key of enKeys) {
      expect(dictionaries.en[key as keyof typeof dictionaries.en].trim().length).toBeGreaterThan(0)
      expect(dictionaries.pl[key as keyof typeof dictionaries.pl].trim().length).toBeGreaterThan(0)
    }
  })

  it('resolves locale by user preference, then browser languages, then EN fallback', () => {
    expect(resolveLocale('pl', ['en-US'])).toBe('pl')
    expect(resolveLocale('en', ['pl-PL'])).toBe('en')
    expect(resolveLocale(null, ['de-DE', 'pl-PL', 'en-US'])).toBe('pl')
    expect(resolveLocale(undefined, ['fr-FR', 'es-ES'])).toBe('en')
    expect(resolveLocale(null, [])).toBe('en')
    expect(resolveLocale('unknown', 'pl')).toBe('pl')
  })

  it('formats Polish plurals (one/few/many/other) for 1, 2, 5, 12, 22, 1.5', () => {
    const forms = {
      one: '{count} filiżanka',
      few: '{count} filiżanki',
      many: '{count} filiżanek',
      other: '{count} filiżanki',
    }
    expect(formatPlural(1, 'pl', forms)).toBe('1 filiżanka')
    expect(formatPlural(2, 'pl', forms)).toBe('2 filiżanki')
    expect(formatPlural(5, 'pl', forms)).toBe('5 filiżanek')
    expect(formatPlural(12, 'pl', forms)).toBe('12 filiżanek')
    expect(formatPlural(22, 'pl', forms)).toBe('22 filiżanki')
    expect(formatPlural(1.5, 'pl', forms)).toBe('1,5 filiżanki')
  })

  it('formats English plurals for 1, 2, 1.5', () => {
    const forms = {
      one: '{count} cup',
      other: '{count} cups',
    }
    expect(formatPlural(1, 'en', forms)).toBe('1 cup')
    expect(formatPlural(2, 'en', forms)).toBe('2 cups')
    expect(formatPlural(1.5, 'en', forms)).toBe('1.5 cups')
  })

  it('formats numbers and UTC dates according to locale', () => {
    expect(formatNumber(5114, 'en')).toBe('5,114')
    expect(formatNumber(5114, 'pl')).toMatch(/^5[\s\u00a0]?114$/)
    const enDate = formatDate('2026-12-03', 'en')
    const plDate = formatDate('2026-12-03', 'pl')
    expect(enDate).toContain('2026')
    expect(plDate).toContain('2026')
  })

  it('interpolates parameters in translate', () => {
    expect(translate('en', 'onboarding.stepCounter', { current: 3, total: 9 })).toBe('Step 3 of 9')
    expect(translate('pl', 'onboarding.stepCounter', { current: 3, total: 9 })).toBe('Krok 3 z 9')
  })
})
