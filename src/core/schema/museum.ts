import { z } from 'zod'
import { amount, key, point, position, privacy, rect, roomKind, seed, size, version } from './common'
import { LifeStatisticsSchema, StatisticSchema } from './statistics'
import { ExhibitParamsSchema, MvpInputsSchema, SculptureParametersSchema } from './installations'

const rooms = z.array(roomKind).min(1).max(6).refine(v => new Set(v).size === v.length && v.includes('atrium'))
export const MuseumConfigSchema = z.strictObject({
  schemaVersion: version, generatorVersion: z.int().positive(), seed, style: z.literal('modern-gallery'),
  rooms, statistics: LifeStatisticsSchema, mvp: MvpInputsSchema.optional(),
})
export const RoomSchema = z.strictObject({
  schemaVersion: version, id: key, kind: roomKind, bounds: rect, entrance: position, privacy,
  titleKey: key.optional(), notice: key.optional(),
})
const socket = z.strictObject({ id: key, at: point, facing: z.enum(['N', 'E', 'S', 'W']), width: z.int().positive() })
const moduleInstance = z.strictObject({
  id: key, roomId: key, template: key, bounds: rect, height: z.number().positive(),
  rotation: z.literal([0, 90, 180, 270]), sockets: z.array(socket),
})
const socketRef = z.strictObject({ moduleId: key, socketId: key })
const door = z.strictObject({ id: key, from: socketRef, to: socketRef, bounds: rect, height: z.number().positive() })
export const ExhibitSchema = z.strictObject({
  schemaVersion: version, id: key, type: key, roomId: key, title: key, description: key,
  statistic: StatisticSchema, confidence: z.enum(['declared', 'derived', 'estimated']),
  geometry: key, position, yaw: z.number(), size,
  space: z.strictObject({ footprint: rect, pedestalFootprint: rect.optional(), clearance: amount, mount: z.enum(['floor', 'wall']) }),
  params: ExhibitParamsSchema.optional(),
  interaction: z.enum(['inspect', 'activate']), animation: z.enum(['still', 'loop', 'on-activate']), privacy,
  scale: z.strictObject({ mode: z.enum(['single', 'instances', 'groups']), unitsPerModel: z.int().positive(),
    fullModels: z.int().nonnegative(), remainder: amount }).optional(),
}).superRefine((exhibit, ctx) => {
  if (exhibit.params && exhibit.params.type !== exhibit.type) {
    ctx.addIssue({ code: 'custom', path: ['params', 'type'], message: 'Parametry innego typu instalacji' })
  }
  const confidenceByKind = { fact: 'declared', calculated: 'derived', estimate: 'estimated' }
  if (exhibit.confidence !== confidenceByKind[exhibit.statistic.kind]) {
    ctx.addIssue({ code: 'custom', path: ['confidence'], message: 'Pewność musi odpowiadać rodzajowi statystyki' })
  }
  if (exhibit.scale && exhibit.scale.remainder >= exhibit.scale.unitsPerModel) {
    ctx.addIssue({ code: 'custom', path: ['scale', 'remainder'], message: 'Reszta musi być mniejsza niż grupa' })
  }
})

const grid = z.strictObject({
  origin: point, cellSize: z.number().positive(), width: z.int().positive().max(512),
  depth: z.int().positive().max(512), cells: z.array(z.literal([0, 1])).max(512 * 512),
  solids: z.array(rect),
}).refine(g => g.cells.length === g.width * g.depth, 'Niezgodne wymiary siatki')
export const MuseumLayoutSchema = z.strictObject({
  schemaVersion: version, generatorVersion: z.int().positive(), seed, style: z.literal('modern-gallery'),
  spawn: position, spawnYaw: z.number().optional(),
  sculpture: SculptureParametersSchema.extend({ position, footprint: rect }).optional(),
  rooms: z.array(RoomSchema).min(1), modules: z.array(moduleInstance).min(1),
  walls: z.array(z.strictObject({ id: key, bounds: rect, height: z.number().positive(), material: key })),
  doors: z.array(door), exhibits: z.array(ExhibitSchema),
  lights: z.array(z.strictObject({ roomId: key, type: z.enum(['ambient', 'point']), position, color: z.string().regex(/^#[0-9a-f]{6}$/i), intensity: amount })),
  map: z.strictObject({ rooms: z.array(z.strictObject({ roomId: key, bounds: rect })), passages: z.array(z.strictObject({ doorId: key, at: point })) }),
  collision: grid, fallback: z.boolean(),
})

export type MuseumConfig = z.infer<typeof MuseumConfigSchema>
export type MuseumLayout = z.infer<typeof MuseumLayoutSchema>
export type Room = z.infer<typeof RoomSchema>
export type Exhibit = z.infer<typeof ExhibitSchema>
