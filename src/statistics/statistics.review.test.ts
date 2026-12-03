import { expect, it } from 'vitest'
import type { ActivityRecord, ProfileInput } from '../core/schema'
import { calculateStatistics, typicalWeek } from './index'
import { effectiveLength } from './activity'

const coffee = (id: string, value: number): ActivityRecord => ({
  schemaVersion: 1, id, activity: 'coffee', frequency: { per: 'day', unit: 'count', value },
  axis: 'age', period: { breaks: [], intensity: [] },
})
const profile = (activities: ActivityRecord[]): ProfileInput =>
  ({ schemaVersion: 1, asOf: '2026-03-01', activities })

it('R-01: przecięcie przerw i intensywności zgadza się z sumą jednostkowych dni', () => {
  for (let n = 0; n < 128; n++) {
    const b = { start: n % 15, end: n % 15 + 3 }
    const w = { start: n % 9, end: n % 9 + 7, multiplier: n % 4 }
    let expected = 0
    for (let t = 2; t < 18; t++)
      expected += t >= b.start && t < b.end ? 0 : t >= w.start && t < w.end ? w.multiplier : 1
    expect(effectiveLength({ start: 2, end: 18 }, [b], [w]).effective).toBe(expected)
  }
})

it.fails('R-01: suma dwóch niezależnych deklaracji jest calculated', () => {
  const { values } = calculateStatistics(profile([coffee('morning', 1), coffee('evening', 2)]))
  expect(values.find(s => s.id === 'coffee.rate')).toMatchObject({ value: 3, kind: 'calculated' })
})

it.fails('R-01: wybór bieżącej stawki na podstawie środka przedziału wymaga estimate', () => {
  const record = coffee('morning', 2)
  const p = profile([{ ...record, axis: 'age', period: { start: 25, breaks: [], intensity: [] } }])
  p.age = { min: 20, max: 30 }
  const rate = calculateStatistics(p).values.find(s => s.id === 'coffee.rate')
  expect(rate).toMatchObject({ value: 2, kind: 'estimate', inputs: expect.arrayContaining([expect.objectContaining({ key: 'age.assumed' })]) })
})

it.fails('R-01: ekran i ruch bez deklaracji rozłączności nie dają bilansu 168 h', () => {
  const p = profile(['screen', 'movement'].map(id => ({
    ...coffee(id, 1), activity: id, frequency: { value: 1, per: 'day', unit: 'hour' },
  })))
  expect(typicalWeek(p, calculateStatistics(p)).additive).toBe(false)
})

it.fails('R-01: przejście roku ISO 0099 → 0100 trwa jeden dzień', () => {
  const p = profile([{ ...coffee('morning', 1), axis: 'date', period: { start: '0099-12-31', breaks: [], intensity: [] } }])
  p.asOf = '0100-01-01'
  expect(calculateStatistics(p).values.find(s => s.id === 'coffee.total')?.value).toBe(1)
})
