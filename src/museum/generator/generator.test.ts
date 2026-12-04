import { performance } from 'node:perf_hooks'
import { describe, expect, it } from 'vitest'
import { quickAnswersToProfile, type QuickAnswers } from '../../core/quick'
import { ExhibitParamsSchema, SculptureParametersSchema, type MuseumConfig, type MuseumLayout, type ProfileInput, type Statistic } from '../../core/schema'
import { calculateStatistics } from '../../statistics'
import type { RoomKind } from '../rooms'
import { findPath, interactionPoint, rectCenter, validateLayout } from '../layout'
import { PLAYER_RADIUS, movePlayer } from '../physics'
import { DEMO_AS_OF, DEMO_PROFILE, EXAMPLE_AS_OF, exampleProfiles } from './fixtures/profiles'
import {
  EMPTY_ROOM_NOTICE, GENERATOR_VERSION, GenerationError, MVP_ROOMS, SLICE_ROOMS, buildMvpInputs, generateLayout, generateLayoutReport,
  makeConfig, seedFromProfile,
} from './index'

const ALL_TYPES = [
  'object-wall', 'object-stack', 'monumental-counter', 'atrium-sculpture', 'life-timeline', 'wall-of-days', 'week-168', 'hourglass',
  'activity-clocks', 'screen-wall', 'hours-corridor', 'cinema-screen', 'spatial-chart', 'future-scenario', 'scale-room',
  'physical-comparison', 'method-kiosk',
]
/** installations-mvp §3 (przydział do sal). */
const ROOMS_OF_TYPE: Readonly<Record<string, readonly string[]>> = {
  'object-wall': ['habits'], 'object-stack': ['habits'], 'monumental-counter': ['time', 'digital'], 'life-timeline': ['time'],
  'wall-of-days': ['time'], 'week-168': ['time'], hourglass: ['time'], 'activity-clocks': ['time'], 'screen-wall': ['digital'],
  'hours-corridor': ['digital'], 'cinema-screen': ['digital'], 'spatial-chart': ['digital'], 'future-scenario': ['future'],
  'scale-room': ['scale'], 'physical-comparison': ['habits', 'scale'], 'method-kiosk': ['future', 'scale'],
}

function configOf(profile: ProfileInput, rooms: readonly RoomKind[], seed = seedFromProfile(profile), mvp = true): MuseumConfig {
  const statistics = calculateStatistics(profile)
  const config = makeConfig(statistics, seed, [...rooms])
  return mvp ? { ...config, mvp: buildMvpInputs(profile, statistics, seed) } : config
}
const fixture = (i: number) => {
  const f = exampleProfiles[i]
  if (!f) throw new Error('brak fixture')
  return f.profile
}
const configFor = (i: number, rooms: readonly RoomKind[] = MVP_ROOMS, seed?: number) => configOf(fixture(i), rooms, seed)
const kinds = (layout: MuseumLayout) => layout.rooms.map(r => r.kind).sort()

function walk(layout: MuseumLayout, from: readonly [number, number], to: readonly [number, number]) {
  const path = findPath(layout.collision, from, to)
  expect(path).not.toBeNull()
  let at: readonly [number, number] = from
  for (const next of path!.slice(1)) {
    const moved = movePlayer(layout.collision, at, [next[0] - at[0], next[1] - at[1]], PLAYER_RADIUS)
    expect(Math.hypot(moved[0] - next[0], moved[1] - next[1])).toBeLessThan(1e-4)
    at = moved
  }
  expect(Math.hypot(at[0] - to[0], at[1] - to[1])).toBeLessThan(1e-4)
}

describe('makeConfig', () => {
  it('zawsze zawiera atrium, kanoniczna kolejność sal, wersja generatora 2', () => {
    const stats = calculateStatistics(fixture(0))
    const config = makeConfig(stats, 7, ['scale', 'digital', 'time', 'habits', 'future'])
    expect(config.rooms).toEqual(MVP_ROOMS)
    expect(GENERATOR_VERSION).toBe(2)
    expect(config.generatorVersion).toBe(2)
  })
})

