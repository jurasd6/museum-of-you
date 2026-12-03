import { describe, expect, it } from 'vitest'
import type { Statistic } from '../../../core/schema'
import { getModuleTemplate, WALL_THICKNESS, MIN_PASSAGE } from '../../architecture'
import {
  BLOCKS_OF_1000_MAX, COUNTER_STATISTIC_IDS, COUNTER_YEAR_STATISTIC_IDS, COUNTER_LAST_RESORT_IDS, GROUPS_OF_10_MAX, OBJECT_WALL_STATISTIC_IDS, OBJECT_WALL_YEAR_STATISTIC_IDS, ONE_TO_ONE_MAX, TIMELINE_STATISTIC_IDS,
  exhibitDefinitions, exhibitFitsRoom, getExhibitDefinition, objectKinds, objectWallScale,
} from './index'

const stat = (id: string, value: number): Statistic => ({
  schemaVersion: 1, id, value, unit: 'count', kind: 'estimate', method: 'test-method', source: 'test', inputs: [],
})
const stats = (...s: Statistic[]) => ({ schemaVersion: 1 as const, asOf: '2026-12-03', values: s })

const standard = getModuleTemplate('gallery-standard')!.footprint
const interior = { width: standard.width - WALL_THICKNESS, depth: standard.depth - WALL_THICKNESS }

describe('skala ściany przedmiotów', () => {
  const cases: [number, number, 'single' | 'instances' | 'groups'][] = [
    [0, 1, 'single'], [1, 1, 'single'], [16, 1, 'single'], [17, 1, 'instances'], [2000, 1, 'instances'],
    [2001, 10, 'groups'], [20000, 10, 'groups'], [20001, 1000, 'groups'], [10037, 10, 'groups'],
    [200000, 1000, 'groups'], [200001, 10000, 'groups'], [1000000, 10000, 'groups'],
  ]
  it.each(cases)('liczba %i → grupa %i (%s), niezmiennik sumy', (count, units, mode) => {
    const s = objectWallScale(count)
    expect(s.unitsPerModel).toBe(units)
    expect(s.mode).toBe(mode)
    expect(s.fullModels * s.unitsPerModel + s.remainder).toBe(count)
    expect(s.remainder).toBeGreaterThanOrEqual(0)
    expect(s.remainder).toBeLessThan(s.unitsPerModel)
  })

  it('wartości graniczne progów', () => {
    expect([ONE_TO_ONE_MAX, GROUPS_OF_10_MAX, BLOCKS_OF_1000_MAX]).toEqual([2000, 20000, 200000])
    expect(objectWallScale(20001)).toMatchObject({ fullModels: 20, remainder: 1 })
    expect(objectWallScale(1000000)).toMatchObject({ fullModels: 100, remainder: 0 })
    expect(objectWallScale(2001)).toMatchObject({ fullModels: 200, remainder: 1 })
  })

  it('przykład z ARCHITECTURE §5: 10 037 przy grupie 100 → 100 modeli i reszta 37', () => {
    expect(objectWallScale(10037, 100)).toEqual({ mode: 'groups', unitsPerModel: 100, fullModels: 100, remainder: 37 })
  })

  it('liczba modeli nigdy nie przekracza 2000, także dla ogromnych wartości', () => {
    for (const n of [5e6, 3e7, 2e9, 1e12]) {
      const s = objectWallScale(n)
      expect(s.fullModels).toBeLessThanOrEqual(2000)
      expect(s.fullModels * s.unitsPerModel + s.remainder).toBe(n)
    }
  })

  it('wartości ułamkowe i niepoprawne: zaokrąglenie (5113,5 → 5114), ujemne/NaN → 0', () => {
    const s = objectWallScale(5113.5)
    expect(s.fullModels * s.unitsPerModel + s.remainder).toBe(5114)
    expect(objectWallScale(-3).fullModels).toBe(0)
    expect(objectWallScale(Number.NaN)).toEqual({ mode: 'single', unitsPerModel: 1, fullModels: 0, remainder: 0 })
  })
})

