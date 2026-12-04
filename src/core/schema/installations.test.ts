import { expect, it } from 'vitest'
import { quickAnswersToProfile } from '../quick'
import { activityClocks, calculateStatistics, futureScenario, hourglass, lifeTimeline, scaleCandidates,
  scaleStory, typicalWeek, wallOfDays } from '../../statistics'
import { makeConfig, generateLayout } from '../../museum/generator'
import { ExhibitParamsSchema, ExhibitSchema, MuseumConfigSchema, MuseumLayoutSchema, MuseumSnapshotSchema,
  SharePackageSchema, type ExhibitParams } from './index'

const profile = quickAnswersToProfile({ age: 25, coffee: { value: 2, fromAge: 18 },
  sleep: { value: 8 }, screen: { value: 4, duringWorkStudy: true },
  'work-study': { value: 8, daysPerWeek: 5 } }, '2026-12-03')
const stats = calculateStatistics(profile)
const rate = stats.values.find(s => s.id === 'coffee.rate')!
const days = wallOfDays(profile, stats)!
const timeline = lifeTimeline(profile)!
const w = typicalWeek(profile, stats)
const week = { hoursInWeek: w.hoursInWeek, activities: w.activities, omitted: w.omitted, relations: w.relations,
  additive: w.additive, declaredSum: w.declaredSum, exceedsWeek: w.exceedsWeek }
const h = hourglass(profile, stats)
const glass = { activities: h.activities, omitted: h.omitted, relations: h.relations,
  hoursPerDay: h.hoursPerDay, exceedsDay: h.exceedsDay, balanced: h.balanced }
const sculpture = { height: 3.2, elements: 8, timeShares: { sleep: 1 / 3 }, accents: ['music'] as ['music'], twist: 1 }
const rect = { x: 1, z: 2, width: 3.6, depth: 3.6 }
const variants = [
  [{ type: 'object-wall', columns: 12 }, { columns: 257 }],
  [{ type: 'object-stack', arrangement: 'stack' }, { arrangement: 'scatter' }],
  [{ type: 'monumental-counter', comparisons: scaleStory(rate) }, { comparisons: Array(5).fill(rate) }],
  [{ type: 'atrium-sculpture', ...sculpture }, { elements: 0 }],
  [{ type: 'life-timeline', segments: timeline.segments, unknownStart: timeline.unknownStart }, { segments: Array(131).fill(timeline.segments[0]) }],
  [{ type: 'wall-of-days', rows: days.rows, partialDay: days.partialDay }, { rows: [{ ...days.rows[0], cells: 367 }] }],
  [{ type: 'week-168', ...week }, { additive: true }],
  [{ type: 'hourglass', ...glass }, { rest: { hoursPerDay: 4, share: 1 / 6 } }],
  [{ type: 'activity-clocks', clocks: activityClocks(stats) }, { clocks: [] }],
  [{ type: 'screen-wall', panels: 12 }, { panels: 129 }],
  [{ type: 'hours-corridor', sections: 4 }, { sections: -1 }],
  [{ type: 'cinema-screen', chapters: [rate] }, { chapters: [1] }],
  [{ type: 'spatial-chart', columns: [rate] }, { columns: Array(33).fill(rate) }],
  [{ type: 'future-scenario', activity: 'coffee', rate, years: 5, slider: { min: 0, max: 10, step: 0.5 } }, { years: 15 }],
  [{ type: 'scale-room', candidates: scaleCandidates(stats) }, { candidates: Array(33).fill(scaleCandidates(stats)[0]) }],
  [{ type: 'physical-comparison', scaleStory: scaleStory(rate, { width: .1, height: .1, depth: .1 }) }, { scaleStory: [] }],
  [{ type: 'method-kiosk', activity: 'coffee' }, { activity: 'not a key' }],
] as const

