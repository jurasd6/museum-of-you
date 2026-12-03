import { z } from 'zod'
import { MuseumSnapshotSchema, readUserProfile } from '../core/schema'
import { key } from '../core/schema/common'
import { GENERATOR_VERSION } from '../museum/generator/random'

export type DataCode = 'unavailable' | 'quota' | 'storage' | 'invalid-schema' | 'unsupported-version' |
  'too-large' | 'invalid-json' | 'invalid-fragment' | 'url-too-long' | 'invalid-selection'
export class MuseumDataError extends Error {
  constructor(readonly code: DataCode) { super(code) }
}
export function fail(code: DataCode): never { throw new MuseumDataError(code) }
export function checked<S extends z.ZodType>(schema: S, raw: unknown): z.output<S> {
  const parsed = schema.safeParse(raw)
  return parsed.success ? parsed.data : fail('invalid-schema')
}
export const SettingsSchema = z.strictObject({
  language: z.enum(['pl', 'en']).optional(), quality: z.enum(['low', 'medium', 'high', 'auto']).optional(),
  reducedMotion: z.boolean().optional(),
})
export type MuseumSettings = z.infer<typeof SettingsSchema>
export const localKey = (id: string) => checked(key, id)
export function version(raw: unknown, field: string, supported: readonly number[]) {
  if (!raw || typeof raw !== 'object' || !(field in raw)) fail('invalid-schema')
  const n = (raw as Record<string, unknown>)[field]
  if (typeof n !== 'number' || !Number.isInteger(n)) fail('invalid-schema')
  if (!supported.includes(n)) fail('unsupported-version')
}
export function migrateProfile(raw: unknown) {
  version(raw, 'schemaVersion', [0, 1])
  verifyChildren(raw)
  try { return readUserProfile(raw) } catch { return fail('invalid-schema') }
}
/** A newer nested entity is a version error, not a corrupt v1 record. Do not recurse into user text. */
function verifyChildren(raw: unknown) {
  const pending: unknown[] = [raw]
  const seen = new WeakSet<object>()
  while (pending.length) {
    const node = pending.pop()
    if (!node || typeof node !== 'object' || seen.has(node)) continue
    seen.add(node)
    for (const child of Object.values(node)) {
      if (child && typeof child === 'object') {
        if (Object.hasOwn(child, 'schemaVersion')) version(child, 'schemaVersion', [1])
        pending.push(child)
      }
    }
  }
}
export function migrateSnapshot(raw: unknown) {
  version(raw, 'schemaVersion', [1])
  const record = raw as Record<string, unknown>
  version(record.config, 'generatorVersion', [GENERATOR_VERSION])
  version(record.config, 'schemaVersion', [1])
  const profile = migrateProfile(record.profile)
  verifyChildren({ config: record.config })
  // A seed survives edits. It cannot certify that rooms, exhibits or collisions match the current config.
  const authoritative: Record<string, unknown> = { ...record, profile }
  delete authoritative.layout
  return checked(MuseumSnapshotSchema, authoritative)
}