describe('definicje eksponatów', () => {
  it('trzy typy w stałym porządku, wyszukiwalne po type', () => {
    expect(exhibitDefinitions.map(d => d.type)).toEqual(['object-wall', 'life-timeline', 'monumental-counter'])
    expect(getExhibitDefinition('life-timeline')).toBe(exhibitDefinitions[1])
    expect(getExhibitDefinition('nope')).toBeUndefined()
  })

  it('select wybiera tylko własne identyfikatory D-017 i pomija brakujące', () => {
    const all = stats(
      stat('coffee.total', 5114), stat('steps.total', 1e6), stat('life.days', 9855), stat('sleep.hours', 70000),
      stat('screen.hours', 40000), stat('coffee.rate', 2), stat('movement.hours', 100),
    )
    const [wall, timeline, counter] = exhibitDefinitions
    expect(wall!.select(all).map(s => s.id)).toEqual(['coffee.total', 'steps.total'])
    expect(timeline!.select(all).map(s => s.id)).toEqual(['life.days'])
    expect(counter!.select(all).map(s => s.id)).toEqual(['sleep.hours', 'screen.hours', 'movement.hours'])
    expect(wall!.select(stats())).toEqual([])
    const claimed = [...OBJECT_WALL_STATISTIC_IDS, ...OBJECT_WALL_YEAR_STATISTIC_IDS, ...TIMELINE_STATISTIC_IDS, ...COUNTER_STATISTIC_IDS, ...COUNTER_YEAR_STATISTIC_IDS, ...COUNTER_LAST_RESORT_IDS]
    expect(new Set(claimed).size).toBe(claimed.length)
  })

  it('D-018: zapasowe `.year-total` / `.year-hours` wybierane tylko przy braku głównego id', () => {
    const [wall, , counter] = exhibitDefinitions
    const onlyYear = stats(stat('coffee.year-total', 700), stat('tea.total', 40), stat('tea.year-total', 99), stat('screen.year-hours', 1500), stat('work-study.hours', 9000), stat('work-study.year-hours', 1800), stat('sleep.hours', 70000))
    expect(wall!.select(onlyYear).map(s => s.id)).toEqual(['coffee.year-total', 'tea.total'])
    expect(counter!.select(onlyYear).map(s => s.id)).toEqual(['sleep.hours', 'work-study.hours', 'screen.year-hours'])
    // łańcuch pracy/nauki: .hours → .year-hours → .workday-hours
    expect(counter!.select(stats(stat('work-study.year-hours', 1800), stat('work-study.workday-hours', 8))).map(s => s.id)).toEqual(['work-study.year-hours'])
    expect(counter!.select(stats(stat('work-study.workday-hours', 8))).map(s => s.id)).toEqual(['work-study.workday-hours'])
    expect(counter!.select(stats(stat('screen.workday-hours', 8))).map(s => s.id)).toEqual([])
    expect(counter!.measure(stat('work-study.workday-hours', 8)).size).toEqual([3.0, 2.4, 0.8])
    expect(wall!.measure(stat('coffee.year-total', 700)).scale).toMatchObject({ mode: 'instances', fullModels: 700 })
    expect(objectKinds['coffee.total']).toBeDefined()
    expect(wall!.measure(stat('water.year-total', 100)).scale).toMatchObject({ fullModels: 100, unitsPerModel: 1 })
  })

  it('object-wall: skala w measure zgodna z liczbą, woda: 1 model = 1 szklanka', () => {
    const wall = exhibitDefinitions[0]!
    const m = wall.measure(stat('coffee.total', 5113.5))
    expect(m.scale).toMatchObject({ mode: 'groups', unitsPerModel: 10, fullModels: 511, remainder: 4 })
    expect(m.mount).toBe('wall')
    const water = wall.measure(stat('water.total', 1000.1))
    expect(water.scale).toMatchObject({ mode: 'instances', unitsPerModel: 1, fullModels: 1000, remainder: 0 })
  })

  it('moduły siatki mają pole ≤ 0,012 m² (2000 modeli mieści się na jednej ścianie)', () => {
    for (const k of Object.values(objectKinds)) expect(k.pitch[0] * k.pitch[1]).toBeLessThanOrEqual(0.012 + 1e-9)
  })

  const values = [0, 1, 12, 500, 2000, 2001, 5114, 10037, 20001, 250000, 1e6, 3e8]
  it.each(values)('measure mieści się w standardowej galerii z przejściem ≥ 2,2 m (wartość %s)', value => {
    const sample = stats(...[...OBJECT_WALL_STATISTIC_IDS, ...TIMELINE_STATISTIC_IDS, ...COUNTER_STATISTIC_IDS].map(id => stat(id, value)))
    const yearly = stats(...[...OBJECT_WALL_YEAR_STATISTIC_IDS, ...COUNTER_YEAR_STATISTIC_IDS, ...COUNTER_LAST_RESORT_IDS].map(id => stat(id, value)))
    for (const def of exhibitDefinitions) {
      for (const s of [...def.select(sample), ...def.select(yearly)]) {
        const m = def.measure(s)
        expect(m.size.every(v => v > 0 && Number.isFinite(v))).toBe(true)
        expect(m.clearance).toBeGreaterThanOrEqual(MIN_PASSAGE)
        expect(m.size[1], `${def.type}/${s.id}`).toBeLessThanOrEqual(4.2 - 0.3) // 3,9 m: miejsce nad eksponatem i na oprawy
        expect(exhibitFitsRoom(m, interior), `${def.type}/${s.id}`).toBe(true)
      }
    }
  })

  it('exhibitFitsRoom odrzuca zbyt duży eksponat i obraca orientację', () => {
    const big = { size: [20, 2, 1] as [number, number, number], clearance: 2.2, mount: 'wall' as const }
    expect(exhibitFitsRoom(big, interior)).toBe(false)
    const long = { size: [13, 2, 1] as [number, number, number], clearance: 2.2, mount: 'wall' as const }
    expect(exhibitFitsRoom(long, interior)).toBe(true) // wzdłuż 13,7 m
  })

  it('oś życia i licznik: rozmiary rosną, ale są ograniczone', () => {
    const [, timeline, counter] = exhibitDefinitions
    const short = timeline!.measure(stat('life.days', 0)).size[0]
    const mid = timeline!.measure(stat('life.days', 10000)).size[0]
    const long = timeline!.measure(stat('life.days', 40000)).size[0]
    expect(short).toBe(4)
    expect(mid).toBeGreaterThan(short)
    expect(long).toBe(9)
    expect(timeline!.measure(stat('life.days', 10000)).mount).toBe('floor')
    expect(counter!.measure(stat('sleep.hours', 5)).size[1]).toBe(2.4)
    expect(counter!.measure(stat('sleep.hours', 1e9)).size[1]).toBe(3.6)
  })

  it('jest deterministyczne', () => {
    const wall = exhibitDefinitions[0]!
    expect(JSON.stringify(wall.measure(stat('coffee.total', 9999)))).toBe(JSON.stringify(wall.measure(stat('coffee.total', 9999))))
  })
})
