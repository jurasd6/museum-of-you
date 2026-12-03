import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fixture } from '../profiles/fixtures.test-data'
import { exportMuseum, importMuseum, MAX_FILE_BYTES, MuseumStore } from './index'

describe('IndexedDB', () => {
  let store: MuseumStore
  const name = 'test-museum-db'
  beforeEach(() => { store = new MuseumStore(name) })
  afterEach(async () => { vi.restoreAllMocks(); store.close(); await Dexie.delete(name) })
  it('isolates profile-owned snapshots and resources and preserves settings on edit', async () => {
    const a = fixture('a'), b = fixture('b')
    for (const [index, snapshot] of [a, b].entries()) {
      expect(await store.save('one', snapshot, index, { language: 'pl' }, [{ id: 'image', bytes: Uint8Array.of(index) }])).toEqual({ ok: true })
    }
    await store.save('two', a, 5)
    a.name = 'Edited'
    await store.save('one', a, 10)
    expect(await store.load('a', 'one')).toMatchObject({ snapshot: a, settings: { language: 'pl' } })
    expect((await store.listMuseums()).map(x => x.updatedAt)).toEqual([10, 5, 1])
    await store.deleteProfile('a')
    await store.deleteProfile('a')
    expect(await store.loadProfile('a')).toBeUndefined()
    expect(await store.loadAsset('a', 'image')).toBeUndefined()
    expect(await store.listMuseums()).toHaveLength(1)
    expect(await store.loadAsset('b', 'image')).toEqual(Uint8Array.of(1))
    expect(await store.load('b', 'one')).toMatchObject({ snapshot: b })
  })
  it('migrates existing database rows on read without damaging the source', async () => {
    const snapshot = fixture()
    await store.save('one', snapshot, 4)
    const db = new Dexie(name)
    await db.open()
    const old = { schemaVersion: 0, id: snapshot.profile.id, nickname: 'legacy', age: 0, asOf: '2020-01-01' }
    try {
      await db.table('profiles').put(old)
      await db.table('snapshots').put({ id: 'one', profileId: old.id, updatedAt: 4, snapshot: { ...snapshot, profile: old } })
      expect(await store.loadProfile(old.id)).toMatchObject({ schemaVersion: 1, alias: 'legacy', answers: { age: 0 } })
      expect((await store.load(old.id, 'one'))?.snapshot.profile).toEqual(await store.loadProfile(old.id))
      expect(await db.table('profiles').get(old.id)).toEqual(old)
    } finally { db.close() }
  })
  it('rolls back earlier writes on quota and leaves the in-memory session exportable', async () => {
    const snapshot = fixture()
    await store.save('one', snapshot, 1)
    snapshot.name = 'New unsaved session'
    snapshot.profile.alias = 'New alias'
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, ...args) {
      if (this.name === 'assets') throw new DOMException('Test quota', 'QuotaExceededError')
      return Reflect.apply(original, this, args)
    })
    const result = await store.save('one', snapshot, 2, {}, [{ id: 'photo', bytes: Uint8Array.of(1) }])
    expect(result).toEqual({ ok: false, code: 'quota' })
    expect((await store.load('local-person', 'one'))?.updatedAt).toBe(1)
    expect((await store.loadProfile('local-person'))?.alias).toBe('private-alias')
    expect((await importMuseum(exportMuseum(snapshot))).snapshot.name).toBe('New unsaved session')
  })
})
const original = IDBObjectStore.prototype.put

describe('private file', () => {
  it('round-trips UTF-8 bytes and treats markup solely as its original text', async () => {
    const s = fixture()
    s.name = '<b>Łódź & muzeum</b>'
    const file = new Blob([exportMuseum(s, { reducedMotion: true })])
    expect(await importMuseum(file)).toEqual({ snapshot: s, settings: { reducedMotion: true } })
  })
  it('rejects size before parsing or reading the blob', async () => {
    const blob = new Blob([new Uint8Array(MAX_FILE_BYTES + 1)])
    const spy = vi.spyOn(blob, 'arrayBuffer')
    await expect(importMuseum(blob)).rejects.toMatchObject({ code: 'too-large' })
    expect(spy).not.toHaveBeenCalled()
    await expect(importMuseum('ą'.repeat(MAX_FILE_BYTES / 2 + 1))).rejects.toMatchObject({ code: 'too-large' })
  })
  it.each([['{', 'invalid-json'], ['{"formatVersion":42}', 'unsupported-version'],
    ['{"formatVersion":1,"snapshot":{}}', 'invalid-schema']])('rejects %s', async (file, code) => {
    await expect(importMuseum(file!)).rejects.toMatchObject({ code })
  })
  it('recognizes unknown nested versions', async () => {
    const s = fixture()
    await expect(importMuseum(JSON.stringify({ formatVersion: 1, snapshot: { ...s, profile: { ...s.profile,
      answers: { ...s.profile.answers, schemaVersion: 2 } } } }))).rejects.toMatchObject({ code: 'unsupported-version' })
  })
})
