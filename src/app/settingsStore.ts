import { create } from 'zustand'
import {
  DEFAULT_GRAPHICS_QUALITY,
  type GraphicsQuality,
} from '../rendering/quality'

export type { GraphicsQuality }

export interface MuseumSettings {
  mouseSensitivity: number
  graphicsQuality: GraphicsQuality
  reducedMotion: boolean
}

export const MIN_SENSITIVITY = 0.2
export const MAX_SENSITIVITY = 2.5
export const DEFAULT_SENSITIVITY = 1.0

export function clampMouseSensitivity(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SENSITIVITY
  return Math.round(Math.min(MAX_SENSITIVITY, Math.max(MIN_SENSITIVITY, value)) * 10) / 10
}

export function detectPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export interface SettingsStoreState extends MuseumSettings {
  setMouseSensitivity: (value: number) => void
  setGraphicsQuality: (quality: GraphicsQuality) => void
  setReducedMotion: (reduced: boolean) => void
  updateSettings: (patch: Partial<MuseumSettings>) => void
  resetSettings: () => void
}

export function createSettingsStore(initialReducedMotion = detectPrefersReducedMotion()) {
  return create<SettingsStoreState>(set => ({
    mouseSensitivity: DEFAULT_SENSITIVITY,
    graphicsQuality: DEFAULT_GRAPHICS_QUALITY,
    reducedMotion: initialReducedMotion,
    setMouseSensitivity: value => set({ mouseSensitivity: clampMouseSensitivity(value) }),
    setGraphicsQuality: graphicsQuality => set({ graphicsQuality }),
    setReducedMotion: reducedMotion => set({ reducedMotion }),
    updateSettings: patch =>
      set(state => ({
        mouseSensitivity:
          patch.mouseSensitivity !== undefined
            ? clampMouseSensitivity(patch.mouseSensitivity)
            : state.mouseSensitivity,
        graphicsQuality: patch.graphicsQuality ?? state.graphicsQuality,
        reducedMotion: patch.reducedMotion ?? state.reducedMotion,
      })),
    resetSettings: () =>
      set({
        mouseSensitivity: DEFAULT_SENSITIVITY,
        graphicsQuality: DEFAULT_GRAPHICS_QUALITY,
        reducedMotion: detectPrefersReducedMotion(),
      }),
  }))
}

export const useSettingsStore = createSettingsStore()
