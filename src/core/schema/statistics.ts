import { z } from 'zod'
import { day, key, unit, version } from './common'

export const StatisticSchema = z.strictObject({
  schemaVersion: version, id: key, value: z.number(), unit,
  kind: z.enum(['fact', 'calculated', 'estimate']),
  method: key, source: key,
  inputs: z.array(z.strictObject({ key, value: z.union([z.number(), day]), unit: unit.optional() })).max(64),
})
export const LifeStatisticsSchema = z.strictObject({ schemaVersion: version, asOf: day, values: z.array(StatisticSchema).max(512) })
  .refine(s => new Set(s.values.map(v => v.id)).size === s.values.length, 'Powtórzona statystyka')
export type Statistic = z.infer<typeof StatisticSchema>
export type LifeStatistics = z.infer<typeof LifeStatisticsSchema>
