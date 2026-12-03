import { performance } from 'node:perf_hooks'
import { describe, expect, it } from 'vitest'
import type { Statistic } from '../../core/schema'
import { quickAnswersToProfile } from '../../core/quick'
import { calculateStatistics } from '../../statistics'
import { findPath, interactionPoint, validateLayout } from '../layout'
import { PLAYER_RADIUS, movePlayer } from '../physics'
import { EXAMPLE_AS_OF, exampleProfiles } from './fixtures/profiles'
import {
  GENERATOR_VERSION, GenerationError, SLICE_ROOMS, generateLayout, generateLayoutReport, makeConfig, roomForExhibit, seedFromProfile,
} from './index'

const configFor = (index: number, seed?: number) => {
  const fixture = exampleProfiles[index]
  if (!fixture) throw new Error('brak fixture')
  return makeConfig(calculateStatistics(fixture.profile), seed ?? seedFromProfile(fixture.profile), [...SLICE_ROOMS])
}

describe('makeConfig', () => {
  it('zawsze zawiera atrium, kanoniczna kolejność sal, wersja generatora', () => {
    const stats = calculateStatistics(exampleProfiles[0]!.profile)
    const config = makeConfig(stats, 7, ['digital', 'time', 'habits'])
    expect(config.rooms).toEqual(['atrium', 'time', 'habits', 'digital'])
    expect(config.generatorVersion).toBe(GENERATOR_VERSION)
    expect(config.statistics).toEqual(stats)
  })
})

describe('generateLayout', () => {
  it('ten sam config → identyczny JSON (dwa uruchomienia)', () => {
    for (let i = 0; i < exampleProfiles.length; i++) {
      const config = configFor(i)
      expect(JSON.stringify(generateLayout(config))).toBe(JSON.stringify(generateLayout(structuredClone(config))))
    }
  })

  it('różne profile → różne layouty; seed zmienia układ', () => {
    const layouts = exampleProfiles.map((_, i) => JSON.stringify(generateLayout(configFor(i, 12345))))
    expect(new Set(layouts).size).toBe(layouts.length)
    const bySeed = new Set([1, 2, 3, 4, 5, 6].map(seed => JSON.stringify(generateLayout(configFor(0, seed)).modules)))
    expect(bySeed.size).toBeGreaterThan(1)
  })

  it('200 seedów × fixture: poprawny layout z 4 salami', () => {
    let fallbacks = 0
    for (let i = 0; i < exampleProfiles.length; i++) {
      for (let seed = 0; seed < 200; seed++) {
        const { layout, attempt } = generateLayoutReport(configFor(i, seed * 2654435761 >>> 0))
        expect(validateLayout(layout)).toEqual([])
        expect(layout.rooms.map(r => r.kind).sort()).toEqual(['atrium', 'digital', 'habits', 'time'])
        if (attempt === -1) fallbacks++
      }
    }
    expect(fallbacks).toBe(0)
  }, 60_000)

  it('przydział eksponatów do sal i pola Exhibit', () => {
    const layout = generateLayout(configFor(0))
    const roomOf = (id: string) => layout.exhibits.find(e => e.statistic.id === id)?.roomId
    expect(roomOf('coffee.total')).toBe('habits')
    expect(roomOf('life.days')).toBe('time')
    expect(roomOf('sleep.hours')).toBe('time')
    expect(layout.exhibits.filter(e => e.roomId === 'digital').map(e => e.statistic.id.split('.')[0]).sort()).toEqual(['music', 'screen'])
    for (const e of layout.exhibits) {
      expect(roomForExhibit(e.type, e.statistic.id)).toBe(e.roomId)
      expect(e.title).toBe(`exhibit.${e.type}.${e.statistic.id}.title`)
      expect(e.description).toBe(`exhibit.${e.type}.${e.statistic.id}.description`)
      expect(e.privacy).toBe('private')
      if (e.type === 'object-wall') { expect(e.space.mount).toBe('wall'); expect(e.scale).toBeDefined() }
      else expect(e.geometry).toBe(e.type)
    }
  })

  it('puste odpowiedzi → atrium + 3 przechodnie sale bez eksponatów', () => {
    const profile = quickAnswersToProfile({}, EXAMPLE_AS_OF)
    const layout = generateLayout(makeConfig(calculateStatistics(profile), seedFromProfile(profile), [...SLICE_ROOMS]))
    expect(validateLayout(layout)).toEqual([])
    expect(layout.rooms).toHaveLength(4)
    expect(layout.exhibits).toEqual([])
    expect(layout.doors.length).toBeGreaterThanOrEqual(3)
  })

  it('dane wpływają na rozmiar sal', () => {
    const empty = quickAnswersToProfile({}, EXAMPLE_AS_OF)
    const emptyLayout = generateLayout(makeConfig(calculateStatistics(empty), 99, [...SLICE_ROOMS]))
    const fullLayout = generateLayout(configFor(0, 99))
    const area = (l: typeof fullLayout, kind: string) => { const r = l.rooms.find(x => x.kind === kind)!; return r.bounds.width * r.bounds.depth }
    expect(area(fullLayout, 'habits')).toBeGreaterThan(area(emptyLayout, 'habits'))
    expect(area(fullLayout, 'time')).toBeGreaterThan(area(emptyLayout, 'time'))
  })

  it('wymuszony układ awaryjny przechodzi walidację i ma fallback=true', () => {
    for (let i = 0; i < exampleProfiles.length; i++) {
      const report = generateLayoutReport(configFor(i), { maxAttempts: 0 })
      expect(report.attempt).toBe(-1)
      expect(report.layout.fallback).toBe(true)
      expect(validateLayout(report.layout)).toEqual([])
      expect(report.layout.exhibits.length).toBe(generateLayout(configFor(i)).exhibits.length)
    }
  })

  it('podzbiór sal (np. publiczny) i wszystkie 6 rodzajów sal', () => {
    const stats = calculateStatistics(exampleProfiles[0]!.profile)
    const subset = generateLayout(makeConfig(stats, 5, ['habits']))
    expect(validateLayout(subset)).toEqual([])
    expect(subset.rooms.map(r => r.kind)).toEqual(['atrium', 'habits'])
    expect(subset.exhibits.every(e => e.roomId === 'habits')).toBe(true)
    for (const seed of [0, 1, 2, 3, 4]) {
      const all = generateLayout(makeConfig(stats, seed, ['time', 'habits', 'digital', 'future', 'scale']))
      expect(validateLayout(all)).toEqual([])
      expect(all.rooms).toHaveLength(6)
    }
  })

  it('odrzuca nieznaną wersję generatora czytelnym kodem', () => {
    const config = { ...configFor(0), generatorVersion: 99 }
    expect(() => generateLayout(config)).toThrow(GenerationError)
    try { generateLayout(config) } catch (error) { expect((error as GenerationError).code).toBe('UNSUPPORTED_GENERATOR_VERSION') }
  })

  it('maksymalne wartości nawyków wciąż dają poprawny layout', () => {
    const answers = {
      age: 99, sleep: { value: 12 }, 'work-study': { value: 14, daysPerWeek: 7 }, screen: { value: 16 }, music: { value: 10 }, movement: { value: 14 },
      coffee: { value: 10, fromAge: 10 }, tea: { value: 10, fromAge: 4 }, water: { value: 15, fromAge: 0 },
      'reading-pages': { value: 200, fromAge: 6 }, steps: { value: 25000, fromAge: 4 },
    } as const
    const profile = quickAnswersToProfile(answers, EXAMPLE_AS_OF)
    for (const seed of [0, 1, 2, 3]) {
      const layout = generateLayout(makeConfig(calculateStatistics(profile), seed, [...SLICE_ROOMS]))
      expect(validateLayout(layout)).toEqual([])
      expect(layout.exhibits.filter(e => e.roomId === 'habits')).toHaveLength(5)
    }
  })
})

