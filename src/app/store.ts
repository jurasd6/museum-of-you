import { create } from 'zustand'
import { resolveLocale, type Locale } from '../localization'
import {
  profileToQuickAnswers,
  quickAnswersToProfile,
  type QuickAnswers,
} from '../core/quick'
import type { ProfileInput } from '../core/schema'

export type AppView = 'landing' | 'onboarding' | 'building' | 'museum'

interface AppState {
  view: AppView
  locale: Locale
  userLocaleSet: boolean
  onboardingStep: number
  museumName: string
  answers: QuickAnswers
  profile: ProfileInput | null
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
  locale: getInitialLocale(),
  userLocaleSet: false,
  onboardingStep: 1,
  museumName: '',
  answers: {},
  profile: null,
  setView: view => set({ view }),
  setLocale: locale => set({ locale, userLocaleSet: true }),
  setOnboardingStep: onboardingStep => set({ onboardingStep }),
  setMuseumName: museumName => set({ museumName }),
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
    const profile = quickAnswersToProfile(get().answers, asOf)
    set({ profile })
    return profile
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
  resetOnboarding: () => set({ onboardingStep: 1, museumName: '', answers: {}, profile: null }),
}))
