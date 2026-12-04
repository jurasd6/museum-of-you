import { describe, expect, it } from 'vitest'
import { createMuseumSceneLabels } from '../app/museumLabels'
import { buildMuseum, buildMuseumFromProfile } from '../app/buildMuseum'
import { DEMO_PROFILE, exampleProfiles } from '../museum/generator/fixtures/profiles'
import {
  describeExhibitComparison,
  dictionaries,
  formatStatisticHeadline,
  formatStatisticMethod,
  formatStatisticUnit,
  formatYears,
  resolveMaybeTranslation,
  type Locale,
} from './index'

/** E3-18 (exhibit-copy.md, E3-16/E3-17): teksty eksponatów sześciu sal bez wzorów, żargonu i surowych kluczy. */
const FORMULA = /[×÷=]/
const RAW_KEY = /^[a-z][a-z0-9-]*(\.[a-z0-9-]+)+$/i
const LOCALES: Locale[] = ['en', 'pl']

const quick = buildMuseum(
  { age: 30, coffee: { value: 2, fromAge: 20 }, sleep: { value: 7 }, screen: { value: 4 }, movement: { value: 1 }, steps: { value: 8000 } },
  '2026-12-03',
)
const sources = [
  ['quick', quick],
  ['demo', buildMuseumFromProfile(DEMO_PROFILE.profile)],
  ...exampleProfiles.map(p => [p.id, buildMuseumFromProfile(p.profile)] as const),
] as const

describe('E3-18: słowniki tekstów eksponatów', () => {
  it('każda metoda statystyki ma zdanie „skąd liczba” w PL i EN, bez wzoru i do 100 znaków', () => {
    const methods = Object.keys(dictionaries.en).filter(k => k.startsWith('stat.method.'))
    expect(methods.length).toBeGreaterThan(20)
    for (const key of methods) {
      const how = 'plaque.how.' + key.replace('stat.method.', '')
      for (const locale of LOCALES) {
        const text = (dictionaries[locale] as Record<string, string>)[how]
        expect(text, `${locale} ${how}`).toBeTruthy()
        expect(text!, `${locale} ${how} bez wzoru`).not.toMatch(FORMULA)
        expect(text!.length, `${locale} ${how} długość`).toBeLessThanOrEqual(100)
      }
    }
  })

  it('tytuły i opisy eksponatów: bez wzorów, w limicie długości, PL i EN', () => {
    const stems = Object.keys(dictionaries.en).filter(k => k.startsWith('exhibit.') && k.endsWith('.title'))
    expect(stems.length).toBeGreaterThan(60)
    for (const titleKey of stems) {
      const descKey = titleKey.replace(/\.title$/, '.description')
      for (const locale of LOCALES) {
        const dict = dictionaries[locale] as Record<string, string>
        expect(dict[titleKey], `${locale} ${titleKey}`).toBeTruthy()
        expect(dict[descKey], `${locale} ${descKey}`).toBeTruthy()
        expect(dict[titleKey]!.length, `${locale} ${titleKey} długość`).toBeLessThanOrEqual(32)
        expect(dict[descKey]!.length, `${locale} ${descKey} długość`).toBeLessThanOrEqual(150)
        expect(dict[titleKey]! + dict[descKey]!, `${locale} ${titleKey} bez wzoru`).not.toMatch(FORMULA)
      }
    }
  })

  it('pizza i km mają teksty stosu, skali i scenariusza (§10 pkt 5)', () => {
    for (const habit of ['pizza', 'km']) {
      for (const type of ['object-wall', 'object-stack', 'physical-comparison', 'future-scenario']) {
        for (const locale of LOCALES) {
          expect(dictionaries[locale], `${locale} ${type}.${habit}`).toHaveProperty(`exhibit.${type}.${habit}.title`)
        }
      }
    }
  })
})

describe.each(sources)('E3-18: eksponaty 6 sal — %s', (_name, built) => {
  it('mają 6 sal', () => expect(built.layout.rooms).toHaveLength(6))

  it.each(LOCALES)('tabliczka, panel i katalog bez wzorów i surowych kluczy (%s)', locale => {
    const labels = createMuseumSceneLabels(locale, n => String(n)).exhibitLabels
    for (const e of built.layout.exhibits) {
      const label = labels(e)
      const method = formatStatisticMethod(e.statistic, locale)
      const texts = {
        title: resolveMaybeTranslation(e.title, locale),
        description: resolveMaybeTranslation(e.description, locale),
        'plaque.method': label.method,
        'plaque.value': label.value,
        'panel.how': method.description,
        ...Object.fromEntries(describeExhibitComparison(e, locale).map((c, i) => [`compare.${i}`, c])),
      }
      for (const [field, text] of Object.entries(texts)) {
        expect(text, `${e.id} ${field} (${locale}) = ${String(text)}`).toBeTypeOf('string')
        expect(text, `${e.id} ${field} (${locale})`).not.toMatch(RAW_KEY)
        expect(text, `${e.id} ${field} (${locale})`).not.toMatch(/\{[a-zA-Z]+\}/)
        if (field !== 'plaque.value') expect(text, `${e.id} ${field} bez wzoru (${locale})`).not.toMatch(FORMULA)
      }
      expect(label.method.length, `${e.id} how długość`).toBeLessThanOrEqual(110)
      // Liczba z nazwą jednostki nawyku, nie generycznym „items/sztuk”.
      if (/^(coffee|tea|water|pizza|reading-pages|steps)\./.test(e.statistic.id)) {
        expect(label.value, `${e.id} jednostka`).not.toMatch(/\b(items?|sztuk[ai]?)\b/)
      }
    }
  })
})

describe('E3-18: jednostki, liczby, lata', () => {
  const coffee = { id: 'coffee.total', unit: 'count' } as const
  it('PL: odmiana jednostki nawyku dla 1, 2, 5, 12, 22 i 1,5', () => {
    const pl = (n: number) => formatStatisticUnit(coffee, n, 'pl', 'short')
    expect([1, 2, 5, 12, 22].map(pl)).toEqual(['filiżanka', 'filiżanki', 'filiżanek', 'filiżanek', 'filiżanki'])
    expect(pl(1.5)).toBe('filiżanki')
    expect(formatStatisticUnit(coffee, 5, 'pl', 'full')).toBe('filiżanek kawy')
    expect(formatStatisticUnit(coffee, 1, 'en', 'full')).toBe('cup of coffee')
    expect(formatStatisticUnit({ id: 'sleep.hours', unit: 'hour' }, 5, 'pl', 'short')).toBe('godz.')
  })

  it('wartość dodatnia poniżej 0,1 to „< 0,1”, nie „0”', () => {
    expect(formatStatisticHeadline({ value: 0.04, kind: 'calculated' }, 'en').formatted).toBe('< 0.1')
    expect(formatStatisticHeadline({ value: 0.04, kind: 'estimate' }, 'pl').formatted).toBe('≈ < 0,1')
  })

  it('lata: poniżej 20 z jednym miejscem po przecinku, od 20 zaokrąglone', () => {
    expect(formatYears(10.67, 'pl')).toBe('10,7 roku')
    expect(formatYears(10.67, 'en')).toBe('10.7 years')
    expect(formatYears(21.4, 'pl')).toBe('21 lat')
  })
})
