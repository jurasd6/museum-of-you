import { describe, expect, it } from 'vitest'
import { quickAnswersToProfile, type QuickAnswers } from '../core/quick'
import { StatisticSchema } from '../core/schema'
import { activityClocks, calculateStatistics, futureScenario, FUTURE_HORIZONS, hourglass, lifeTimeline,
  scaleCandidates, wallOfDays } from './index'

function data(answers: QuickAnswers) {
  const profile = quickAnswersToProfile(answers, '2026-12-03')
  return { profile, stats: calculateStatistics(profile) }
}

describe('days and lifetime', () => {
  it.each([[4, 4], [{ min: 18, max: 25 }, 21.5], [{ min: 65 }, 65], [0, 0]] as const)(
    'partitions every estimated day for age %j exactly once', (answer, age) => {
      const { profile, stats } = data({ age: answer })
      const wall = wallOfDays(profile, stats)!
      expect(wall.days).toMatchObject({ value: age * 365.25, kind: 'estimate' })
      expect(wall.rows).toHaveLength(Math.ceil(age))
      expect(wall.rows.reduce((s, row) => s + row.cells, wall.partialDay)).toBe(wall.days.value)
      if (age >= 4) expect(wall.rows.slice(0, 4).map(r => r.cells)).toEqual([365, 365, 365, 366])
      if (typeof answer === 'object') expect(wall.age.inputs).toContainEqual({ key: 'age.assumed', value: age, unit: 'year' })
    })
  it('omits age-dependent displays when age is unknown', () => {
    const { profile, stats } = data({ coffee: { value: 1 } })
    expect(wallOfDays(profile, stats)).toBeUndefined()
    expect(lifeTimeline(profile)).toBeUndefined()
  })
  it('clips a partial year, break, zero multiplier and end without inventing unknown starts', () => {
    const { profile } = data({ age: 20.25, coffee: { value: 2, fromAge: 18 }, tea: { value: 1 } })
    profile.activities[0]!.period = { start: 18.5, end: 20, breaks: [{ start: 19, end: 19.25 }],
      intensity: [{ start: 19.1, end: 19.5, multiplier: 0 }] }
    const t = lifeTimeline(profile)!
    expect(t.segments.flatMap(s => s.activities).map(a => [a.startAge, a.endAge])).toEqual([[18.5, 19], [19.5, 20]])
    expect(t.segments.at(-1)).toEqual({ startAge: 20, endAge: 20.25, activities: [] })
    expect(t.unknownStart).toEqual(['tea'])
  })
  it('projects dates to age from asOf; future-only intervals do not mark a row', () => {
    const { profile } = data({ age: 20.5, coffee: { value: 1 } })
    const coffee = profile.activities[0]!
    profile.activities = [{ ...coffee, axis: 'date', period: { start: '2026-12-02', breaks: [], intensity: [] } },
      { ...coffee, id: 'later', axis: 'age', period: { start: 20.8, breaks: [], intensity: [] } }]
    const marks = lifeTimeline(profile)!.segments.flatMap(s => s.activities)
    expect(marks).toHaveLength(1)
    expect(marks[0]).toMatchObject({ recordId: 'coffee', startAge: 20.5 - 1 / 365.25, endAge: 20.5 })
  })
})