describe('integracja i ruch', () => {
  it('quickAnswersToProfile → calculateStatistics → makeConfig → generateLayout → validateLayout', () => {
    const fixture = exampleProfiles[0]!
    const profile = quickAnswersToProfile(fixture.answers, EXAMPLE_AS_OF)
    const statistics = calculateStatistics(profile)
    const layout = generateLayout(makeConfig(statistics, seedFromProfile(profile), [...SLICE_ROOMS]))
    expect(validateLayout(layout)).toEqual([])
    const ids = new Set(statistics.values.map((s: Statistic) => s.id))
    for (const e of layout.exhibits) expect(ids.has(e.statistic.id)).toBe(true)
    expect(layout.exhibits.length).toBeGreaterThanOrEqual(9)
  })

  it('movePlayer: od spawnu przez drzwi do wejścia każdej sali i do każdego eksponatu', () => {
    for (let i = 0; i < exampleProfiles.length; i++) {
      const layout = generateLayout(configFor(i))
      const spawn = [layout.spawn[0], layout.spawn[2]] as const
      const targets = [
        ...layout.rooms.map(r => [r.entrance[0], r.entrance[2]] as const),
        ...layout.exhibits.map(e => interactionPoint(e)),
      ]
      for (const target of targets) {
        const path = findPath(layout.collision, spawn, target)
        expect(path).not.toBeNull()
        let at: readonly [number, number] = spawn
        for (const next of path!.slice(1)) {
          const moved = movePlayer(layout.collision, at, [next[0] - at[0], next[1] - at[1]], PLAYER_RADIUS)
          expect(Math.hypot(moved[0] - next[0], moved[1] - next[1])).toBeLessThan(1e-4)
          at = moved
        }
        expect(Math.hypot(at[0] - target[0], at[1] - target[1])).toBeLessThan(1e-4)
      }
    }
  })

  it('czas generacji typowego profilu < 50 ms', () => {
    const config = configFor(0)
    generateLayout(config)
    const runs = 20
    const t0 = performance.now()
    for (let k = 0; k < runs; k++) generateLayout(config)
    const avg = (performance.now() - t0) / runs
    console.info(`[E1-03] średni czas generateLayout: ${avg.toFixed(2)} ms`)
    expect(avg).toBeLessThan(50)
  })
})
