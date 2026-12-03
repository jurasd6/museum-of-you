import { describe, expect, it } from 'vitest'
import { quickAnswersToProfile } from '../../../core/quick'
import type { LifeStatistics } from '../../../core/schema'
import { calculateStatistics } from '../../../statistics'
import { OBJECT_WALL_STATISTIC_IDS, objectKinds, objectWallAccepts } from './index'
import { objectWallDefinition } from './object-wall'

const base = calculateStatistics(quickAnswersToProfile({ water: { value: 2, fromAge: 18 }, coffee: { value: 2, fromAge: 18 }, age: 25 }, '2026-03-01'))
const withUnit = (stats: LifeStatistics, prefix: string, unit: LifeStatistics['values'][number]['unit']): LifeStatistics =>
  ({ ...stats, values: stats.values.map(v => v.id.startsWith(prefix) ? { ...v, unit } : v) })

describe('ściana przedmiotów: dozwolone pary ID–jednostka (R-01 W7)', () => {
  it('każde ID ściany ma jawną listę jednostek; litry nie są sztukami żadnego z nich', () => {
    for (const id of OBJECT_WALL_STATISTIC_IDS) {
      expect(objectKinds[id]!.units.length, id).toBeGreaterThan(0)
      expect(objectWallAccepts({ id, unit: 'litre' }), id).toBe(false)
      expect(objectWallAccepts({ id, unit: 'hour' }), id).toBe(false)
    }
  })
  it('woda: count = szklanki (też w wariancie rocznym), litry odrzucone, nieznane ID odrzucone', () => {
    expect(objectWallAccepts({ id: 'water.total', unit: 'count' })).toBe(true)
    expect(objectWallAccepts({ id: 'water.year-total', unit: 'count' })).toBe(true)
    expect(objectWallAccepts({ id: 'water.total', unit: 'litre' })).toBe(false)
    expect(objectWallAccepts({ id: 'water.year-total', unit: 'litre' })).toBe(false)
    expect(objectWallAccepts({ id: 'coffee.total', unit: 'step' })).toBe(false)
    expect(objectWallAccepts({ id: 'mystery.total', unit: 'count' })).toBe(false)
  })
  it('select: woda w szklankach trafia na ścianę, woda w litrach — nie (ani przez wariant roczny)', () => {
    const ids = (s: LifeStatistics) => objectWallDefinition.select(s).map(v => v.id)
    expect(ids(base)).toContain('water.total')
    const litres = withUnit(base, 'water.', 'litre')
    expect(ids(litres).some(id => id.startsWith('water.'))).toBe(false)
    expect(ids(litres)).toContain('coffee.total') // inne statystyki bez zmian
  })
})
