import { z } from 'zod'
import {
  AgeAnswerSchema, birthYearRange, DaysPerWeekSchema, InterestSchema, InterestsSchema, MAX_INTERESTS,
  ProfileInputSchema, QuickStyleSchema, TravelSchema, type ActivityRecord, type ProfileInput,
} from './schema/profile'

interface NumericField {
  min: number
  max: number
  step: number
  hint?: number
}

function field(min: number, max: number, step: number, hint?: number): NumericField {
  return hint === undefined ? { min, max, step } : { min, max, step, hint }
}

const workDays = field(1, 7, 1, 5)
const screenOverlap = { labelKey: 'quick.screen.overlap', hint: true } as const
const musicOverlap = { labelKey: 'quick.music.background', hint: true } as const

function activity<Id extends string>(id: Id, unit: ActivityRecord['frequency']['unit'], per: 'day' | 'week',
  value: NumericField, stepNumber: number) {
  return { id, unit, per, value, stepNumber, labelKey: `quick.${id}.label`, unitKey: `quick.${id}.unit` }
}

// Wszystkie hint są wyłącznie do prezentacji. Do konwersji trafia tylko potwierdzony QuickAnswers.
export const QUICK_ACTIVITIES = {
  sleep: activity('sleep', 'hour', 'day', field(3, 12, 0.5, 7.5), 3),
  'work-study': { ...activity('work-study', 'hour', 'day', field(0, 14, 0.5, 8), 4), daysPerWeek: workDays },
  screen: { ...activity('screen', 'hour', 'day', field(0, 16, 0.5, 4.5), 5), overlap: screenOverlap },
  coffee: { ...activity('coffee', 'count', 'day', field(0, 10, 1), 6), fromAge: field(10, 99, 1, 18) },
  tea: { ...activity('tea', 'count', 'day', field(0, 10, 1), 6), fromAge: field(4, 99, 1, 12) },
  water: { ...activity('water', 'count', 'day', field(0, 15, 1), 6), fromAge: field(0, 99, 1, 6) },
  pizza: { ...activity('pizza', 'count', 'day', field(0, 5, 0.5), 6), fromAge: field(10, 99, 1, 16) },
  'reading-pages': { ...activity('reading-pages', 'page', 'day', field(0, 200, 1), 6), fromAge: field(6, 99, 1, 12) },
  steps: { ...activity('steps', 'step', 'day', field(1000, 25000, 500), 6), fromAge: field(4, 99, 1, 10) },
  km: { ...activity('km', 'km', 'day', field(0, 100, 0.5), 6), fromAge: field(6, 99, 1, 12) },
  music: { ...activity('music', 'hour', 'day', field(0, 10, 0.5, 1.5), 7), overlap: musicOverlap },
  movement: activity('movement', 'hour', 'week', field(0, 14, 0.5, 3), 7),
} as const

export type QuickActivityId = keyof typeof QUICK_ACTIVITIES
// Pole sesji z kroku 1. Tytuł zapisywany jest w MuseumSnapshot.name.
export const QUICK_MUSEUM_NAME = { stepNumber: 1, labelKey: 'quick.name.label', placeholderKey: 'quick.name.placeholder', maxLength: 48 } as const
function options<T extends string>(keys: readonly T[], prefix: string) {
  return keys.map(value => ({ value, labelKey: `${prefix}.${value}` }))
}
export const QUICK_QUESTIONS = {
  ...QUICK_ACTIVITIES,
  age: { stepNumber: 2, labelKey: 'quick.age.label', birthYear: birthYearRange, bands: [
    { min: 0, max: 17, labelKey: 'quick.age.under18' }, { min: 18, max: 24, labelKey: 'quick.age.18to24' },
    { min: 25, max: 34, labelKey: 'quick.age.25to34' }, { min: 35, max: 44, labelKey: 'quick.age.35to44' },
    { min: 45, max: 54, labelKey: 'quick.age.45to54' }, { min: 55, max: 64, labelKey: 'quick.age.55to64' },
    { min: 65, labelKey: 'quick.age.65plus' },
  ] },
  interests: { stepNumber: 8, labelKey: 'quick.interests.label', max: MAX_INTERESTS, options: options(InterestSchema.options, 'quick.interests') },
  travel: { stepNumber: 8, labelKey: 'quick.travel.label', options: options(TravelSchema.options, 'quick.travel') },
  style: { stepNumber: 9, labelKey: 'quick.style.label', options: options(['modern-gallery'], 'quick.style'), hint: 'modern-gallery' },
} as const