describe('daily budget and clocks', () => {
  const answers: QuickAnswers = { sleep: { value: 8 }, 'work-study': { value: 7, daysPerWeek: 5 },
    screen: { value: 2, duringWorkStudy: false }, movement: { value: 7 } }
  it('returns calendar-day hours, original provenance and genuine unallocated time', () => {
    const { profile, stats } = data(answers)
    const h = hourglass(profile, stats)
    expect(h).toMatchObject({ balanced: false, exceedsDay: false, hoursPerDay: 16 })
    expect(h.rest).toBeUndefined()
    const pair = data({ 'work-study': answers['work-study'], screen: answers.screen })
    expect(hourglass(pair.profile, pair.stats)).toMatchObject({ balanced: true, rest: { hoursPerDay: 17 } })
    expect(h.activities.find(a => a.activity === 'movement')).toMatchObject({ hoursPerDay: 1, share: 1 / 24 })
    const clocks = activityClocks(stats)
    expect(clocks.map(c => [c.activity, c.hoursPerDay])).toEqual([['movement', 1], ['screen', 2], ['sleep', 8], ['work-study', 5]])
    expect(clocks[0]?.statistic.source).toBe('declared.movement')
  })
  it.each([true, undefined])('does not balance an overlapping or unknown pair (%s)', flag => {
    const { profile, stats } = data({ ...answers, screen: { value: 2, duringWorkStudy: flag } })
    const h = hourglass(profile, stats)
    expect(h.rest).toBeUndefined()
    expect(h.relations[0]?.status).toBe(flag ? 'declared' : 'unknown')
    expect(h.hoursPerDay).toBe(16)
  })
  it('never normalizes an excess to 100%; avoids all-rest for missing data', () => {
    const { profile, stats } = data({ ...answers, screen: { value: 16, duringWorkStudy: false } })
    const h = hourglass(profile, stats)
    expect(h).toMatchObject({ exceedsDay: true, balanced: false, hoursPerDay: 30 })
    expect(h.rest).toBeUndefined()
    expect(h.activities.reduce((s, a) => s + a.share, 0)).toBeCloseTo(1.25)
    for (const answers of [{}, { 'work-study': { value: 8 } }]) {
      const d = data(answers)
      expect(hourglass(d.profile, d.stats).rest).toBeUndefined()
      expect(activityClocks(d.stats)).toEqual([])
    }
    expect(activityClocks(data({ movement: { value: 0 } }).stats)[0]?.hoursPerDay).toBe(0)
  })
})

describe('future and scale rooms', () => {
  const answers: QuickAnswers = { age: 120, coffee: { value: 2, fromAge: 18 }, tea: { value: 0 }, water: { value: 3 },
    'reading-pages': { value: 10 }, steps: { value: 1000 }, sleep: { value: 8 }, 'work-study': { value: 7, daysPerWeek: 5 },
    screen: { value: 3 }, movement: { value: 7 }, music: { value: 2 } }
  it.each(FUTURE_HORIZONS)('covers all ten habits/times for %s years, with or without a slider', years => {
    const { stats } = data(answers)
    const rates = stats.values.filter(s => s.id.endsWith('.rate'))
    expect(rates).toHaveLength(10)
    for (const rate of rates) {
      const id = rate.id.slice(0, -5)
      for (const slider of [undefined, 0, rate.value * 2]) {
        const s = StatisticSchema.parse(futureScenario(stats, id, years, slider))
        expect(s).toMatchObject({ kind: 'estimate', value: (slider ?? rate.value) * years * 365.25, unit: rate.unit,
          method: slider === undefined ? 'stat.method.future-scenario' : 'stat.method.future-scenario-adjusted' })
        expect(s.inputs.some(i => i.key.includes('age'))).toBe(false)
      }
    }
  })
  it('selects one total per known activity, not missing rates or fake time geometry', () => {
    const { stats } = data(answers)
    const list = scaleCandidates(stats)
    expect(list).toHaveLength(10)
    expect(list.map(c => c.statistic.value)).toEqual(list.map(c => c.statistic.value).sort((a, b) => b - a))
    expect(list.find(c => c.activity === 'coffee')).toMatchObject({ period: 'activity-total', suggestedType: 'cup' })
    expect(list.find(c => c.activity === 'sleep')).toMatchObject({ statistic: { id: 'sleep.hours' }, suggestedType: 'monumental-counter' })
    expect(list.at(-1)).toMatchObject({ activity: 'tea', period: 'typical-year', statistic: { value: 0 } })
    expect(list.every(c => c.scaleStory.length > 0)).toBe(true)
    expect(scaleCandidates({ ...stats, values: [...stats.values].reverse() })).toEqual(list)
    expect(scaleCandidates(data({ age: 30, 'work-study': { value: 8 } }).stats)).toEqual([])
  })
  it('pizza i km trafiają na ścianę przedmiotów jak kawa', () => {
    const { stats } = data({ age: 30, pizza: { value: 1, fromAge: 18 }, km: { value: 5, fromAge: 16 }, coffee: { value: 2, fromAge: 18 } })
    const list = scaleCandidates(stats)
    expect(list.find(c => c.activity === 'pizza')).toMatchObject({
      period: 'activity-total', suggestedType: 'pizza', statistic: { id: 'pizza.total', unit: 'count' },
    })
    expect(list.find(c => c.activity === 'km')).toMatchObject({
      period: 'activity-total', suggestedType: 'kilometre', statistic: { id: 'km.total', unit: 'km' },
    })
    expect(list.find(c => c.activity === 'coffee')?.suggestedType).toBe('cup')
  })
})
