import { expect, it } from 'vitest'
import type { ActivityRecord, ProfileInput } from '../core/schema'
import { calculateStatistics, hourglass, typicalWeek } from './index'
import { effectiveLength } from './activity'
import { dayNumber } from './units'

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

it('R-01: suma dwóch niezależnych deklaracji jest calculated', () => {
  const { values } = calculateStatistics(profile([coffee('morning', 1), coffee('evening', 2)]))
  expect(values.find(s => s.id === 'coffee.rate')).toMatchObject({ value: 3, kind: 'calculated' })
})

it('R-01: wybór bieżącej stawki na podstawie środka przedziału wymaga estimate', () => {
  const record = coffee('morning', 2)
  const p = profile([{ ...record, axis: 'age', period: { start: 25, breaks: [], intensity: [] } }])
  p.age = { min: 20, max: 30 }
  const rate = calculateStatistics(p).values.find(s => s.id === 'coffee.rate')
  expect(rate).toMatchObject({ value: 2, kind: 'estimate', inputs: expect.arrayContaining([expect.objectContaining({ key: 'age.assumed' })]) })
})

it('R-01: ekran i ruch bez deklaracji rozłączności nie dają bilansu 168 h', () => {
  const p = profile(['screen', 'movement'].map(id => ({
    ...coffee(id, 1), activity: id, frequency: { value: 1, per: 'day', unit: 'hour' },
  })))
  const stats = calculateStatistics(p)
  const w = typicalWeek(p, stats), h = hourglass(p, stats)
  expect(w).toMatchObject({ additive: false, declaredSum: 14 })
  expect(w.unallocatedHours).toBeUndefined()
  expect(h).toMatchObject({ balanced: false, hoursPerDay: 2 })
  expect(h.rest).toBeUndefined()
})

it('R-01: przejście roku ISO 0099 → 0100 trwa jeden dzień', () => {
  const p = profile([{ ...coffee('morning', 1), axis: 'date', period: { start: '0099-12-31', breaks: [], intensity: [] } }])
  p.asOf = '0100-01-01'
  expect(calculateStatistics(p).values.find(s => s.id === 'coffee.total')?.value).toBe(1)
})

it('W4/W5: interior break, end and intensity transitions propagate uncertainty to sums', () => {
  for (const change of [{ breaks: [{ start: 21, end: 22 }] }, { end: 30 },
    { intensity: [{ start: 22, end: 22.5, multiplier: 2 }] }]) {
    const r = coffee('dated', 2)
    const p = profile([{ ...r, axis: 'age', period: { breaks: [], intensity: [], ...change } }, coffee('other', 1)])
    p.age = { min: 20, max: 30 }
    const stats = calculateStatistics(p)
    expect(stats.values.find(s => s.id === 'coffee.rate')).toMatchObject({ kind: 'estimate', value: 3,
      inputs: expect.arrayContaining([expect.objectContaining({ key: 'dated.age.assumed', value: 25 })]) })
    expect(stats.values.find(s => s.id === 'coffee.year-total')?.kind).toBe('estimate')
  }
})

it('W4: an open age band can cross a future boundary; an invariant rate stays a declaration', () => {
  const rate = (start: number, value: number) => calculateStatistics({ ...profile([{ ...coffee('x', value), axis: 'age',
    period: { start, breaks: [], intensity: [] } }]), age: { min: 65 } }).values.find(s => s.id === 'coffee.rate')
  expect(rate(70, 2)).toMatchObject({ value: 0, kind: 'estimate' })
  expect(rate(60, 2)).toMatchObject({ value: 2, kind: 'fact' })
  expect(rate(70, 0)?.kind).toBe('fact')
})

it('D2: ISO year 0000 is leap; year 0100 is not', () => {
  expect(dayNumber('0000-03-01') - dayNumber('0000-02-28')).toBe(2)
  expect(dayNumber('0100-03-01') - dayNumber('0100-02-28')).toBe(1)
})
