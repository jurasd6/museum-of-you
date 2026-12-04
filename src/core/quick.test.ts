import { describe, expect, it } from 'vitest'
import { seedFromProfile } from '../museum/generator/random'
import { QUICK_ACTIVITIES, QUICK_QUESTIONS, QuickAnswersSchema, profileToQuickAnswers, quickAnswersToProfile, type QuickAnswers } from './quick'
import { ProfileInputSchema } from './schema/profile'
import { SLICE_STATISTIC_IDS } from './statistic-ids'

const asOf = '2026-12-03'
const full: QuickAnswers = {
  age: { min: 25, max: 34 }, sleep: { value: 7.5 }, 'work-study': { value: 8, daysPerWeek: 5 },
  screen: { value: 4.5, duringWorkStudy: true }, coffee: { value: 2, fromAge: 18 }, tea: { value: 1, fromAge: 12 },
  water: { value: 6, fromAge: 0 }, pizza: { value: 0.5, fromAge: 16 },
  'reading-pages': { value: 15, fromAge: 12 }, steps: { value: 7500, fromAge: 10 }, km: { value: 5, fromAge: 12 },
  music: { value: 1.5, inBackground: false }, movement: { value: 3 },
  interests: ['travel', 'books'], travel: 'few-per-year', style: 'modern-gallery',
}

