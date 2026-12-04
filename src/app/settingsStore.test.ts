// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  clampMouseSensitivity,
  createSettingsStore,
  MAX_SENSITIVITY,
  MIN_SENSITIVITY,
} from './settingsStore'
import { useAppStore } from './store'

afterEach(() => {
  vi.restoreAllMocks()
  useAppStore.getState().resetOnboarding()
  useAppStore.getState().setLocale('en')
})

describe('settingsStore', () => {
  it('initializes reducedMotion from prefers-reduced-motion media query', () => {
    const originalMatchMedia = window.matchMedia
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    const reducedStore = createSettingsStore()
    expect(reducedStore.getState().reducedMotion).toBe(true)
    expect(reducedStore.getState().graphicsQuality).toBe('medium')
    expect(reducedStore.getState().mouseSensitivity).toBe(1.0)

    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    const normalStore = createSettingsStore()
    expect(normalStore.getState().reducedMotion).toBe(false)

    window.matchMedia = originalMatchMedia
  })

  it('clamps mouseSensitivity and updates graphics quality and reducedMotion', () => {
    const store = createSettingsStore(false)
    expect(clampMouseSensitivity(0.01)).toBe(MIN_SENSITIVITY)
    expect(clampMouseSensitivity(99)).toBe(MAX_SENSITIVITY)

    store.getState().updateSettings({
      mouseSensitivity: 1.84,
      graphicsQuality: 'high',
      reducedMotion: true,
    })

    expect(store.getState().mouseSensitivity).toBe(1.8)
    expect(store.getState().graphicsQuality).toBe('high')
    expect(store.getState().reducedMotion).toBe(true)

    store.getState().setGraphicsQuality('low')
    expect(store.getState().graphicsQuality).toBe('low')
  })

  it('roundtrips quick answers through profileToQuickAnswers via finalizeOnboarding and beginEditAnswers', () => {
    const store = useAppStore.getState()
    store.patchAnswers({
      age: 30,
      sleep: { value: 7.5 },
      coffee: { value: 2, fromAge: 20 },
    })
    const profile = store.finalizeOnboarding('2026-12-03')
    expect(profile.asOf).toBe('2026-12-03')
    expect(profile.activities.length).toBeGreaterThanOrEqual(2)

    // Clear answers and verify beginEditAnswers restores them from profile
    store.clearStepAnswers(['age', 'sleep', 'coffee'])
    expect(useAppStore.getState().answers.coffee).toBeUndefined()

    store.beginEditAnswers()
    const restored = useAppStore.getState()
    expect(restored.view).toBe('onboarding')
    expect(restored.onboardingStep).toBe(1)
    expect(restored.answers.coffee?.value).toBe(2)
    expect(restored.answers.sleep?.value).toBe(7.5)
  })
})
