import { describe, expect, it } from 'vitest'
import { quickAnswersToProfile, type QuickAnswers } from '../core/quick'
import { LifeStatisticsSchema, ProfileInputSchema, type ProfileInput, type Statistic } from '../core/schema'
import { SLICE_DERIVED_STATISTIC_IDS, SLICE_STATISTIC_IDS } from '../core/statistic-ids'
import { REFERENCES, calculateStatistics, compareStatistic, compatibleReferences, futureScenario, typicalWeek } from './index'

const asOf = '2026-12-03'
const run = (answers: QuickAnswers) => calculateStatistics(quickAnswersToProfile(answers, asOf))
const get = (answers: QuickAnswers, id: string) => run(answers).values.find(v => v.id === id)
const inputValue = (s: Statistic | undefined, key: string) => s?.inputs.find(i => i.key === key)?.value

describe('§9 przykład kawy', () => {
  it('2 kawy dziennie od 18 r.ż., wiek 25 → 5113,5 (estimate) z metodą i wejściami', () => {
    const s = get({ coffee: { value: 2, fromAge: 18 }, age: 25 }, 'coffee.total')
    expect(s).toMatchObject({ value: 5113.5, unit: 'count', kind: 'estimate', method: 'stat.method.habit-total', source: 'declared.coffee' })
    expect(s?.inputs).toEqual(expect.arrayContaining([
      { key: 'rate', value: 2, unit: 'count' }, { key: 'start.age', value: 18, unit: 'year' },
      { key: 'age', value: 25, unit: 'year' }, { key: 'active.years', value: 7, unit: 'year' },
      { key: 'days-per-year', value: 365.25, unit: 'day' },
    ]))
    expect(get({ coffee: { value: 2, fromAge: 18 }, age: 25 }, 'coffee.rate')).toMatchObject({ value: 2, kind: 'fact', method: 'stat.method.rate-declared' })
    expect(get({ coffee: { value: 2, fromAge: 18 }, age: 25 }, 'coffee.year-total')).toBeUndefined()
    expect(get({ age: 25 }, 'life.days')).toMatchObject({ value: 9131.25, unit: 'day', kind: 'estimate' })
  })
})

describe('E2-11 pizza i km', () => {
  it('pizza jak kawa: suma od fromAge, rate, brak year-total przy znanym początku', () => {
    const s = get({ pizza: { value: 1, fromAge: 18 }, age: 25 }, 'pizza.total')
    expect(s).toMatchObject({ value: 7 * 365.25, unit: 'count', kind: 'estimate', method: 'stat.method.habit-total', source: 'declared.pizza' })
    expect(get({ pizza: { value: 1, fromAge: 18 }, age: 25 }, 'pizza.rate')).toMatchObject({ value: 1, unit: 'count', kind: 'fact' })
    expect(get({ pizza: { value: 1, fromAge: 18 }, age: 25 }, 'pizza.year-total')).toBeUndefined()
    expect(get({ pizza: { value: 1 } }, 'pizza.year-total')).toMatchObject({ value: 365.25, unit: 'count' })
  })
  it('km/dzień: suma w km, scaleCandidates → geometria kilometre, porównanie wymiarowe', () => {
    const total = get({ km: { value: 10, fromAge: 20 }, age: 30 }, 'km.total')
    expect(total).toMatchObject({ value: 10 * 10 * 365.25, unit: 'km', kind: 'estimate', method: 'stat.method.habit-total', source: 'declared.km' })
    expect(get({ km: { value: 10, fromAge: 20 }, age: 30 }, 'km.rate')).toMatchObject({ value: 10, unit: 'km', kind: 'fact' })
    expect(compareStatistic(total!)).toMatchObject({ unit: 'count', source: expect.stringMatching(/^ref\./) })
  })
})

