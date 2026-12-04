// @vitest-environment node
import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useMuseumStore } from './museumStore'
import { useSettingsStore } from './settingsStore'
import { setMuseumDbName, useAppStore } from './store'

const TEST_DB = 'e2-16-edit-session-db'

beforeEach(() => {
  setMuseumDbName(TEST_DB)
  useAppStore.getState().resetOnboarding()
  useAppStore.getState().setLocale('en')
  useSettingsStore.getState().resetSettings()
  useMuseumStore.getState().clearAll()
})

afterEach(async () => {
  useAppStore.getState().resetOnboarding()
  useMuseumStore.getState().clearAll()
  await Dexie.delete(TEST_DB)
})

describe('E2-16 edit museum: seed, name, settings vs Dexie snapshot', () => {
  it('keeps seed through openSavedMuseum → edit → museumStore.build (D-012)', async () => {
    const store = useAppStore.getState()
    store.setMuseumName('Seed Vault')
    store.patchAnswers({ age: 30, coffee: { value: 2, fromAge: 20 }, sleep: { value: 7 } })
    store.finalizeOnboarding('2026-12-03')
    await useAppStore.getState().persistActiveSnapshot(1000)

    const originalSeed = useAppStore.getState().activeSeed!
    const originalProfileId = useAppStore.getState().activeProfileId!
    expect(useMuseumStore.getState().seed).toBe(originalSeed)

    // Cold reopen: clear session seed as if a fresh page load before openSavedMuseum
    useMuseumStore.getState().clearAll()
    useAppStore.getState().resetOnboarding()
    await useAppStore.getState().openSavedMuseum(originalProfileId, 'main')

    expect(useAppStore.getState().activeSeed).toBe(originalSeed)
    expect(useMuseumStore.getState().seed).toBe(originalSeed)

    useMuseumStore.getState().clearSession()
    useAppStore.getState().beginEditAnswers()
    useAppStore.getState().patchAnswers({ coffee: { value: 5, fromAge: 20 } })
    useAppStore.getState().finalizeOnboarding('2026-12-03')

    expect(useAppStore.getState().activeSeed).toBe(originalSeed)
    expect(useMuseumStore.getState().seed).toBe(originalSeed)

    const profile = useAppStore.getState().profile!
    const built = useMuseumStore.getState().build(profile)
    expect(built?.seed).toBe(originalSeed)
    expect(useMuseumStore.getState().seed).toBe(originalSeed)
    expect(useAppStore.getState().activeProfileId).toBe(originalProfileId)
  })

  it('renames museum without losing profileId, seed, or Dexie row', async () => {
    const store = useAppStore.getState()
    store.setMuseumName('Original Hall')
    store.patchAnswers({ age: 28, coffee: { value: 1, fromAge: 18 } })
    store.finalizeOnboarding('2026-12-03')
    await useAppStore.getState().persistActiveSnapshot(2000)

    const seed = useAppStore.getState().activeSeed!
    const profileId = useAppStore.getState().activeProfileId!
    useAppStore.setState({ view: 'museum' })

    useAppStore.getState().setMuseumName('Renamed Hall')
    await useAppStore.getState().persistActiveSnapshot(3000)

    const state = useAppStore.getState()
    expect(state.museumName).toBe('Renamed Hall')
    expect(state.activeSnapshot?.name).toBe('Renamed Hall')
    expect(state.activeSeed).toBe(seed)
    expect(state.activeProfileId).toBe(profileId)
    expect(state.activeSnapshot?.profile.id).toBe(profileId)

    useAppStore.getState().resetOnboarding()
    await useAppStore.getState().openSavedMuseum(profileId, 'main')
    const reopened = useAppStore.getState()
    expect(reopened.museumName).toBe('Renamed Hall')
    expect(reopened.activeSeed).toBe(seed)
    expect(reopened.activeSnapshot?.profile.answers.age).toBe(28)
  })

  it('settings changes persist without wiping snapshot seed or answers', async () => {
    const store = useAppStore.getState()
    store.setMuseumName('Settings Keep')
    store.patchAnswers({ age: 40, coffee: { value: 3, fromAge: 22 } })
    store.finalizeOnboarding('2026-12-03')
    await useAppStore.getState().persistActiveSnapshot(4000)

    const seed = useAppStore.getState().activeSeed!
    const profileId = useAppStore.getState().activeProfileId!
    const answersBefore = useAppStore.getState().activeSnapshot!.profile.answers

    useSettingsStore.getState().updateSettings({
      graphicsQuality: 'low',
      reducedMotion: true,
      mouseSensitivity: 1.5,
    })
    await useAppStore.getState().persistActiveSnapshot(5000)

    useAppStore.getState().resetOnboarding()
    useSettingsStore.getState().resetSettings()
    await useAppStore.getState().openSavedMuseum(profileId, 'main')

    const reopened = useAppStore.getState()
    expect(reopened.activeSeed).toBe(seed)
    expect(reopened.activeSnapshot?.name).toBe('Settings Keep')
    expect(reopened.activeSnapshot?.profile.answers).toEqual(answersBefore)
    expect(useSettingsStore.getState().graphicsQuality).toBe('low')
    expect(useSettingsStore.getState().reducedMotion).toBe(true)
  })

  it('edit skip-equivalent name keep: finalize with existing museumName preserves seed', async () => {
    const store = useAppStore.getState()
    store.setMuseumName('Keep My Name')
    store.patchAnswers({ age: 33, coffee: { value: 2, fromAge: 19 } })
    store.finalizeOnboarding('2026-12-03')
    await useAppStore.getState().persistActiveSnapshot(6000)

    const seed = useAppStore.getState().activeSeed!
    useAppStore.getState().beginEditAnswers()
    // Mimic skip-on-step-1 during edit: do NOT clear museumName when activeSeed is set
    expect(useAppStore.getState().activeSeed).not.toBeNull()
    useAppStore.getState().patchAnswers({ coffee: { value: 4, fromAge: 19 } })
    useAppStore.getState().finalizeOnboarding('2026-12-03')

    expect(useAppStore.getState().museumName).toBe('Keep My Name')
    expect(useAppStore.getState().activeSnapshot?.name).toBe('Keep My Name')
    expect(useAppStore.getState().activeSeed).toBe(seed)
  })
})
