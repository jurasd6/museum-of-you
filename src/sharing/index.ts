import type { SharePackage } from '../core/schema'
import { GENERATOR_VERSION } from '../museum/generator/random'
import { fail, MuseumDataError } from '../profiles'
import { boundedJson, parseBytes, readJson, readPrivateFile, utf8, type MuseumFile } from '../storage/files'
import { readShare } from './package'
export { buildSharePackage, previewShare, shareChoices, type ShareSelection } from './package'

export const MAX_URL = 8192
export const MAX_SHARE_BYTES = 64 * 1024
export const exportShareFile = (pkg: SharePackage) => boundedJson(readShare(pkg))
export const importShareFile = async (file: MuseumFile) => readShare(await readJson(file))
export async function importMuseumFile(file: MuseumFile) {
  const raw = await readJson(file)
  return raw && typeof raw === 'object' && 'formatVersion' in raw && raw.formatVersion === 0
    ? { kind: 'public' as const, pkg: readShare(raw) }
    : { kind: 'private' as const, ...readPrivateFile(raw) }
}

/** Counts output during reading, never buffers an unbounded body. */
export async function collectLimited(stream: ReadableStream<Uint8Array>, limit: number) {
  const reader = stream.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > limit) { await reader.cancel(); fail('too-large') }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  const out = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.length }
  return out
}
function baseLength(baseUrl?: string) {
  const base = baseUrl ?? globalThis.location?.href
  if (!base) fail('unavailable')
  let url: URL
  try { url = new URL(base) } catch { return fail('invalid-fragment') }
  url.hash = ''
  return url.href.length
}
function b64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}
export async function encodeShareFragment(pkg: SharePackage, baseUrl?: string): Promise<string> {
  const base = baseLength(baseUrl)
  const raw = utf8(JSON.stringify(readShare(pkg)))
  if (raw.length > MAX_SHARE_BYTES) fail('too-large')
  if (typeof CompressionStream === 'undefined' || typeof Blob === 'undefined' || typeof btoa === 'undefined') fail('unavailable')
  let bytes: Uint8Array
  try { bytes = await collectLimited(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip')), MAX_URL) }
  catch (e) { if (e instanceof MuseumDataError) fail('url-too-long'); throw e }
  const hash = `#m=0.${pkg.generatorVersion}.${b64(bytes)}`
  if (base + hash.length > MAX_URL) fail('url-too-long')
  return hash
}
export async function decodeShareFragment(hash: string, baseUrl?: string) {
  if (hash.length > MAX_URL || baseLength(baseUrl) + hash.length > MAX_URL) fail('url-too-long')
  const match = /^#m=(\d+)\.(\d+)\.([A-Za-z0-9_-]+)$/.exec(hash)
  if (!match || match[0] !== hash) fail('invalid-fragment')
  if (match[1] !== '0' || match[2] !== String(GENERATOR_VERSION)) fail('unsupported-version')
  if (typeof DecompressionStream === 'undefined' || typeof atob === 'undefined' || typeof btoa === 'undefined' ||
      typeof Blob === 'undefined') fail('unavailable')
  try {
    const data = match[3]!
    const bytes = Uint8Array.from(atob(data.replaceAll('-', '+').replaceAll('_', '/')), ch => ch.charCodeAt(0))
    if (b64(bytes) !== data) fail('invalid-fragment')
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    return readShare(parseBytes(await collectLimited(stream, MAX_SHARE_BYTES)))
  } catch (e) {
    if (e instanceof MuseumDataError) throw e
    return fail('invalid-fragment')
  }
}