describe('generateLayout v2', () => {
  it('ten sam config → identyczny JSON (dwa uruchomienia)', () => {
    for (let i = 0; i < exampleProfiles.length; i++) {
      for (const rooms of [SLICE_ROOMS, MVP_ROOMS]) {
        const config = configFor(i, rooms)
        expect(JSON.stringify(generateLayout(config))).toBe(JSON.stringify(generateLayout(structuredClone(config))))
      }
    }
  })

  it('różne profile → różne layouty; seed zmienia układ', () => {
    const layouts = exampleProfiles.map((_, i) => JSON.stringify(generateLayout(configFor(i, MVP_ROOMS, 12345))))
    expect(new Set(layouts).size).toBe(layouts.length)
    const bySeed = new Set([1, 2, 3, 4, 5, 6].map(seed => JSON.stringify(generateLayout(configFor(0, MVP_ROOMS, seed)).modules)))
    expect(bySeed.size).toBeGreaterThan(1)
  })

  it('200 seedów × 3 fixture’y × (SLICE_ROOMS i 6 sal) → validateLayout == []', () => {
    let fallbacks = 0
    for (const rooms of [SLICE_ROOMS, MVP_ROOMS]) {
      for (let i = 0; i < exampleProfiles.length; i++) {
        for (let seed = 0; seed < 200; seed++) {
          const { layout, attempt } = generateLayoutReport(configFor(i, rooms, seed * 2654435761 >>> 0))
          expect(validateLayout(layout)).toEqual([])
          expect(kinds(layout)).toEqual([...rooms].sort())
          if (attempt === -1) fallbacks++
        }
      }
    }
    console.info(`[E2-05] układy awaryjne: ${fallbacks} / 1200`)
    expect(fallbacks).toBe(0)
  }, 180_000)

  it('każdy z 17 typów występuje w co najmniej jednym fixture; params zgodne ze schematem; przydział do sal', () => {
    const seen = new Set<string>()
    for (let i = 0; i < exampleProfiles.length; i++) {
      const layout = generateLayout(configFor(i))
      if (layout.sculpture) {
        seen.add('atrium-sculpture')
        const { height, elements, accents, twist, timeShares } = layout.sculpture
        const parameters = { height, elements, accents, twist, timeShares }
        expect(SculptureParametersSchema.safeParse(parameters).success).toBe(true)
      }
      for (const e of layout.exhibits) {
        seen.add(e.type)
        expect(ROOMS_OF_TYPE[e.type]).toContain(e.roomId)
        if (e.params) {
          expect(ExhibitParamsSchema.parse(e.params).type).toBe(e.type)
        } else expect(e.type).toBe('life-timeline')
        expect(e.title).toMatch(/^exhibit\.[a-z0-9-]+(\.[a-z0-9-]+)*\.title$/)
        expect(e.description).toBe(e.title.replace(/\.title$/, '.description'))
        expect(e.privacy).toBe('private')
      }
    }
    expect([...seen].sort()).toEqual([...ALL_TYPES].sort())
  })

  it('pełny profil demo w 6 salach: wszystkie sale z eksponatami, klucze tytułów sal, rzeźba spójna z kolizją', () => {
    const layout = generateLayout(configFor(0))
    expect(validateLayout(layout)).toEqual([])
    for (const r of layout.rooms) {
      expect(r.titleKey).toBe(`room.kind.${r.kind}`)
      if (r.kind !== 'atrium') expect(layout.exhibits.some(e => e.roomId === r.id)).toBe(true)
    }
    const s = layout.sculpture!
    expect(s.footprint.width).toBe(3.6)
    expect(layout.collision.solids).toContainEqual(s.footprint)
    expect(s.accents).toEqual(['books', 'music', 'nature'])
    const habitsWall = layout.exhibits.find(e => e.type === 'object-wall')!
    expect(habitsWall.space.pedestalFootprint).toBeDefined()
    expect(layout.collision.solids).toContainEqual(habitsWall.space.pedestalFootprint)
    const scale = layout.exhibits.find(e => e.type === 'scale-room')!
    expect([scale.space.footprint.width, scale.space.footprint.depth].sort()).toEqual([12, 4])
    const corridor = layout.exhibits.find(e => e.type === 'hours-corridor')!
    expect(layout.collision.solids).not.toContainEqual(corridor.space.footprint)
  })

  it('spawnYaw kieruje kamerę na rzeźbę', () => {
    for (let seed = 0; seed < 8; seed++) {
      const layout = generateLayout(configFor(0, MVP_ROOMS, seed))
      const yaw = layout.spawnYaw!
      const [dx, dz] = [layout.sculpture!.position[0] - layout.spawn[0], layout.sculpture!.position[2] - layout.spawn[2]]
      const len = Math.hypot(dx, dz)
      expect((-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / len).toBeCloseTo(1, 6)
    }
  })

  it('puste odpowiedzi → atrium z rzeźbą + 5 przechodnich sal z komunikatem, bez fikcyjnych eksponatów', () => {
    const profile = quickAnswersToProfile({}, EXAMPLE_AS_OF)
    for (const mvp of [true, false]) {
      const layout = generateLayout(configOf(profile, MVP_ROOMS, seedFromProfile(profile), mvp))
      expect(validateLayout(layout)).toEqual([])
      expect(layout.rooms).toHaveLength(6)
      expect(layout.exhibits).toEqual([])
      expect(layout.rooms.filter(r => r.kind !== 'atrium').every(r => r.notice === EMPTY_ROOM_NOTICE)).toBe(true)
      expect(layout.sculpture).toMatchObject({ height: 2.6, elements: 4, timeShares: {} })
    }
  })

  it('bez projekcji mvp (np. pakiet publiczny): tylko instalacje ze statystyk, oś życia bez params', () => {
    const layout = generateLayout(configOf(fixture(0), MVP_ROOMS, 77, false))
    expect(validateLayout(layout)).toEqual([])
    const types = new Set(layout.exhibits.map(e => e.type))
    for (const t of ['wall-of-days', 'week-168', 'hourglass']) expect(types.has(t)).toBe(false)
    expect(layout.exhibits.find(e => e.type === 'life-timeline')?.params).toBeUndefined()
    expect(layout.sculpture?.accents).toEqual([])
  })

  it('dane wpływają na rozmiar i kolejność sal', () => {
    const empty = quickAnswersToProfile({}, EXAMPLE_AS_OF)
    const emptyLayout = generateLayout(configOf(empty, MVP_ROOMS, 99))
    const fullLayout = generateLayout(configFor(0, MVP_ROOMS, 99))
    const area = (l: MuseumLayout, kind: string) => { const r = l.rooms.find(x => x.kind === kind)!; return r.bounds.width * r.bounds.depth }
    for (const kind of ['habits', 'time', 'digital']) expect(area(fullLayout, kind)).toBeGreaterThan(area(emptyLayout, kind))
    // Sala Cyfrowa seniora (bez danych cyfrowych) jest pusta i najmniejsza.
    const senior = generateLayout(configFor(1, MVP_ROOMS, 99))
    expect(senior.rooms.find(r => r.kind === 'digital')?.notice).toBe(EMPTY_ROOM_NOTICE)
    expect(area(senior, 'digital')).toBe(64)
  })

  it('wymuszony układ awaryjny dla 6 sal i slice’a przechodzi walidację (fallback=true)', () => {
    const profiles = [...exampleProfiles.map(f => f.profile), quickAnswersToProfile({}, EXAMPLE_AS_OF)]
    for (const profile of profiles) {
      for (const rooms of [SLICE_ROOMS, MVP_ROOMS]) {
        const config = configOf(profile, rooms)
        const report = generateLayoutReport(config, { maxAttempts: 0 })
        expect(report.attempt).toBe(-1)
        expect(report.layout.fallback).toBe(true)
        expect(validateLayout(report.layout)).toEqual([])
        expect(report.layout.exhibits.length).toBe(generateLayout(config).exhibits.length)
      }
    }
  })

  it('podzbiory sal, w tym sama Sala Skali (porównanie fizyczne trafia do scale)', () => {
    const scaleOnly = generateLayout(configFor(0, ['atrium', 'scale']))
    expect(validateLayout(scaleOnly)).toEqual([])
    expect(scaleOnly.exhibits.map(e => e.type).sort()).toEqual(['method-kiosk', 'physical-comparison', 'scale-room'])
    const habits = generateLayout(configFor(0, ['atrium', 'habits']))
    expect(validateLayout(habits)).toEqual([])
    expect(habits.exhibits.every(e => e.roomId === 'habits')).toBe(true)
  })

  it('odrzuca konfigurację v1 i nieznaną wersję czytelnym kodem', () => {
    for (const generatorVersion of [1, 99]) {
      const config = { ...configFor(0), generatorVersion }
      try {
        generateLayout(config)
        expect.unreachable()
      } catch (error) {
        expect(error).toBeInstanceOf(GenerationError)
        expect((error as GenerationError).code).toBe('UNSUPPORTED_GENERATOR_VERSION')
      }
    }
  })

  it('maksymalne wartości wciąż dają poprawny layout (nadmiar pomijany z komunikatem)', () => {
    const answers: QuickAnswers = {
      age: 99, sleep: { value: 12 }, 'work-study': { value: 14, daysPerWeek: 7 }, screen: { value: 16 }, music: { value: 10 }, movement: { value: 14 },
      coffee: { value: 10, fromAge: 10 }, tea: { value: 10, fromAge: 4 }, water: { value: 15, fromAge: 0 },
      'reading-pages': { value: 200, fromAge: 6 }, steps: { value: 25000, fromAge: 4 }, interests: ['books', 'film', 'music', 'sport', 'travel'],
    }
    const profile = quickAnswersToProfile(answers, EXAMPLE_AS_OF)
    for (const seed of [0, 1, 2, 3]) {
      for (const rooms of [SLICE_ROOMS, MVP_ROOMS]) {
        const layout = generateLayout(configOf(profile, rooms, seed))
        expect(validateLayout(layout)).toEqual([])
        expect(layout.exhibits.filter(e => e.type === 'object-wall')).toHaveLength(5)
      }
    }
  })
})

describe('profil demo', () => {
  it('DEMO_PROFILE = example-full, oznaczony jako przykład, stały dzień odniesienia', () => {
    expect(DEMO_PROFILE.id).toBe('example-full')
    expect(DEMO_PROFILE.note).toMatch(/Przykład \(fikcyjna osoba\)/)
    expect(DEMO_PROFILE.profile.asOf).toBe(DEMO_AS_OF)
    expect(DEMO_PROFILE.profile).toEqual(quickAnswersToProfile(DEMO_PROFILE.answers, DEMO_AS_OF))
  })
})

describe('integracja i ruch', () => {
  it('quickAnswersToProfile → calculateStatistics → makeConfig (+mvp) → generateLayout → validateLayout', () => {
    const profile = quickAnswersToProfile(DEMO_PROFILE.answers, DEMO_AS_OF)
    const statistics = calculateStatistics(profile)
    const seed = seedFromProfile(profile)
    const layout = generateLayout({ ...makeConfig(statistics, seed, [...MVP_ROOMS]), mvp: buildMvpInputs(profile, statistics, seed) })
    expect(validateLayout(layout)).toEqual([])
    const byId = new Map(statistics.values.map((s: Statistic) => [s.id, s]))
    for (const e of layout.exhibits) {
      // Tabliczka scenariusza to wynik futureScenario (estimate), pozostałe — statystyki z calculateStatistics.
      if (e.type === 'future-scenario') expect(e.statistic.kind).toBe('estimate')
      else expect(e.statistic).toEqual(byId.get(e.statistic.id))
    }
    expect(layout.exhibits.length).toBeGreaterThanOrEqual(20)
  })

  it('movePlayer: od spawnu do wejścia każdej sali, punktu interakcji każdego eksponatu i przez korytarz godzin', () => {
    let corridors = 0
    for (let i = 0; i < exampleProfiles.length; i++) {
      const layout = generateLayout(configFor(i))
      const spawn = [layout.spawn[0], layout.spawn[2]] as const
      for (const r of layout.rooms) walk(layout, spawn, [r.entrance[0], r.entrance[2]])
      for (const e of layout.exhibits) walk(layout, spawn, interactionPoint(e))
      for (const e of layout.exhibits.filter(x => x.type === 'hours-corridor')) {
        corridors++
        const [cx, cz] = rectCenter(e.space.footprint)
        const front = interactionPoint(e)
        const back: [number, number] = [2 * cx - front[0], 2 * cz - front[1]]
        walk(layout, spawn, front)
        // Prosto osią korytarza, z jednego końca na drugi.
        const moved = movePlayer(layout.collision, front, [back[0] - front[0], back[1] - front[1]], PLAYER_RADIUS)
        expect(Math.hypot(moved[0] - back[0], moved[1] - back[1])).toBeLessThan(1e-4)
      }
    }
    expect(corridors).toBeGreaterThan(0)
  })

  it('czas generacji < 50 ms (profil demo, 6 sal i slice)', { retry: 2 }, () => {
    // F-17: średnia wall-clock z jednego przebiegu padała przy pełnym `npm test`
    // (równoległe workery). Rozgrzewka + mediana z krótkich prób; przy obciążeniu/CI
    // próg rośnie z lekką sondą CPU (nadal łapie regresję rzędu setek ms).
    const hardMs = 50
    const softCapMs = 200
    const quietProbeMs = 1.1
    const sampleCount = 9

    const probeMs = (): number => {
      const t0 = performance.now()
      let x = 0
      for (let i = 0; i < 1_000_000; i++) x = Math.imul(x ^ i, 0x5bd1e995)
      void x
      return Math.max(performance.now() - t0, 0.05)
    }
    const probes = [probeMs(), probeMs(), probeMs()].sort((a, b) => a - b)
    const load = Math.min(4, Math.max(1, probes[1]! / quietProbeMs))
    const budget = Math.min(softCapMs, hardMs * Math.max(load, process.env.CI ? 2 : 1))

    for (const rooms of [MVP_ROOMS, SLICE_ROOMS]) {
      const config = configFor(0, rooms)
      generateLayout(config)
      generateLayout(config)
      const times: number[] = []
      for (let k = 0; k < sampleCount; k++) {
        const t0 = performance.now()
        generateLayout(config)
        times.push(performance.now() - t0)
      }
      times.sort((a, b) => a - b)
      const min = times[0]!
      const median = times[(times.length - 1) >> 1]!
      console.info(
        `[F-17] ${rooms.length} sal: min ${min.toFixed(2)} ms, mediana ${median.toFixed(2)} ms, ` +
          `budget ${budget.toFixed(0)} ms (load×${load.toFixed(2)})`,
      )
      expect(median).toBeLessThan(budget)
    }
  })
})