describe('Quick → ProfileInput v1 → Quick', () => {
  it('zachowuje wszystkie potwierdzone odpowiedzi i jednostki po obiegu JSON', () => {
    const profile = quickAnswersToProfile(full, asOf)
    expect(profile.activities).toHaveLength(12)
    expect(profile).toMatchObject({
      age: { min: 25, max: 34 }, overlaps: { screenDuringWorkStudy: true, musicInBackground: false },
      interests: full.interests, travel: full.travel, style: full.style,
    })
    for (const [id, spec] of Object.entries(QUICK_ACTIVITIES)) {
      expect(profile.activities.find(a => a.id === id)).toMatchObject({
        activity: id, axis: 'age', frequency: { unit: spec.unit, per: spec.per },
      })
    }
    expect(profile.activities.find(a => a.id === 'work-study')?.frequency).toEqual({ value: 8, unit: 'hour', per: 'day', daysPerWeek: 5 })
    expect(profile.activities.find(a => a.id === 'movement')?.frequency).toEqual({ value: 3, unit: 'hour', per: 'week' })
    expect(profileToQuickAnswers(JSON.parse(JSON.stringify(profile)))).toEqual(full)
  })
  it('pominięte pola i widoczne podpowiedzi pozostają bez odpowiedzi', () => {
    expect(QUICK_QUESTIONS.sleep.value.hint).toBe(7.5)
    expect(QUICK_QUESTIONS.coffee.fromAge.hint).toBe(18)
    expect(QUICK_QUESTIONS.screen.overlap.hint).toBe(true)
    const empty = quickAnswersToProfile({}, asOf)
    expect(empty).toEqual({ schemaVersion: 1, asOf, activities: [] })
    expect(profileToQuickAnswers(empty)).toEqual({})
    const one = quickAnswersToProfile({ coffee: { value: 2 } }, asOf)
    expect(one.activities[0]?.period).not.toHaveProperty('start')
  })
  it('odróżnia zero, odpowiedź przeczącą i brak deklaracji nakładania', () => {
    const input = { screen: { value: 0, duringWorkStudy: false }, water: { value: 0, fromAge: 0 }, music: { value: 0 } }
    const profile = quickAnswersToProfile(input, asOf)
    expect(profile.activities).toHaveLength(3)
    expect(profile.overlaps).toEqual({ screenDuringWorkStudy: false })
    expect(profileToQuickAnswers(profile)).toEqual(input)
    expect(ProfileInputSchema.safeParse({ ...profile, activities: [] }).success).toBe(false)
  })
  it.each([{ min: 25, max: 34 }, { min: 65 }, { birthYear: 2001 }, 25])('zachowuje zadeklarowaną postać wieku %j', age => {
    const profile = quickAnswersToProfile({ age }, asOf)
    expect(profile.age).toEqual(age)
    expect(profileToQuickAnswers(profile)).toEqual({ age })
  })
  it('§9: rekord kawy wystarcza do wyliczenia ≈5114 od 18. do 25. roku życia', () => {
    const profile = quickAnswersToProfile({ age: 25, coffee: { value: 2, fromAge: 18 } }, asOf)
    const coffee = profile.activities[0]
    if (typeof profile.age !== 'number' || coffee?.axis !== 'age' || coffee.period.start === undefined) {
      throw new Error('test.coffee.missingInput')
    }
    expect(coffee).toMatchObject({ activity: 'coffee', frequency: { value: 2, unit: 'count', per: 'day' } })
    expect(Math.round((profile.age - coffee.period.start) * 365.25 * coffee.frequency.value)).toBe(5114)
  })
  it.each([['unknown'], ['books', 'film', 'music', 'gaming', 'sport', 'science'], ['books', 'books']])(
    'odrzuca niepoprawne zainteresowania %s', (...interests) => {
      expect(QuickAnswersSchema.safeParse({ interests }).success).toBe(false)
      expect(ProfileInputSchema.safeParse({ asOf, schemaVersion: 1, activities: [], interests }).success).toBe(false)
    },
  )
  it('waliduje granice i krok z katalogu, także dla opcjonalnych szczegółów', () => {
    for (const raw of [
      { steps: { value: 1250 } }, { screen: { value: 16.5 } }, { coffee: { value: 0.5 } },
      { tea: { value: 1, fromAge: 3 } }, { 'work-study': { value: 8, daysPerWeek: 8 } },
      { age: { min: 30, max: 20 } }, { age: { birthYear: 1919 } }, { travel: 'never' }, { style: 'other' },
    ]) expect(QuickAnswersSchema.safeParse(raw).success).toBe(false)
  })
  it('nazwa muzeum pozostaje w sesji, a kolejność zaznaczania tagów nie zmienia seeda', () => {
    const profile = quickAnswersToProfile(full, asOf)
    expect(ProfileInputSchema.safeParse({ ...profile, name: 'Moje muzeum' }).success).toBe(false)
    expect(seedFromProfile(profile)).toBe(seedFromProfile(quickAnswersToProfile({ ...full, interests: ['books', 'travel'] }, asOf)))
  })
  it('chroni dane Detailed przed stratną edycją przez Quick', () => {
    const profile = quickAnswersToProfile({ coffee: { value: 2, fromAge: 18 } }, asOf)
    const coffee = profile.activities[0]!
    if (coffee.axis === 'age') coffee.period.breaks.push({ start: 20, end: 21 })
    expect(() => profileToQuickAnswers(profile)).toThrow('quick.edit.unsupportedRecord')
  })
  it('D-017 zawiera unikatowe sumy i dzienną stawkę dla każdej aktywności Quick (w tym pizza i km)', () => {
    expect(SLICE_STATISTIC_IDS).toHaveLength(25)
    expect(new Set(SLICE_STATISTIC_IDS).size).toBe(25)
    for (const id of Object.keys(QUICK_ACTIVITIES)) expect(SLICE_STATISTIC_IDS).toContain(`${id}.rate`)
    expect(SLICE_STATISTIC_IDS).toContain('life.days')
    expect(SLICE_STATISTIC_IDS).toEqual(expect.arrayContaining(['pizza.total', 'pizza.rate', 'km.total', 'km.rate']))
  })
  it('pizza i km: count/dzień i km/dzień z fromAge jak inne nawyki', () => {
    const profile = quickAnswersToProfile({ age: 30, pizza: { value: 1, fromAge: 18 }, km: { value: 8, fromAge: 16 } }, asOf)
    expect(profile.activities.find(a => a.id === 'pizza')).toMatchObject({
      activity: 'pizza', frequency: { value: 1, unit: 'count', per: 'day' }, period: { start: 18 },
    })
    expect(profile.activities.find(a => a.id === 'km')).toMatchObject({
      activity: 'km', frequency: { value: 8, unit: 'km', per: 'day' }, period: { start: 16 },
    })
    expect(profileToQuickAnswers(profile)).toEqual({ age: 30, pizza: { value: 1, fromAge: 18 }, km: { value: 8, fromAge: 16 } })
  })
})