describe('wiek', () => {
  it('przedział → środek przedziału jako ujawnione założenie (estimate)', () => {
    const answers: QuickAnswers = { age: { min: 25, max: 34 }, coffee: { value: 2, fromAge: 18 } }
    const days = get(answers, 'life.days')
    expect(days).toMatchObject({ value: 29.5 * 365.25, kind: 'estimate' })
    expect(inputValue(days, 'age.assumed')).toBe(29.5)
    expect(inputValue(days, 'age.min')).toBe(25)
    expect(inputValue(days, 'age.max')).toBe(34)
    expect(get(answers, 'coffee.total')?.value).toBe(2 * 11.5 * 365.25)
  })
  it('pasmo otwarte → dolna granica; rok urodzenia → środek dwóch możliwych wieków', () => {
    expect(inputValue(get({ age: { min: 65 } }, 'life.days'), 'age.assumed')).toBe(65)
    const born = get({ age: { birthYear: 2000 } }, 'life.days')
    expect(born?.value).toBe(25.5 * 365.25)
    expect(inputValue(born, 'birth-year')).toBe(2000)
  })
  it('brak wieku → brak sum zależnych od wieku, zostają stawki i .year-total', () => {
    const r = run({ coffee: { value: 2, fromAge: 18 }, sleep: { value: 7.5 } })
    const ids = r.values.map(v => v.id)
    expect(ids).not.toContain('life.days')
    expect(ids).not.toContain('coffee.total')
    expect(ids).not.toContain('sleep.hours')
    expect(r.values.find(v => v.id === 'coffee.year-total')).toMatchObject({ value: 730.5, kind: 'calculated', method: 'stat.method.year-total' })
    expect(r.values.find(v => v.id === 'sleep.year-hours')?.value).toBe(7.5 * 365.25)
  })
  it('nawyk bez wieku startu → tylko .rate i .year-total (D-018)', () => {
    const ids = run({ age: 30, tea: { value: 3 } }).values.map(v => v.id)
    expect(ids).toEqual(['life.days', 'tea.rate', 'tea.year-total'])
  })
})

describe('brak danych i zero', () => {
  it('zero zadeklarowane → statystyka 0', () => {
    expect(get({ age: 25, coffee: { value: 0, fromAge: 18 } }, 'coffee.total')?.value).toBe(0)
    expect(get({ age: 25, coffee: { value: 0, fromAge: 18 } }, 'coffee.rate')?.value).toBe(0)
    expect(get({ screen: { value: 0 } }, 'screen.year-hours')?.value).toBe(0)
  })
  it('pominięta aktywność → brak statystyki (nie zero)', () => {
    expect(run({}).values).toEqual([])
    expect(run({ age: 25 }).values.some(v => v.id.startsWith('tea.'))).toBe(false)
  })
})

describe('normalizacja częstości', () => {
  it('deklaracja tygodniowa → stawka dzienna, bez sumy za życie', () => {
    const r = run({ age: 25, movement: { value: 3 } })
    expect(r.values.find(v => v.id === 'movement.rate')).toMatchObject({ value: 3 / 7, unit: 'hour', kind: 'calculated', method: 'stat.method.rate-per-week' })
    expect(r.values.find(v => v.id === 'movement.year-hours')?.value).toBe(3 / 7 * 365.25)
    expect(r.values.some(v => v.id === 'movement.hours')).toBe(false)
  })
  it('daysPerWeek → średnia kalendarzowa; bez daysPerWeek tylko godziny dnia roboczego', () => {
    const r = run({ 'work-study': { value: 8, daysPerWeek: 5 } })
    expect(r.values.find(v => v.id === 'work-study.rate')).toMatchObject({ value: 40 / 7, kind: 'calculated', method: 'stat.method.rate-days-per-week' })
    expect(r.values.find(v => v.id === 'work-study.workday-hours')).toMatchObject({ value: 8, kind: 'fact' })
    const ids = run({ 'work-study': { value: 8 } }).values.map(v => v.id)
    expect(ids).toEqual(['work-study.workday-hours'])
  })
  it('miesięcznie i rocznie, minuty → godziny', () => {
    const profile = ProfileInputSchema.parse({ schemaVersion: 1, asOf, activities: [
      { schemaVersion: 1, id: 'm', activity: 'music', axis: 'age', frequency: { value: 90, unit: 'minute', per: 'day' }, period: { breaks: [], intensity: [] } },
      { schemaVersion: 1, id: 'b', activity: 'books', axis: 'age', frequency: { value: 12, unit: 'count', per: 'year' }, period: { breaks: [], intensity: [] } },
      { schemaVersion: 1, id: 'c', activity: 'concerts', axis: 'age', frequency: { value: 2, unit: 'count', per: 'month' }, period: { breaks: [], intensity: [] } },
    ] })
    const v = calculateStatistics(profile).values
    expect(v.find(s => s.id === 'music.rate')).toMatchObject({ value: 1.5, unit: 'hour', kind: 'calculated' })
    expect(v.find(s => s.id === 'books.rate')?.value).toBe(12 / 365.25)
    expect(v.find(s => s.id === 'concerts.year-total')?.value).toBeCloseTo(24, 12)
  })
  it('sen → estimate od urodzenia z ujawnionym założeniem', () => {
    const s = get({ age: 25, sleep: { value: 7.5 } }, 'sleep.hours')
    expect(s).toMatchObject({ value: 7.5 * 25 * 365.25, unit: 'hour', kind: 'estimate', method: 'stat.method.sleep-from-birth' })
    expect(inputValue(s, 'start.age.assumed')).toBe(0)
  })
})

