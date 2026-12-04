import { create } from 'zustand'
import {
  profileToQuickAnswers,
  quickAnswersToProfile,
  type QuickAnswers,
} from '../core/quick'
import type {
  MuseumLayout,
  MuseumSnapshot,
  ProfileInput,
  SharePackage,
} from '../core/schema'
import { resolveLocale, translate, type Locale } from '../localization'
import type { DataCode } from '../profiles'
import { decodeShareFragment, importMuseumFile } from '../sharing'
import type { MuseumFile } from '../storage'
import {
  buildMuseumSnapshot,
  configFromSharePackage,
  createLocalKeyId,
  deleteAllFromStore,
  extractDataErrorCode,
  layoutFromConfig,
  listMuseumsFromStore,
  openDefaultStore,
  saveSnapshotWithStore,
  toStorageSettings,
  type SavedMuseumSummary,
} from './persistence'
import { useMuseumStore } from './museumStore'
import { useSettingsStore } from './settingsStore'

export type AppView = 'landing' | 'onboarding' | 'building' | 'museum'
export type MuseumSessionMode = 'private' | 'guest'

let configuredDbName: string | undefined

export function setMuseumDbName(dbName?: string): void {
  configuredDbName = dbName
}

function getStore() {
  return openDefaultStore(configuredDbName)
}

function clearShareHashFromUrl(): void {
  if (typeof window === 'undefined') return
  if (window.location.hash.startsWith('#m=')) {
    const nextUrl = `${window.location.pathname}${window.location.search}`
    window.history.replaceState(null, '', nextUrl)
  }
}

interface AppState {
  view: AppView
  mode: MuseumSessionMode
  locale: Locale
  userLocaleSet: boolean
  onboardingStep: number
  museumName: string
  answers: QuickAnswers
  profile: ProfileInput | null
  activeProfileId: string | null
  activeSnapshotId: string | null
  activeSeed: number | null
  activeSnapshot: MuseumSnapshot | null
  activeLayout: MuseumLayout | null
  guestSharePackage: SharePackage | null
  /** Decoded `#m=` waiting for confirm when a private session is active (R-03 W1 / F-11). */
  pendingGuestShare: SharePackage | null
  isSavedLocally: boolean
  saveWarningCode: DataCode | null
  hashErrorCode: DataCode | null
  savedMuseums: SavedMuseumSummary[]
  storageUnavailable: boolean

  setView: (view: AppView) => void
  setLocale: (locale: Locale) => void
  setOnboardingStep: (step: number) => void
  setMuseumName: (name: string) => void
  patchAnswers: (
    patch: Partial<Record<keyof QuickAnswers, QuickAnswers[keyof QuickAnswers] | undefined>>,
  ) => void
  clearStepAnswers: (keys: readonly (keyof QuickAnswers)[]) => void
  finalizeOnboarding: (asOf?: string) => ProfileInput
  beginEditAnswers: () => void
  resetOnboarding: () => void

  refreshSavedMuseums: () => Promise<void>
  persistActiveSnapshot: (updatedAt?: number) => Promise<{ ok: true } | { ok: false; code: DataCode }>
  openSavedMuseum: (profileId: string, id: string) => Promise<void>
  deleteSavedMuseum: (profileId: string) => Promise<void>
  deleteAllMuseums: () => Promise<void>
  openImportedFile: (file: MuseumFile) => Promise<'private' | 'public'>
  openShareHash: (hash: string, baseUrl?: string) => Promise<boolean>
  confirmPendingGuestShare: () => boolean
  cancelPendingGuestShare: () => void
  clearHashError: () => void
  clearSaveWarning: () => void
  startOwnFromGuest: () => void
  exitToLanding: () => void
}

/** F-21: wspólne kryterium ochrony (poprawny i uszkodzony #m=): prywatna sesja z danymi albo prywatne muzeum na ekranie (np. demo bez snapshotu/seedu). */
function hasActivePrivateSession(state: {
  mode: MuseumSessionMode
  view: AppView
  activeSnapshot: MuseumSnapshot | null
  activeSeed: number | null
  activeLayout: MuseumLayout | null
}): boolean {
  const hasLiveMuseum = state.activeLayout != null || useMuseumStore.getState().museum != null
  return (
    state.mode === 'private' &&
    (state.activeSnapshot != null || state.activeSeed != null || (state.view === 'museum' && hasLiveMuseum))
  )
}

