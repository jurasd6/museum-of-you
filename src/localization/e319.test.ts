// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { buildMuseumFromProfile } from '../app/buildMuseum'
import { createMuseumSceneLabels } from '../app/museumLabels'
import { AtriumSculpturePanel } from '../components/atrium/AtriumSculpturePanel'
import { DEMO_PROFILE } from '../museum/generator/fixtures/profiles'
import {
  SCALE_CAPTION_REDUCED_STEPS,
  collectionValueLabel,
  describeExhibitComparison,
  dictionaries,
  scaleCaptionStepAt,
  scaleCaptionText,
  type Locale,
} from './index'
import { useAppStore } from '../app/store'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

const built = buildMuseumFromProfile(DEMO_PROFILE.profile)
const FORMULA = /[×÷=]/

describe('E3-19 (a) etykiety kolekcji i porównania z ref.*', () => {
  it('tydzień, klepsydra, zegary, kino i wykres mówią, czego dotyczy liczba (EN/PL, bez wzoru)', () => {
    const types = ['week-168', 'hourglass', 'activity-clocks', 'cinema-screen', 'spatial-chart']
    const present = built.layout.exhibits.filter(e => types.includes(e.type))
    expect(present.map(e => e.type).sort()).toEqual([...types].sort())
    for (const locale of ['en', 'pl'] as Locale[]) {
      const labels = createMuseumSceneLabels(locale, n => String(n)).exhibitLabels
      for (const e of present) {
        const value = collectionValueLabel(e, locale)
        expect(value, `${e.type} ${locale}`).toBeTruthy()
        expect(labels(e).value).toBe(value)
        expect(value!).not.toMatch(FORMULA)
        expect(value!).not.toMatch(/\{[a-zA-Z]+\}/)
      }
    }
    const week = present.find(e => e.type === 'week-168')!
    expect(collectionValueLabel(week, 'en')).toMatch(/168 h/)
    expect(collectionValueLabel(week, 'pl')).toMatch(/168 godz\./)
  })

  it('porównanie z ref.* ma wartość i źródło referencji, a kwalifikatory istnieją w PL i EN', () => {
    const physical = built.layout.exhibits.filter(e => e.type === 'physical-comparison')
    expect(physical.length).toBeGreaterThan(0)
    const lines = physical.flatMap(e => describeExhibitComparison(e, 'en'))
    expect(lines.some(l => /Your total is (about|less than)/.test(l))).toBe(true)
    expect(lines.join(' ')).not.toMatch(FORMULA)
    for (const id of ['earth-moon', 'olympic-pool-min', 'juice-box', 'soda-can']) {
      expect(dictionaries.en).toHaveProperty(`plaque.refnote.${id}`)
      expect(dictionaries.pl).toHaveProperty(`plaque.refnote.${id}`)
    }
    const pl = physical.flatMap(e => describeExhibitComparison(e, 'pl')).join(' ')
    expect(pl).toMatch(/Twój wynik to/)
  })
})

describe('E3-19 (b) podpisy choreografii Scale', () => {
  const coffee = { id: 'coffee.total', unit: 'count', value: 8766, kind: 'estimate' } as const
  it('krok zależy od czasu (0–1,8 / 1,8–4,2 / 4,2–7,6 / 7,6–9,5 s)', () => {
    expect([0, 1.79, 1.8, 4.19, 4.2, 7.59, 7.6, 9.4, 12].map(scaleCaptionStepAt)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 4])
    expect(SCALE_CAPTION_REDUCED_STEPS).toEqual([1, 4])
  })
  it('teksty kroków 1–4 PL i EN', () => {
    expect(scaleCaptionText(1, coffee, 10, 'pl')).toBe('Jedna filiżanka.')
    expect(scaleCaptionText(1, coffee, 10, 'en')).toBe('One cup.')
    expect(scaleCaptionText(2, coffee, 10, 'pl')).toBe('Za nią — reszta.')
    expect(scaleCaptionText(3, coffee, 10, 'en')).toBe('≈ 8,766 cups.')
    expect(scaleCaptionText(4, coffee, 10, 'pl')).toBe('≈ 8766 filiżanek · 1 model = 10')
    expect(scaleCaptionText(1, { id: 'sleep.hours', unit: 'hour', value: 1, kind: 'calculated' }, 100, 'pl')).toBe('Jedna godzina.')
  })
})

describe('E3-19 (c) limit tytułu', () => {
  it('każdy tytuł eksponatu ≤ 32 znaków w PL i EN', () => {
    const titles = Object.keys(dictionaries.en).filter(k => k.startsWith('exhibit.') && k.endsWith('.title'))
    for (const key of titles) {
      for (const locale of ['en', 'pl'] as Locale[]) {
        const text = (dictionaries[locale] as Record<string, string>)[key]!
        expect(text.length, `${locale} ${key}: ${text}`).toBeLessThanOrEqual(32)
      }
    }
  })
})

describe('E3-19 (d) panel rzeźby atrium', () => {
  it('pokazuje opis, największe liczby (nazwa zamiast id) i zamyka się Esc', () => {
    const stats = [
      { schemaVersion: 1, id: 'coffee.total', value: 8766, unit: 'count', kind: 'estimate', method: 'stat.method.habit-total', source: 'declared.coffee', inputs: [] },
    ] as never
    const onClose = vi.fn()
    render(createElement(AtriumSculpturePanel, { open: true, topStats: stats, onClose }))
    expect(screen.getByTestId('sculpture-panel')).toBeTruthy()
    expect(screen.getByText('The Museum Sculpture')).toBeTruthy()
    expect(screen.getByText('Coffee')).toBeTruthy()
    expect(screen.queryByText('coffee.total')).toBeNull()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalled()
  })
})