function profile(activity: object, extra: Partial<ProfileInput> = {}): ProfileInput {
  return ProfileInputSchema.parse({ schemaVersion: 1, asOf, activities: [{ schemaVersion: 1, ...activity }], ...extra })
}

describe('okresy, przerwy, intensywność, koniec', () => {
  it('oś dat: przerwa ma pierwszeństwo przed mnożnikiem', () => {
    // 30 dni [01-01, 01-31); przerwa 5 dni [11, 16); ×3 przez [14, 21) → poza przerwą 5 dni.
    const p = ProfileInputSchema.parse({ schemaVersion: 1, asOf: '2020-01-31', activities: [{
      schemaVersion: 1, id: 'read', activity: 'reading-pages', axis: 'date',
      frequency: { value: 10, unit: 'page', per: 'day' },
      period: { start: '2020-01-01', breaks: [{ start: '2020-01-11', end: '2020-01-16' }],
        intensity: [{ start: '2020-01-14', end: '2020-01-21', multiplier: 3 }] },
    }] })
    const s = calculateStatistics(p).values.find(v => v.id === 'reading-pages.total')
    expect(s).toMatchObject({ value: 10 * (30 - 5 + 2 * 5), kind: 'calculated', method: 'stat.method.habit-total-dates' })
    expect(inputValue(s, 'breaks.days')).toBe(5)
    expect(inputValue(s, 'active.days')).toBe(35)
  })
  it('oś wieku: przerwa i mnożnik', () => {
    const p = profile({ id: 'coffee', activity: 'coffee', axis: 'age', frequency: { value: 2, unit: 'count', per: 'day' },
      period: { start: 18, breaks: [{ start: 23, end: 24 }], intensity: [{ start: 20, end: 22, multiplier: 0.5 }] } }, { age: 25 })
    expect(calculateStatistics(p).values.find(v => v.id === 'coffee.total')?.value).toBe(2 * 5 * 365.25)
  })
  it('koniec aktywności: suma do końca, bieżąca stawka 0', () => {
    const p = profile({ id: 'coffee', activity: 'coffee', axis: 'age', frequency: { value: 2, unit: 'count', per: 'day' },
      period: { start: 18, end: 22, breaks: [], intensity: [] } }, { age: 25 })
    const v = calculateStatistics(p).values
    expect(v.find(s => s.id === 'coffee.total')?.value).toBe(2 * 4 * 365.25)
    const rate = v.find(s => s.id === 'coffee.rate')
    expect(rate).toMatchObject({ value: 0, kind: 'calculated' })
    expect(inputValue(rate, 'current-multiplier')).toBe(0)
  })
  it('kilka okresów tej samej aktywności sumuje się', () => {
    const p = ProfileInputSchema.parse({ schemaVersion: 1, asOf: '2020-01-31', activities: [
      { schemaVersion: 1, id: 'a', activity: 'coffee', axis: 'date', frequency: { value: 1, unit: 'count', per: 'day' }, period: { start: '2020-01-01', end: '2020-01-11', breaks: [], intensity: [] } },
      { schemaVersion: 1, id: 'b', activity: 'coffee', axis: 'date', frequency: { value: 3, unit: 'count', per: 'day' }, period: { start: '2020-01-11', breaks: [], intensity: [] } },
    ] })
    const v = calculateStatistics(p).values
    expect(v.find(s => s.id === 'coffee.total')).toMatchObject({ value: 10 + 60, method: 'stat.method.sum-records', source: 'declared.coffee' })
    expect(v.find(s => s.id === 'coffee.rate')?.value).toBe(3)
  })
})

describe('nakładanie i tydzień 168 h', () => {
  const heavy: QuickAnswers = { 'work-study': { value: 14, daysPerWeek: 7 }, screen: { value: 16, duringWorkStudy: false } }
  it('bez nakładania suma > 168 jest wykryta i raportowana', () => {
    const p = quickAnswersToProfile(heavy, asOf)
    const w = typicalWeek(p, calculateStatistics(p))
    expect(w.declaredSum).toBe(98 + 112)
    expect(w).toMatchObject({ exceedsWeek: true, additive: true, unallocatedHours: 168 - 210, overlaps: { screenDuringWorkStudy: false } })
  })
  it('zadeklarowane lub nieznane nakładanie → brak bilansu, przekroczenie nadal widoczne', () => {
    for (const duringWorkStudy of [true, undefined]) {
      const p = quickAnswersToProfile({ ...heavy, screen: { value: 16, ...(duringWorkStudy !== undefined && { duringWorkStudy }) } }, asOf)
      const w = typicalWeek(p, calculateStatistics(p))
      expect(w.additive).toBe(false)
      expect(w.unallocatedHours).toBeUndefined()
      expect(w.exceedsWeek).toBe(true)
      expect(w.relations).toEqual([{ activities: ['screen', 'work-study'], flag: 'screenDuringWorkStudy', status: duringWorkStudy ? 'declared' : 'unknown' }])
    }
  })
  it('muzyka w tle i praca bez liczby dni', () => {
    const p = quickAnswersToProfile({ music: { value: 2, inBackground: true }, 'work-study': { value: 8 }, movement: { value: 3 } }, asOf)
    const w = typicalWeek(p, calculateStatistics(p))
    expect(w.omitted).toEqual(['work-study'])
    expect(w.overlaps).toEqual({ musicInBackground: true })
    expect(w.relations.map(r => r.status)).toEqual(['declared', 'declared'])
    expect(w.additive).toBe(false)
  })
})

