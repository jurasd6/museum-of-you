import { z } from 'zod'
import { label, version } from './common'
import { MuseumConfigSchema, MuseumLayoutSchema } from './museum'
import { UserProfileSchema } from './profile'

// Publiczny generator otrzymuje wyłącznie statystyki zatwierdzone w podglądzie.
export const SharePackageSchema = MuseumConfigSchema.pick({
  schemaVersion: true, generatorVersion: true, seed: true, style: true, rooms: true, statistics: true,
}).extend({ formatVersion: z.literal(0) })
export const MuseumSnapshotSchema = z.strictObject({
  schemaVersion: version, name: label, profile: UserProfileSchema,
  config: MuseumConfigSchema, layout: MuseumLayoutSchema.optional(),
}).refine(s => !s.layout || (s.config.seed === s.layout.seed && s.config.generatorVersion === s.layout.generatorVersion),
  'Niezgodna wersja lub seed układu')
export type SharePackage = z.infer<typeof SharePackageSchema>
export type MuseumSnapshot = z.infer<typeof MuseumSnapshotSchema>
