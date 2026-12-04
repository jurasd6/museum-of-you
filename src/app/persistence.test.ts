// @vitest-environment node
import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSettingsStore } from './settingsStore'
import { setMuseumDbName, useAppStore } from './store'
import { buildSharePackage, encodeShareFragment, exportShareFile, shareChoices } from '../sharing'
import { exportMuseum, MuseumStore } from '../storage'

const TEST_DB = 'e2e-store-test-db'

beforeEach(() => {
  setMuseumDbName(TEST_DB)
  useAppStore.getState().resetOnboarding()
  useAppStore.getState().setLocale('en')
  useSettingsStore.getState().resetSettings()
})

afterEach(async () => {
  vi.restoreAllMocks()
  useAppStore.getState().resetOnboarding()
  await Dexie.delete(TEST_DB)
})

describe('app persistence, edit seed preservation, and share hash', () => {
  it('auto-saves on finalizeOnboarding, lists, reloads with regenerated layout, and preserves seed/name on edit', async () => {
    const store = useAppStore.getState()
    store.setMuseumName('Gallery of Dawn')
    store.patchAnswers({ age: 30, coffee: { value: 2, fromAge: 20 }, sleep: { value: 7.5 } })
    store.finalizeOnboarding('2026-12-03')

    const saveRes = await useAppStore.getState().persistActiveSnapshot(1000)
    expect(saveRes).toEqual({ ok: true })
    expect(useAppStore.getState().savedMuseums).toHaveLength(1)
    expect(useAppStore.getState().savedMuseums[0]?.name).toBe('Gallery of Dawn')

    const originalSeed = useAppStore.getState().activeSeed!
    const originalProfileId = useAppStore.getState().activeProfileId!

    // Edit answers -> seed, profileId, and museumName must stay identical
    useAppStore.getState().beginEditAnswers()
    useAppStore.getState().patchAnswers({ coffee: { value: 4, fromAge: 20 } })
    useAppStore.getState().finalizeOnboarding('2026-12-03')
    await useAppStore.getState().persistActiveSnapshot(2000)

    expect(useAppStore.getState().activeSeed).toBe(originalSeed)
    expect(useAppStore.getState().activeProfileId).toBe(originalProfileId)
    expect(useAppStore.getState().museumName).toBe('Gallery of Dawn')

    // Reset session in memory, then reopen from IndexedDB
    useAppStore.getState().resetOnboarding()
    await useAppStore.getState().refreshSavedMuseums()
    expect(useAppStore.getState().savedMuseums).toHaveLength(1)

    await useAppStore.getState().openSavedMuseum(originalProfileId, 'main')
    const reopened = useAppStore.getState()
    expect(reopened.view).toBe('museum')
    expect(reopened.activeSeed).toBe(originalSeed)
    expect(reopened.activeLayout?.rooms.length).toBe(6)
    expect(reopened.activeLayout?.rooms.map(r => r.kind).sort()).toEqual([
      'atrium',
      'digital',
      'future',
      'habits',
      'scale',
      'time',
    ])

    // Delete all local data clears IndexedDB
    await useAppStore.getState().deleteAllMuseums()
    expect(useAppStore.getState().savedMuseums).toEqual([])
    const db = new MuseumStore(TEST_DB)
    try {
      expect(await db.listMuseums()).toEqual([])
    } finally {
      db.close()
    }
  })

  it('retains in-memory session and sets saveWarningCode on quota error', async () => {
    const store = useAppStore.getState()
    store.setMuseumName('Unsaved Quota Museum')
    store.patchAnswers({ age: 25, coffee: { value: 2, fromAge: 18 } })
    store.finalizeOnboarding('2026-12-03')

    const originalPut = IDBObjectStore.prototype.put
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, ...args) {
      if (this.name === 'snapshots') {
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      }
      return Reflect.apply(originalPut, this, args)
    })

    const res = await useAppStore.getState().persistActiveSnapshot(3000)
    expect(res).toEqual({ ok: false, code: 'quota' })
    expect(useAppStore.getState().saveWarningCode).toBe('quota')
    expect(useAppStore.getState().activeSnapshot?.name).toBe('Unsaved Quota Museum')

    // Session remains exportable as private .museum
    const exported = exportMuseum(useAppStore.getState().activeSnapshot!)
    expect(exported).toContain('Unsaved Quota Museum')
  })

  it('opens valid #m= share fragment in guest mode without saving to IndexedDB and handles broken fragments', async () => {
    const store = useAppStore.getState()
    store.setMuseumName('Host Museum')
    store.patchAnswers({ age: 28, coffee: { value: 2, fromAge: 18 } })
    store.finalizeOnboarding('2026-12-03')
    const snapshot = useAppStore.getState().activeSnapshot!

    const choices = shareChoices(snapshot).filter(s => s.id === 'coffee.total')
    const pkg = buildSharePackage(snapshot, {
      rooms: ['atrium', 'habits'],
      publicSeed: snapshot.config.seed + 1,
      statistics: choices,
    })
    const fragment = await encodeShareFragment(pkg, 'https://museum.example/')

    // Clear IndexedDB + in-memory private session (F-11: guest without private session).
    await useAppStore.getState().deleteAllMuseums()
    useAppStore.getState().resetOnboarding()

    const ok = await useAppStore.getState().openShareHash(fragment, 'https://museum.example/')
    expect(ok).toBe(true)
    const guestState = useAppStore.getState()
    expect(guestState.view).toBe('museum')
    expect(guestState.mode).toBe('guest')
    expect(guestState.activeLayout?.rooms.map(r => r.kind).sort()).toEqual(['atrium', 'habits'])

    // Verify nothing was written to IndexedDB
    await useAppStore.getState().refreshSavedMuseums()
    expect(useAppStore.getState().savedMuseums).toEqual([])

    // Public file import also opens guest mode
    const publicJson = exportShareFile(pkg)
    const kind = await useAppStore.getState().openImportedFile(publicJson)
    expect(kind).toBe('public')
    expect(useAppStore.getState().mode).toBe('guest')

    // Broken share link -> sets hashErrorCode without crashing
    const badOk = await useAppStore.getState().openShareHash('#m=0.1.invalid!!!', 'https://museum.example/')
    expect(badOk).toBe(false)
    expect(useAppStore.getState().view).toBe('landing')
    expect(useAppStore.getState().hashErrorCode).toBe('invalid-fragment')
  })
})
