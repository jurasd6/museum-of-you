import { describe, expect, it, vi } from 'vitest'
import { GENERATOR_VERSION } from '../museum/generator/random'
import { fixture } from '../profiles/fixtures.test-data'
import { exportMuseum } from '../storage/files'
import { buildSharePackage, collectLimited, decodeShareFragment, encodeShareFragment, exportShareFile, importMuseumFile,
  importShareFile, MAX_SHARE_BYTES, MAX_URL, previewShare, shareChoices } from './index'

const base = 'https://museum.example/app'
function demo() {
  const snap = fixture()
  const stats = shareChoices(snap).filter(s => s.id === 'coffee.total')
  const pkg = buildSharePackage(snap, { rooms: ['atrium', 'habits'], statistics: stats, publicSeed: 18 })
  return { snap, pkg }
}
describe('public projection and approval', () => {
  it('only offers and imports catalog-compatible id/unit pairs; litres never become glasses', async () => {
    const { snap, pkg } = demo()
    const water = { ...pkg.statistics.values[0]!, id: 'water.total', source: 'declared.water', unit: 'litre' as const }
    snap.config.statistics.values = [water]
    expect(shareChoices(snap)).toEqual([])
    pkg.statistics.values = [water]
    await expect(importShareFile(JSON.stringify(pkg))).rejects.toMatchObject({ code: 'invalid-schema' })
    snap.config.statistics.values = [{ ...water, unit: 'count' }]
    expect(shareChoices(snap)).toHaveLength(1)
  })
  it('only exports exact approved data, including all formula inputs and public metadata', () => {
    const { pkg, snap } = demo()
    expect(pkg.statistics.values).toHaveLength(1)
    expect(pkg.statistics.values[0]?.source).toBe('declared.coffee')
    expect(pkg.rooms).toEqual(['atrium', 'habits'])
    expect(pkg.seed).not.toBe(snap.config.seed)
    expect(JSON.stringify(pkg)).not.toMatch(/local-person|private-|Example|tea\.|life\.days|localPhotoId/)
    const preview = previewShare(pkg)
    expect(preview).toEqual(pkg)
    preview.statistics.values.pop()
    expect(pkg.statistics.values).toHaveLength(1)
    const stat = pkg.statistics.values[0]!
    const selection = { rooms: pkg.rooms, publicSeed: 18, statistics: [{ ...stat, inputs: stat.inputs.filter(i => i.key !== 'age') }] }
    expect(buildSharePackage(snap, selection).statistics.values).toEqual([])
    expect(() => buildSharePackage(snap, { ...selection, publicSeed: snap.config.seed })).toThrow('invalid-selection')
  })
  it('rejects unknown fields/catalog keys and drops unrecognized input dependencies', async () => {
    const { snap, pkg } = demo()
    snap.config.statistics.values.find(s => s.id === 'coffee.total')!.inputs.push({ key: 'secret-field', value: 10 })
    expect(shareChoices(snap).some(s => s.id === 'coffee.total')).toBe(false)
    await expect(importShareFile(JSON.stringify({ ...pkg, alias: 'unselected' }))).rejects.toMatchObject({ code: 'invalid-schema' })
    pkg.statistics.values[0]!.id = 'unsupported.id'
    await expect(importShareFile(JSON.stringify(pkg))).rejects.toMatchObject({ code: 'invalid-schema' })
  })
  it('keeps a large valid projection available as a public file and distinguishes it from private import', async () => {
    const { snap, pkg } = demo()
    pkg.statistics.values = shareChoices(snap).map(s => ({ ...s, inputs: Array.from({ length: 64 }, () => ({
      key: 'record.123.days-per-year', value: 365.25, unit: 'day' as const })) }))
    const file = exportShareFile(pkg)
    expect(await importMuseumFile(file)).toEqual({ kind: 'public', pkg })
    expect(await importMuseumFile(exportMuseum(snap))).toMatchObject({ kind: 'private', snapshot: snap })
  })
})
describe('share fragment', () => {
  it('round-trips the exact preview and counts the complete URL (including its path)', async () => {
    const { pkg } = demo()
    const hash = await encodeShareFragment(pkg, base)
    expect(hash).toMatch(new RegExp(`^#m=0\\.${GENERATOR_VERSION}\\.[A-Za-z0-9_-]+$`))
    expect(await decodeShareFragment(hash, base + '#old')).toEqual(previewShare(pkg))
    const exact = base.padEnd(MAX_URL - hash.length, 'a')
    expect(await encodeShareFragment(pkg, exact)).toBe(hash)
    await expect(encodeShareFragment(pkg, exact + 'a')).rejects.toMatchObject({ code: 'url-too-long' })
    await expect(decodeShareFragment(hash, exact + 'a')).rejects.toMatchObject({ code: 'url-too-long' })
    await expect(decodeShareFragment(hash.slice(0, -6), base)).rejects.toMatchObject({ code: 'invalid-fragment' })
  })
  it.each([['#m=1.1.ab', 'unsupported-version'], ['#m=0.1.ab', 'unsupported-version'],
    [`#m=0.${GENERATOR_VERSION}.ab`, 'invalid-fragment'], ['#m=0.1.a+', 'invalid-fragment'],
    [`#m=0.${GENERATOR_VERSION}.A`, 'invalid-fragment'], [`#m=0.${GENERATOR_VERSION}.AA\n`, 'invalid-fragment']])(
    'rejects malformed or unsupported header %s', async (hash, code) => {
      await expect(decodeShareFragment(hash!, base)).rejects.toMatchObject({ code })
    })
  it('stops collecting decompressed data on the first byte over 64 KiB and cancels the source', async () => {
    const cancel = vi.fn()
    let reads = 0
    const output = new ReadableStream<Uint8Array>({
      pull(c) { c.enqueue(new Uint8Array(++reads === 1 ? MAX_SHARE_BYTES : 1)) }, cancel,
    }, { highWaterMark: 0 })
    await expect(collectLimited(output, MAX_SHARE_BYTES)).rejects.toMatchObject({ code: 'too-large' })
    expect(reads).toBe(2)
    expect(cancel).toHaveBeenCalledOnce()
  })
  it('enforces the expanded-output budget on the decode path before JSON parsing', async () => {
    const hash = await encodeShareFragment(demo().pkg, base)
    class OversizeOutput extends TransformStream<Uint8Array, Uint8Array> {
      constructor() { super({ transform(_, c) { c.enqueue(new Uint8Array(MAX_SHARE_BYTES)); c.enqueue(Uint8Array.of(0)) } }) }
    }
    vi.stubGlobal('DecompressionStream', OversizeOutput)
    try { await expect(decodeShareFragment(hash, base)).rejects.toMatchObject({ code: 'too-large' }) }
    finally { vi.unstubAllGlobals() }
  })
})