describe('kontrakt', () => {
  const full: QuickAnswers = {
    age: { min: 25, max: 34 }, sleep: { value: 7.5 }, 'work-study': { value: 8, daysPerWeek: 5 },
    screen: { value: 4.5, duringWorkStudy: true }, coffee: { value: 2, fromAge: 18 }, tea: { value: 1, fromAge: 12 },
    water: { value: 6, fromAge: 0 }, 'reading-pages': { value: 15, fromAge: 12 }, steps: { value: 7500 },
    music: { value: 1.5, inBackground: false }, movement: { value: 3 },
  }
  it('wynik przechodzi LifeStatisticsSchema i używa identyfikatorów D-017/D-018', () => {
    const r = run(full)
    expect(LifeStatisticsSchema.parse(r)).toEqual(r)
    const known = new Set<string>([...SLICE_STATISTIC_IDS, ...SLICE_DERIVED_STATISTIC_IDS])
    expect(r.values.filter(v => !known.has(v.id))).toEqual([])
    for (const id of ['coffee.total', 'steps.year-total', 'sleep.hours', 'screen.year-hours', 'work-study.rate', 'life.days']) {
      expect(r.values.map(v => v.id)).toContain(id)
    }
    expect(r.values.some(v => v.id === 'screen.hours')).toBe(false)
  })
  it('determinizm: ten sam input (także w innej kolejności) → identyczny JSON', () => {
    const p = quickAnswersToProfile(full, asOf)
    const a = JSON.stringify(calculateStatistics(p))
    expect(JSON.stringify(calculateStatistics(JSON.parse(JSON.stringify(p))))).toBe(a)
    expect(JSON.stringify(calculateStatistics({ ...p, activities: [...p.activities].reverse() }))).toBe(a)
  })
})

describe('porównania i scenariusze', () => {
  it('każda referencja ma źródło i datę weryfikacji', () => {
    expect(REFERENCES.length).toBeGreaterThanOrEqual(5)
    for (const r of REFERENCES) {
      expect(r.value).toBeGreaterThan(0)
      expect(r.source.url).not.toBe('')
      expect(r.source.verified).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })
  it('tylko zgodne jednostki', () => {
    const r = run({ age: 25, coffee: { value: 2, fromAge: 18 }, sleep: { value: 7.5 } })
    const coffee = r.values.find(v => v.id === 'coffee.total')
    expect(coffee && compareStatistic(coffee)).toBeUndefined()
    expect(compatibleReferences('step')).toEqual([])
    const days = r.values.find(v => v.id === 'life.days')
    const vsYear = days && compareStatistic(days)
    expect(vsYear).toMatchObject({ id: 'life.days.vs.year', value: 25, source: 'ref.year', kind: 'estimate' })
    const sleep = r.values.find(v => v.id === 'sleep.hours')
    expect(sleep && compareStatistic(sleep)?.source).toBe('ref.year-hours')
    const km: Statistic = { schemaVersion: 1, id: 'walk.km', value: 50_000, unit: 'km', kind: 'calculated', method: 'm', source: 's', inputs: [] }
    expect(compareStatistic(km)).toMatchObject({ source: 'ref.earth-equator', unit: 'count' })
    expect(compareStatistic({ ...km, value: 10 })?.source).toBe('ref.football-pitch-min')
    expect(compareStatistic(km, 'day')).toBeUndefined()
  })
  it('scenariusz przyszłości: §27 10 stron dziennie przez 10 lat, zawsze estimate', () => {
    const r = run({ 'reading-pages': { value: 10 } })
    expect(futureScenario(r, 'reading-pages', 10)).toMatchObject({ id: 'reading-pages.future-10y', value: 36525, unit: 'page', kind: 'estimate' })
    expect(futureScenario(r, 'reading-pages', 1, 20)?.value).toBe(7305)
    expect(futureScenario(r, 'tea', 10)).toBeUndefined()
  })
})