// Adding a branch requires both a positive fixture and a rejected mutation.
const coverage: Record<Exclude<ExhibitParams['type'], typeof variants[number][0]['type']>, never> = {}
it('W6: separate durations need no relation; a balance requires the right flag for every pair', () => {
  const activities = ['screen', 'movement']
  const weekly = { type: 'week-168', hoursInWeek: 168, activities: activities.map(activity => ({
    activity, hoursPerWeek: 7, kind: 'calculated' })), omitted: [], relations: [], declaredSum: 14, exceedsWeek: false, additive: false }
  const daily = { type: 'hourglass', activities: activities.map(activity => ({
    activity, hoursPerDay: 1, share: 1 / 24, kind: 'calculated' })), omitted: [], relations: [], hoursPerDay: 2, exceedsDay: false, balanced: false }
  for (const [raw, balance] of [[weekly, { additive: true, unallocatedHours: 154 }],
    [daily, { balanced: true, rest: { hoursPerDay: 22, share: 22 / 24 } }]] as const) {
    expect(ExhibitParamsSchema.safeParse(raw).success).toBe(true)
    expect(ExhibitParamsSchema.safeParse({ ...raw, ...balance }).success).toBe(false)
    const relation = { activities, flag: 'screenDuringWorkStudy', status: 'excluded' }
    expect(ExhibitParamsSchema.safeParse({ ...raw, ...balance, relations: [relation] }).success).toBe(false)
    const documented = ['screen', 'work-study']
    expect(ExhibitParamsSchema.safeParse({ ...raw, ...balance, activities: raw.activities.map((a, i) => ({
      ...a, activity: documented[i] })), relations: [{ ...relation, activities: documented }] }).success).toBe(true)
  }
})
it.each(variants.map(([good, bad]) => [good.type, good, bad] as const))('%s: JSON, strict, granice', (_type, good, bad) => {
  expect(coverage).toEqual({})
  expect(ExhibitParamsSchema.parse(JSON.parse(JSON.stringify(good)))).toEqual(good)
  expect(ExhibitParamsSchema.safeParse({ ...good, ...bad }).success).toBe(false)
  expect(ExhibitParamsSchema.safeParse({ ...good, unknown: 0 }).success).toBe(false)
})

it('zachowuje starą migawkę v1 i przenosi rozszerzony layout sześciu sal bez migracji', () => {
  const config = makeConfig(stats, 10, ['atrium', 'time', 'habits', 'digital', 'future', 'scale'])
  const layout = generateLayout(config)
  expect(layout.rooms.map(r => r.kind).sort()).toEqual([...config.rooms].sort())
  expect(config.rooms).toHaveLength(6)
  const snap = { schemaVersion: 1, name: 'Test', config, layout, profile: { schemaVersion: 1, id: 'test',
    answers: profile, periods: [], habits: [], memories: [], achievements: [] } }
  expect(MuseumSnapshotSchema.parse(JSON.parse(JSON.stringify(snap)))).toEqual(snap)
  const exhibit = { ...layout.exhibits[0]!, type: 'future-scenario', statistic: futureScenario(stats, 'coffee', 5)!,
    confidence: 'estimated', params: variants[13][0], space: { ...layout.exhibits[0]!.space, pedestalFootprint: rect } }
  const mvp = { timeline: variants[4][0], days: variants[5][0], week: variants[6][0], hourglass: variants[7][0], sculpture }
  const extended = { ...snap, config: { ...config, mvp }, layout: { ...layout, spawnYaw: Math.PI / 2,
    sculpture: { ...sculpture, position: [2.8, 0, 3.8], footprint: rect },
    rooms: layout.rooms.map(r => ({ ...r, titleKey: `room.${r.kind}.title`, notice: 'room.notice.empty' })),
    exhibits: [exhibit] } }
  expect(MuseumSnapshotSchema.parse(JSON.parse(JSON.stringify(extended)))).toEqual(extended)
  expect(SharePackageSchema.safeParse({ ...config, mvp, formatVersion: 0 }).success).toBe(false)
  expect(MuseumConfigSchema.safeParse({ ...config, mvp: { ...mvp, profile } }).success).toBe(false)
  expect(ExhibitSchema.safeParse({ ...exhibit, type: 'object-wall' }).success).toBe(false)
  expect(ExhibitSchema.safeParse({ ...exhibit, space: { ...exhibit.space, pedestalFootprint: { ...rect, width: 0 } } }).success).toBe(false)
  expect(MuseumLayoutSchema.safeParse({ ...layout, spawnYaw: Infinity }).success).toBe(false)
  expect(MuseumLayoutSchema.safeParse({ ...extended.layout, sculpture: { ...extended.layout.sculpture, height: 6 } }).success).toBe(false)
})
