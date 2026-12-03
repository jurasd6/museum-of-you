import { z } from 'zod'
import { age, amount, day, key, label, unit, version } from './common'

export const DaysPerWeekSchema = z.int().min(1).max(7)
const frequency = z.strictObject({
  value: amount, unit, per: z.enum(['day', 'week', 'month', 'year']),
  daysPerWeek: DaysPerWeekSchema.optional(),
}).refine(f => f.daysPerWeek === undefined || f.per === 'day', 'profile.frequency.invalidDaysPerWeek')
const record = { schemaVersion: version, id: key, activity: key, frequency }

function timeline<T extends typeof day | typeof age>(at: T) {
  const endpoints = z.strictObject({ start: at, end: at })
  return z.strictObject({
    start: z.optional(at), end: z.optional(at),
    breaks: z.array(endpoints).max(256),
    intensity: z.array(endpoints.extend({ multiplier: amount })).max(256),
  })
}

type Boundary = number | string
interface Interval { start: Boundary; end: Boundary }
interface Period {
  start?: Boundary | undefined
  end?: Boundary | undefined
  breaks: Interval[]
  intensity: Interval[]
}

function validatePeriod(period: Period, ctx: z.RefinementCtx) {
  if (period.start !== undefined && period.end !== undefined && period.start > period.end) {
    ctx.addIssue({ code: 'custom', message: 'Odwrócone granice aktywności' })
  }
  for (const intervals of [period.breaks, period.intensity]) {
    const sorted = [...intervals].sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0)
    sorted.forEach(({ start, end }, i) => {
      const previous = sorted[i - 1]
      if (start >= end || (previous && previous.end > start) ||
          (period.start !== undefined && start < period.start) || (period.end !== undefined && end > period.end)) {
        ctx.addIssue({ code: 'custom', message: 'Nieprawidłowy lub nakładający się przedział' })
      }
    })
  }
}

export const ActivityRecordSchema = z.discriminatedUnion('axis', [
  z.strictObject({ ...record, axis: z.literal('date'), period: timeline(day).superRefine(validatePeriod) }),
  z.strictObject({ ...record, axis: z.literal('age'), period: timeline(age).superRefine(validatePeriod) }),
])
export const LifePeriodSchema = z.strictObject({ schemaVersion: version, id: key, title: label, start: day, end: day.optional() })
  .refine(p => !p.end || p.end >= p.start, 'Odwrócone granice okresu')
export const HabitSchema = z.strictObject({ schemaVersion: version, id: key, activityId: key })
export const MemorySchema = z.strictObject({ schemaVersion: version, id: key, title: label, date: day.optional(), localPhotoId: key.optional() })
export const AchievementSchema = z.strictObject({ schemaVersion: version, id: key, title: label, date: day.optional() })

export const InterestSchema = z.enum(['books', 'film', 'music', 'gaming', 'sport', 'science', 'design', 'travel', 'cooking', 'nature'])
export const MAX_INTERESTS = 5
export const InterestsSchema = z.array(InterestSchema).max(MAX_INTERESTS)
  .refine(items => new Set(items).size === items.length, 'quick.interests.duplicate')
export const TravelSchema = z.enum(['rarely', 'few-per-year', 'often', 'very-often'])
export const QuickStyleSchema = z.literal('modern-gallery')
export const birthYearRange = { min: 1920, max: 2020, step: 1 } as const
export const AgeAnswerSchema = z.union([
  age,
  z.strictObject({ min: age, max: age.optional() }).refine(r => r.max === undefined || r.min <= r.max),
  z.strictObject({ birthYear: z.int().min(birthYearRange.min).max(birthYearRange.max) }),
])
const overlaps = z.strictObject({ screenDuringWorkStudy: z.boolean().optional(), musicInBackground: z.boolean().optional() })
export const ProfileInputSchema = z.strictObject({
  schemaVersion: version, asOf: day, age: AgeAnswerSchema.optional(),
  interests: InterestsSchema.optional(), travel: TravelSchema.optional(), style: QuickStyleSchema.optional(),
  overlaps: overlaps.optional(),
  activities: z.array(ActivityRecordSchema).max(256),
}).refine(p => new Set(p.activities.map(a => a.id)).size === p.activities.length, 'Powtórzony identyfikator aktywności')
  .refine(p => typeof p.age !== 'object' || !('birthYear' in p.age) || p.age.birthYear <= Number(p.asOf.slice(0, 4)),
    'quick.age.futureBirthYear')
  .refine(p => p.overlaps?.screenDuringWorkStudy === undefined || p.activities.some(a => a.activity === 'screen'),
    'quick.screen.missingActivity')
  .refine(p => p.overlaps?.musicInBackground === undefined || p.activities.some(a => a.activity === 'music'),
    'quick.music.missingActivity')
export const UserProfileSchema = z.strictObject({
  schemaVersion: version, id: key, alias: label.optional(), answers: ProfileInputSchema,
  periods: z.array(LifePeriodSchema), habits: z.array(HabitSchema),
  memories: z.array(MemorySchema), achievements: z.array(AchievementSchema),
}).refine(p => p.habits.every(h => p.answers.activities.some(a => a.id === h.activityId)), 'Nieznana aktywność nawyku')

export type ActivityRecord = z.infer<typeof ActivityRecordSchema>
export type LifePeriod = z.infer<typeof LifePeriodSchema>
export type Habit = z.infer<typeof HabitSchema>
export type Memory = z.infer<typeof MemorySchema>
export type Achievement = z.infer<typeof AchievementSchema>
export type ProfileInput = z.infer<typeof ProfileInputSchema>
export type UserProfile = z.infer<typeof UserProfileSchema>