function guestShareState(pkg: SharePackage, layout: MuseumLayout) {
  return {
    view: 'museum' as const,
    mode: 'guest' as const,
    museumName: '',
    profile: null,
    activeProfileId: null,
    activeSnapshotId: null,
    activeSeed: pkg.seed,
    activeSnapshot: null,
    activeLayout: layout,
    guestSharePackage: pkg,
    pendingGuestShare: null,
    isSavedLocally: false,
    saveWarningCode: null,
    hashErrorCode: null,
  }
}

function getInitialLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en'
  return resolveLocale(null, navigator.languages ?? [navigator.language])
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

export const useAppStore = create<AppState>((set, get) => ({
  view: 'landing',
  mode: 'private',
  locale: getInitialLocale(),
  userLocaleSet: false,
  onboardingStep: 1,
  museumName: '',
  answers: {},
  profile: null,
  activeProfileId: null,
  activeSnapshotId: null,
  activeSeed: null,
  activeSnapshot: null,
  activeLayout: null,
  guestSharePackage: null,
  pendingGuestShare: null,
  isSavedLocally: false,
  saveWarningCode: null,
  hashErrorCode: null,
  savedMuseums: [],
  storageUnavailable: false,

  setView: view => set({ view }),
  setLocale: locale => {
    set({ locale, userLocaleSet: true })
    const state = get()
    if (state.mode === 'private' && state.activeSnapshot && state.isSavedLocally) {
      void state.persistActiveSnapshot()
    }
  },
  setOnboardingStep: onboardingStep => set({ onboardingStep }),
  setMuseumName: museumName => {
    set(state => {
      if (state.mode !== 'private' || !state.activeSnapshot) {
        return { museumName }
      }
      const trimmed = museumName.trim().slice(0, 160)
      return {
        museumName,
        activeSnapshot: {
          ...state.activeSnapshot,
          name: trimmed || state.activeSnapshot.name,
        },
      }
    })
    const state = get()
    // Rename while browsing a saved private museum must not wipe profile/seed (E2-16).
    if (state.mode === 'private' && state.activeSnapshot && state.isSavedLocally && state.view === 'museum') {
      void state.persistActiveSnapshot()
    }
  },
  patchAnswers: patch =>
    set(state => {
      const next: QuickAnswers = { ...state.answers }
      for (const key of Object.keys(patch) as (keyof QuickAnswers)[]) {
        const value = patch[key]
        if (value === undefined) delete next[key]
        else (next as Record<string, unknown>)[key] = value
      }
      return { answers: next }
    }),
  clearStepAnswers: keys =>
    set(state => {
      const next: QuickAnswers = { ...state.answers }
      for (const key of keys) delete next[key]
      return { answers: next }
    }),
  finalizeOnboarding: (asOf = todayIsoDate()) => {
    const state = get()
    const answersProfile = quickAnswersToProfile(state.answers, asOf)
    const profileId = state.activeProfileId ?? createLocalKeyId('profile')
    const snapshotId = state.activeSnapshotId ?? 'main'
    const fallbackName = translate(state.locale, 'app.untitledMuseum')

    const snapshot = buildMuseumSnapshot({
      profileId,
      museumName: state.museumName,
      fallbackName,
      answersProfile,
      ...(state.activeSeed !== null ? { seed: state.activeSeed } : {}),
    })
    const layout = layoutFromConfig(snapshot.config)

    set({
      mode: 'private',
      profile: answersProfile,
      activeProfileId: profileId,
      activeSnapshotId: snapshotId,
      activeSeed: snapshot.config.seed,
      activeSnapshot: snapshot,
      activeLayout: layout,
      guestSharePackage: null,
      isSavedLocally: false,
      saveWarningCode: null,
    })
    useMuseumStore.getState().setSeed(snapshot.config.seed)

    void get().persistActiveSnapshot()
    return answersProfile
  },
  beginEditAnswers: () => {
    const { profile } = get()
    if (profile) {
      set({
        answers: profileToQuickAnswers(profile),
        onboardingStep: 1,
        view: 'onboarding',
      })
      return
    }
    set({ onboardingStep: 1, view: 'onboarding' })
  },
  resetOnboarding: () =>
    set({
      mode: 'private',
      onboardingStep: 1,
      museumName: '',
      answers: {},
      profile: null,
      activeProfileId: null,
      activeSnapshotId: null,
      activeSeed: null,
      activeSnapshot: null,
      activeLayout: null,
      guestSharePackage: null,
      pendingGuestShare: null,
      isSavedLocally: false,
      saveWarningCode: null,
    }),

  refreshSavedMuseums: async () => {
    const store = getStore()
    try {
      const result = await listMuseumsFromStore(store)
      set({
        savedMuseums: result.items,
        storageUnavailable: result.errorCode === 'unavailable',
      })
    } finally {
      store?.close()
    }
  },

  persistActiveSnapshot: async (updatedAt = Date.now()) => {
    const state = get()
    if (state.mode !== 'private' || !state.activeSnapshot || !state.activeSnapshotId) {
      return { ok: false, code: 'unavailable' }
    }
    const store = getStore()
    const settingsState = useSettingsStore.getState()
    const storageSettings = toStorageSettings(state.locale, settingsState)

    try {
      const outcome = await saveSnapshotWithStore(
        store,
        state.activeSnapshotId,
        state.activeSnapshot,
        storageSettings,
        updatedAt,
      )
      if (!outcome.ok) {
        set({
          saveWarningCode: outcome.code,
          storageUnavailable: outcome.code === 'unavailable',
        })
        return outcome
      }

      const listed = await listMuseumsFromStore(store)
      set({
        isSavedLocally: true,
        saveWarningCode: null,
        savedMuseums: listed.items,
        storageUnavailable: false,
      })
      return { ok: true }
    } finally {
      store?.close()
    }
  },

  openSavedMuseum: async (profileId, id) => {
    const store = getStore()
    try {
      if (!store) return
      const loaded = await store.load(profileId, id)
      if (!loaded) return

      const { snapshot, settings } = loaded
      const settingsStore = useSettingsStore.getState()
      if (settings.language === 'en' || settings.language === 'pl') {
        set({ locale: settings.language, userLocaleSet: true })
      }
      if (
        settings.quality === 'low' ||
        settings.quality === 'medium' ||
        settings.quality === 'high' ||
        settings.quality === 'auto'
      ) {
        settingsStore.setGraphicsQuality(settings.quality)
      }
      if (typeof settings.reducedMotion === 'boolean') {
        settingsStore.setReducedMotion(settings.reducedMotion)
      }

      const layout = layoutFromConfig(snapshot.config)
      set({
        view: 'museum',
        mode: 'private',
        museumName: snapshot.name,
        profile: snapshot.profile.answers,
        answers: profileToQuickAnswers(snapshot.profile.answers),
        activeProfileId: snapshot.profile.id,
        activeSnapshotId: id,
        activeSeed: snapshot.config.seed,
        activeSnapshot: snapshot,
        activeLayout: layout,
        guestSharePackage: null,
        isSavedLocally: true,
        saveWarningCode: null,
        hashErrorCode: null,
      })
      useMuseumStore.getState().setSeed(snapshot.config.seed)
    } finally {
      store?.close()
    }
  },

  deleteSavedMuseum: async profileId => {
    const store = getStore()
    try {
      if (!store) return
      await store.deleteProfile(profileId)
      const listed = await listMuseumsFromStore(store)
      const deletingActive = get().activeProfileId === profileId
      set(state => ({
        savedMuseums: listed.items,
        ...(deletingActive
          ? {
              activeProfileId: null,
              activeSnapshotId: null,
              activeSeed: null,
              activeSnapshot: null,
              activeLayout: null,
              profile: null,
              museumName: '',
              answers: {},
              isSavedLocally: false,
            }
          : {
              activeProfileId: state.activeProfileId,
            }),
      }))
    } finally {
      store?.close()
    }
  },

  deleteAllMuseums: async () => {
    const store = getStore()
    try {
      await deleteAllFromStore(store)
      set({
        savedMuseums: [],
        activeProfileId: null,
        activeSnapshotId: null,
        activeSeed: null,
        activeSnapshot: null,
        activeLayout: null,
        profile: null,
        museumName: '',
        answers: {},
        guestSharePackage: null,
        isSavedLocally: false,
        saveWarningCode: null,
      })
    } finally {
      store?.close()
    }
  },

  openImportedFile: async file => {
    const imported = await importMuseumFile(file)
    if (imported.kind === 'private') {
      const { snapshot, settings } = imported
      const settingsStore = useSettingsStore.getState()
      if (settings.language === 'en' || settings.language === 'pl') {
        set({ locale: settings.language, userLocaleSet: true })
      }
      if (
        settings.quality === 'low' ||
        settings.quality === 'medium' ||
        settings.quality === 'high' ||
        settings.quality === 'auto'
      ) {
        settingsStore.setGraphicsQuality(settings.quality)
      }
      if (typeof settings.reducedMotion === 'boolean') {
        settingsStore.setReducedMotion(settings.reducedMotion)
      }

      const layout = layoutFromConfig(snapshot.config)
      set({
        view: 'museum',
        mode: 'private',
        museumName: snapshot.name,
        profile: snapshot.profile.answers,
        answers: profileToQuickAnswers(snapshot.profile.answers),
        activeProfileId: snapshot.profile.id,
        activeSnapshotId: 'main',
        activeSeed: snapshot.config.seed,
        activeSnapshot: snapshot,
        activeLayout: layout,
        guestSharePackage: null,
        isSavedLocally: false,
        saveWarningCode: null,
        hashErrorCode: null,
      })
      useMuseumStore.getState().setSeed(snapshot.config.seed)
      return 'private'
    }

    const layout = layoutFromConfig(configFromSharePackage(imported.pkg))
    set(guestShareState(imported.pkg, layout))
    return 'public'
  },

  openShareHash: async (hash, baseUrl) => {
    try {
      const pkg = await decodeShareFragment(hash, baseUrl)
      const state = get()
      // R-03 W1 / F-11: never wipe an in-memory private session without explicit confirm.
      if (hasActivePrivateSession(state)) {
        set({ pendingGuestShare: pkg, hashErrorCode: null })
        return false
      }
      const layout = layoutFromConfig(configFromSharePackage(pkg))
      set(guestShareState(pkg, layout))
      return true
    } catch (error) {
      const state = get()
      if (hasActivePrivateSession(state)) {
        // Keep private UI; only surface the broken-link code.
        set({
          pendingGuestShare: null,
          hashErrorCode: extractDataErrorCode(error, 'invalid-fragment'),
        })
      } else {
        set({
          view: 'landing',
          pendingGuestShare: null,
          hashErrorCode: extractDataErrorCode(error, 'invalid-fragment'),
        })
      }
      return false
    }
  },

  confirmPendingGuestShare: () => {
    const pending = get().pendingGuestShare
    if (!pending) return false
    const layout = layoutFromConfig(configFromSharePackage(pending))
    set(guestShareState(pending, layout))
    return true
  },

  cancelPendingGuestShare: () => {
    clearShareHashFromUrl()
    set({ pendingGuestShare: null })
  },

  clearHashError: () => {
    clearShareHashFromUrl()
    set({ hashErrorCode: null })
  },

  clearSaveWarning: () => set({ saveWarningCode: null }),

  startOwnFromGuest: () => {
    clearShareHashFromUrl()
    get().resetOnboarding()
    set({ view: 'onboarding', hashErrorCode: null })
  },

  exitToLanding: () => {
    if (get().mode === 'guest') {
      clearShareHashFromUrl()
      set({
        view: 'landing',
        mode: 'private',
        guestSharePackage: null,
        activeLayout: null,
        activeSeed: null,
      })
    } else {
      set({ view: 'landing' })
    }
    void get().refreshSavedMuseums()
  },
}))
