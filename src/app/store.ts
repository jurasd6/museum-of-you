import { create } from 'zustand'
import { resolveLocale, type Locale } from '../localization'
import type { QuickAnswers } from '../core/quick'

export type AppView = 'landing' | 'onboarding' | 'building' | 'museum'

interface AppState {
  view: AppView
  locale: Locale
  userLocaleSet: boolean
  onboardingStep: number
  museumName: string
  answers: QuickAnswers
  setView: (view: AppView) => void
  setLocale: (locale: Locale) => void
  setOnboardingStep: (step: number) => void
  setMuseumName: (name: string) => void
  patchAnswers: (patch: Partial<Record<keyof QuickAnswers, QuickAnswers[keyof QuickAnswers] | undefined>>) => void
  clearStepAnswers: (keys: readonly (keyof QuickAnswers)[]) => void
  resetOnboarding: () => void
}

function getInitialLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en'
  return resolveLocale(null, navigator.languages ?? [navigator.language])
}

export const useAppStore = create<AppState>(set => ({
  view: 'landing',
  locale: getInitialLocale(),
  userLocaleSet: false,
  onboardingStep: 1,
  museumName: '',
  answers: {},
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
  resetOnboarding: () => set({ onboardingStep: 1, museumName: '', answers: {} }),
}))
