import { z } from 'zod'
import { checked, fail, migrateSnapshot, SettingsSchema, version, type MuseumSettings } from '../profiles'

export const MAX_FILE_BYTES = 5 * 1024 * 1024
export type MuseumFile = string | Uint8Array | Blob

export function utf8(text: string) {
  if (typeof TextEncoder === 'undefined') fail('unavailable')
  return new TextEncoder().encode(text)
}
export function parseBytes(bytes: Uint8Array): unknown {
  if (typeof TextDecoder === 'undefined') fail('unavailable')
  try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) }
  catch { return fail('invalid-json') }
}
export async function readJson(file: MuseumFile): Promise<unknown> {
  if (typeof file === 'string') {
    if (file.length > MAX_FILE_BYTES || utf8(file).length > MAX_FILE_BYTES) fail('too-large')
    try { return JSON.parse(file) } catch { return fail('invalid-json') }
  }
  if (file instanceof Uint8Array) {
    if (file.byteLength > MAX_FILE_BYTES) fail('too-large')
    return parseBytes(file)
  }
  if (file.size > MAX_FILE_BYTES) fail('too-large')
  return parseBytes(new Uint8Array(await file.arrayBuffer()))
}
export function boundedJson(value: unknown): string {
  const json = JSON.stringify(value)
  if (json.length > MAX_FILE_BYTES || utf8(json).length > MAX_FILE_BYTES) fail('too-large')
  return json
}
const envelope = z.strictObject({ formatVersion: z.literal(1), snapshot: z.unknown(), settings: SettingsSchema.optional() })
export function exportMuseum(snapshot: unknown, settings: MuseumSettings = {}): string {
  return boundedJson({ formatVersion: 1, snapshot: migrateSnapshot(snapshot), settings: checked(SettingsSchema, settings) })
}
export async function importMuseum(file: MuseumFile) {
  return readPrivateFile(await readJson(file))
}
export function readPrivateFile(raw: unknown) {
  version(raw, 'formatVersion', [1])
  const data = checked(envelope, raw)
  return { snapshot: migrateSnapshot(data.snapshot), settings: data.settings ?? {} }
}
