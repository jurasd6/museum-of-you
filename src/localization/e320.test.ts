import { describe, expect, it } from 'vitest'
import { buildMuseumFromProfile } from '../app/buildMuseum'
import { createMuseumSceneLabels } from '../app/museumLabels'
import { DEMO_PROFILE } from '../museum/generator/fixtures/profiles'
import { describeExhibitComparison, dictionaries, formatStatisticUnit, translate } from './index'

const ENGLISH_ROOM_NAME = /\b(Scale Room|Hall of|Digital Hall|Wall of|Time Cinema)\b/

describe('E3-20 W-2: PL bez angielskich nazw sal', () => {
  it('nazwy sal i tytuły eksponatów po polsku nie zawierają angielskich nazw sal', () => {
    for (const [key, value] of Object.entries(dictionaries.pl)) {
      if (!key.startsWith('room.') && !/^exhibit\..*\.title$/.test(key)) continue
      expect(value, `pl ${key}`).not.toMatch(ENGLISH_ROOM_NAME)
    }
    expect(translate('pl', 'room.kind.scale')).toBe('Sala Skali')
    expect(translate('pl', 'exhibit.scale-room.title')).toBe('Sala Skali')
  })

  it('tabliczki PL (tytuły) nie zawierają angielskich nazw sal', () => {
    const built = buildMuseumFromProfile(DEMO_PROFILE.profile)
    const labels = createMuseumSceneLabels('pl', n => String(n)).exhibitLabels
    for (const e of built.layout.exhibits) expect(labels(e).title, e.id).not.toMatch(ENGLISH_ROOM_NAME)
  })
})

describe('E3-20 D-1: jednostka stawki dziennej', () => {
  const steps = { id: 'steps.future-10y', unit: 'count' } as const
  it('odmienia „krok/kroki/kroków” i „step/steps” przez liczbę', () => {
    expect([1, 2, 5, 8000, 22].map(n => formatStatisticUnit(steps, n, 'pl', 'short'))).toEqual(['krok', 'kroki', 'kroków', 'kroków', 'kroki'])
    expect(formatStatisticUnit(steps, 8000, 'en', 'short')).toBe('steps')
    expect(formatStatisticUnit(steps, 1, 'en', 'short')).toBe('step')
  })
})

describe('E3-20 D-2: zdanie „nie znamy…” zależy od nawyku', () => {
  const built = buildMuseumFromProfile(DEMO_PROFILE.profile)
  const noRef = (habit: string, locale: 'en' | 'pl') =>
    built.layout.exhibits
      .filter(e => e.statistic.id.startsWith(habit + '.'))
      .flatMap(e => describeExhibitComparison(e, locale))
      .filter(l => /stride|books|kroku|książek/.test(l))
  it('kroki: tylko długość kroku; czytanie: tylko format książek; herbata i kawa: nic', () => {
    for (const l of noRef('steps', 'en')) {
      expect(l).toMatch(/stride/)
      expect(l).not.toMatch(/book/)
    }
    for (const l of noRef('steps', 'pl')) {
      expect(l).toMatch(/kroku/)
      expect(l).not.toMatch(/książek/)
    }
    for (const l of noRef('reading-pages', 'en')) {
      expect(l).toMatch(/books/)
      expect(l).not.toMatch(/stride/)
    }
    for (const l of noRef('reading-pages', 'pl')) {
      expect(l).toMatch(/książek/)
      expect(l).not.toMatch(/kroku/)
    }
    expect(noRef('tea', 'en')).toEqual([])
    expect(noRef('coffee', 'pl')).toEqual([])
    expect(noRef('steps', 'en').length).toBeGreaterThan(0)
  })
})
