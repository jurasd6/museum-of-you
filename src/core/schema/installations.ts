import { z } from 'zod'
import { canBalance } from '../../statistics/disjoint'
import { age, amount, key } from './common'
import { InterestsSchema } from './profile'
import { StatisticSchema } from './statistics'

const fraction = z.number().min(0).max(1)
const count = (max: number) => z.int().min(1).max(max)
const kind = StatisticSchema.shape.kind
const story = z.array(StatisticSchema).min(1).max(4)
const arrangement = z.enum(['line', 'stack', 'volume'])
const dayRow = z.strictObject({
  startAge: age, endAge: age, firstCell: z.int().min(0).max(48000), cells: z.int().min(0).max(366),
}).refine(r => r.startAge < r.endAge && r.endAge <= r.startAge + 1)
const span = z.strictObject({ recordId: key, activity: key, startAge: age, endAge: age })
  .refine(s => s.startAge < s.endAge)
const segment = z.strictObject({ startAge: age, endAge: age, activities: z.array(span).max(64) })
  .refine(s => s.startAge < s.endAge && s.endAge <= s.startAge + 1 &&
    s.activities.every(a => s.startAge <= a.startAge && a.endAge <= s.endAge))
const timeContext = {
  relations: z.array(z.strictObject({ activities: z.tuple([key, key]),
    flag: z.enum(['screenDuringWorkStudy', 'musicInBackground']), status: z.enum(['declared', 'excluded', 'unknown']) })).max(4),
  omitted: z.array(key).max(256),
}
const candidate = z.strictObject({
  activity: key, period: z.enum(['activity-total', 'typical-year']),
  statistic: StatisticSchema, scaleStory: story, suggestedType: key,
})

export const SculptureParametersSchema = z.strictObject({
  height: z.number().min(2.2).max(4.8), elements: count(64),
  // Visual weights, not a balance of hours; omit categories with no data.
  timeShares: z.strictObject({ sleep: fraction.optional(), 'work-study': fraction.optional(),
    screen: fraction.optional(), movement: fraction.optional() }),
  accents: InterestsSchema, twist: z.number().min(-Math.PI * 2).max(Math.PI * 2),
})

const timeline = z.strictObject({ type: z.literal('life-timeline'), segments: z.array(segment).max(130),
  unknownStart: z.array(key).max(256) })
const days = z.strictObject({ type: z.literal('wall-of-days'), rows: z.array(dayRow).max(130),
  partialDay: z.number().min(0).lt(1) })
const week = z.strictObject({
  type: z.literal('week-168'), hoursInWeek: z.literal(168),
  activities: z.array(z.strictObject({ activity: key, hoursPerWeek: amount, kind })).max(256),
  ...timeContext, additive: z.boolean(), exceedsWeek: z.boolean(), declaredSum: amount,
  unallocatedHours: z.number().optional(),
}).refine(w => w.additive === canBalance(w.activities.map(a => ({ activity: a.activity, hours: a.hoursPerWeek })), w.omitted, w.relations) &&
  w.exceedsWeek === (w.declaredSum > 168) &&
  (w.additive ? w.unallocatedHours === 168 - w.declaredSum : w.unallocatedHours === undefined))
const glass = z.strictObject({
  type: z.literal('hourglass'), activities: z.array(z.strictObject({
    activity: key, kind, hoursPerDay: amount, share: amount,
  })).max(256), ...timeContext, balanced: z.boolean(), exceedsDay: z.boolean(), hoursPerDay: amount,
  rest: z.strictObject({ hoursPerDay: z.number().min(0).max(24), share: fraction }).optional(),
}).refine(h => h.balanced === (h.rest !== undefined) &&
  (!h.balanced || (!h.exceedsDay &&
    canBalance(h.activities.map(a => ({ activity: a.activity, hours: a.hoursPerDay })), h.omitted, h.relations))))
const future = z.strictObject({ type: z.literal('future-scenario'), activity: key, rate: StatisticSchema,
  years: z.literal([1, 5, 10, 20, 50]), slider: z.strictObject({ min: amount, max: amount, step: z.number().positive() })
    .refine(s => s.max > s.min && s.step <= s.max - s.min),
}).refine(p => p.rate.id === `${p.activity}.rate` && p.slider.min <= p.rate.value && p.rate.value <= p.slider.max)

/** JSON payloads for the renderer. The discriminant must also match Exhibit.type. */
export const ExhibitParamsSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('object-wall'), columns: count(256) }),
  z.strictObject({ type: z.literal('object-stack'), arrangement }),
  z.strictObject({ type: z.literal('monumental-counter'), comparisons: story.optional() }),
  SculptureParametersSchema.extend({ type: z.literal('atrium-sculpture') }),
  timeline, days, week, glass,
  z.strictObject({ type: z.literal('activity-clocks'), clocks: z.array(z.strictObject({
    activity: key, hoursPerDay: amount, statistic: StatisticSchema,
  })).min(1).max(256) }),
  z.strictObject({ type: z.literal('screen-wall'), panels: count(128) }),
  z.strictObject({ type: z.literal('hours-corridor'), sections: count(128) }),
  z.strictObject({ type: z.literal('cinema-screen'), chapters: z.array(StatisticSchema).min(1).max(16) }),
  z.strictObject({ type: z.literal('spatial-chart'), columns: z.array(StatisticSchema).min(1).max(32) }),
  future,
  z.strictObject({ type: z.literal('scale-room'), candidates: z.array(candidate).min(1).max(32) }),
  z.strictObject({ type: z.literal('physical-comparison'), scaleStory: story }),
  z.strictObject({ type: z.literal('method-kiosk'), activity: key }),
])
export type ExhibitParams = z.infer<typeof ExhibitParamsSchema>

/** Only profile-dependent projections. Statistics-only payloads can be built from config.statistics. */
export const MvpInputsSchema = z.strictObject({
  timeline: timeline.optional(), days: days.optional(), week: week.optional(), hourglass: glass.optional(),
  sculpture: SculptureParametersSchema.optional(),
})