function numeric({ min, max, step }: NumericField) {
  return z.number().min(min).max(max).multipleOf(step)
}
function rate(spec: { value: NumericField }) {
  return z.strictObject({ value: numeric(spec.value) })
}
function habit(spec: { value: NumericField; fromAge: NumericField }) {
  return rate(spec).extend({ fromAge: numeric(spec.fromAge).optional() })
}

export const QuickAnswersSchema = z.strictObject({
  age: AgeAnswerSchema,
  sleep: rate(QUICK_ACTIVITIES.sleep),
  'work-study': rate(QUICK_ACTIVITIES['work-study']).extend({ daysPerWeek: DaysPerWeekSchema.optional() }),
  screen: rate(QUICK_ACTIVITIES.screen).extend({ duringWorkStudy: z.boolean().optional() }),
  coffee: habit(QUICK_ACTIVITIES.coffee), tea: habit(QUICK_ACTIVITIES.tea), water: habit(QUICK_ACTIVITIES.water),
  pizza: habit(QUICK_ACTIVITIES.pizza),
  'reading-pages': habit(QUICK_ACTIVITIES['reading-pages']), steps: habit(QUICK_ACTIVITIES.steps),
  km: habit(QUICK_ACTIVITIES.km),
  music: rate(QUICK_ACTIVITIES.music).extend({ inBackground: z.boolean().optional() }),
  movement: rate(QUICK_ACTIVITIES.movement),
  interests: InterestsSchema, travel: TravelSchema, style: QuickStyleSchema,
}).partial()
export type QuickAnswers = z.infer<typeof QuickAnswersSchema>

const activityIds = Object.keys(QUICK_ACTIVITIES) as QuickActivityId[]

export function quickAnswersToProfile(answers: QuickAnswers, asOf: string): ProfileInput {
  const input = QuickAnswersSchema.parse(answers)
  const activities: ActivityRecord[] = []
  for (const id of activityIds) {
    const answer = input[id]
    if (answer === undefined) continue
    const { unit, per } = QUICK_ACTIVITIES[id]
    activities.push({
      schemaVersion: 1, id, activity: id, axis: 'age',
      frequency: { value: answer.value, unit, per, ...('daysPerWeek' in answer && { daysPerWeek: answer.daysPerWeek }) },
      period: { breaks: [], intensity: [], ...('fromAge' in answer && { start: answer.fromAge }) },
    })
  }
  const screen = input.screen?.duringWorkStudy
  const music = input.music?.inBackground
  return ProfileInputSchema.parse({
    schemaVersion: 1, asOf, activities,
    ...(input.age !== undefined && { age: input.age }),
    ...(input.interests !== undefined && { interests: input.interests }),
    ...(input.travel !== undefined && { travel: input.travel }),
    ...(input.style !== undefined && { style: input.style }),
    ...(screen !== undefined || music !== undefined ? { overlaps: {
      ...(screen !== undefined && { screenDuringWorkStudy: screen }),
      ...(music !== undefined && { musicInBackground: music }),
    } } : {}),
  })
}

export function profileToQuickAnswers(profile: ProfileInput): QuickAnswers {
  const { age, interests, travel, style, activities, overlaps } = ProfileInputSchema.parse(profile)
  const answers: Record<string, unknown> = {
    ...(age !== undefined && { age }), ...(interests !== undefined && { interests }),
    ...(travel !== undefined && { travel }), ...(style !== undefined && { style }),
  }
  for (const record of activities) {
    const id = record.activity
    if (!Object.hasOwn(QUICK_ACTIVITIES, id)) throw new RangeError('quick.edit.unsupportedActivity')
    const spec = QUICK_ACTIVITIES[id as QuickActivityId]
    const { period, frequency } = record
    if (record.id !== id || record.axis !== 'age' || period.end !== undefined || period.breaks.length ||
        period.intensity.length || frequency.unit !== spec.unit || frequency.per !== spec.per) {
      throw new RangeError('quick.edit.unsupportedRecord')
    }
    answers[id] = {
      value: frequency.value,
      ...(period.start !== undefined && { fromAge: period.start }),
      ...(frequency.daysPerWeek !== undefined && { daysPerWeek: frequency.daysPerWeek }),
      ...(id === 'screen' && overlaps?.screenDuringWorkStudy !== undefined && { duringWorkStudy: overlaps.screenDuringWorkStudy }),
      ...(id === 'music' && overlaps?.musicInBackground !== undefined && { inBackground: overlaps.musicInBackground }),
    }
  }
  return QuickAnswersSchema.parse(answers)
}
