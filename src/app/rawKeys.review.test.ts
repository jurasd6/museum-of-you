import { describe, expect, it } from 'vitest'
import { dictionaries, formatStatisticMethod, resolveMaybeTranslation, translate, type Locale } from '../localization'
import { DEMO_PROFILE, exampleProfiles } from '../museum/generator/fixtures/profiles'
import { harnessLabel } from '../rendering/harness/labels'
import { buildMuseum, buildMuseumFromProfile } from './buildMuseum'
import { createMuseumSceneLabels } from './museumLabels'

/** F-18: surowy klucz i18n/statystyki (np. `steps.future-10y`, `stat.method.x`) — wzorzec a.b-c bez spacji. */
const RAW_KEY = /^[a-z][a-z0-9-]*(\.[a-z0-9-]+)+$/i

const AS_OF = '2026-12-03'
const quick = buildMuseum(
  { age: 30, coffee: { value: 2, fromAge: 20 }, sleep: { value: 7 }, screen: { value: 4 }, movement: { value: 1 }, steps: { value: 8000 } },
  AS_OF,
)
const sources = [
  ['quick', quick],
  ['demo', buildMuseumFromProfile(DEMO_PROFILE.profile)],
  ...exampleProfiles.map(p => [p.id, buildMuseumFromProfile(p.profile)] as const),
] as const

describe('F-18: brak surowych kluczy w tytułach, podpowiedziach i tabliczkach', () => {
  it('wzorzec wykrywa surowe klucze', () => {
    expect(RAW_KEY.test('steps.future-10y')).toBe(true)
    expect(RAW_KEY.test('stat.method.habit-total')).toBe(true)
    expect(RAW_KEY.test('Steps Future Scenario')).toBe(false)
    expect(RAW_KEY.test('≈ 36,525 pages')).toBe(false)
  })

  describe.each(sources)('%s', (_name, built) => {
    it.each(['en', 'pl'] as Locale[])('wszystkie eksponaty (%s)', locale => {
      expect(built.layout.rooms).toHaveLength(6)
      const labels = createMuseumSceneLabels(locale, n => String(n)).exhibitLabels
      for (const e of built.layout.exhibits) {
        const title = resolveMaybeTranslation(e.title, locale)
        const texts: Record<string, string> = {
          title,
          description: resolveMaybeTranslation(e.description, locale),
          prompt: translate(locale, 'hud.inspectPrompt', { title }),
          methodDescription: formatStatisticMethod(e.statistic, locale).description,
        }
        const plaque = labels(e)
        for (const [k, v] of Object.entries(plaque)) if (typeof v === 'string') texts[`plaque.${k}`] = v
        const harness = harnessLabel(e)
        texts['harness.title'] = harness.title
        texts['harness.method'] = harness.method
        for (const [field, text] of Object.entries(texts)) {
          expect(text, `${e.id} ${field} (${locale})`).not.toMatch(RAW_KEY)
          expect(text.length, `${e.id} ${field}`).toBeGreaterThan(0)
        }
        expect(dictionaries[locale], `${e.id} title key`).toHaveProperty(e.title)
      }
    })
  })

  it('Sala Przyszłości: tytuł eksponatu future-scenario jest przetłumaczony', () => {
    const e = quick.layout.exhibits.find(x => x.type === 'future-scenario')!
    expect(harnessLabel(e).title).not.toBe(e.statistic.id)
    expect(harnessLabel(e).title).toMatch(/Future Scenario/)
  })
})
