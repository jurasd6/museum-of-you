import type { Box } from '../../../rendering/boxes'
import { QUALITY_PRESETS } from '../../../rendering/quality'

/** AABB lokalny (jak w ObjectWallView / MonumentalCounterView). */
export const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({
  minX: x0, minY: y0, minZ: z0, maxX: x1, maxY: y1, maxZ: z1,
})

/** Kolory kategorii aktywności (installations-mvp §3). */
export const ACTIVITY_HEX: Readonly<Record<string, string>> = {
  sleep: '#5A6B7C',
  'work-study': '#1D568A',
  screen: '#4A7499',
  movement: '#1E6B4B',
  music: '#A8844A',
  coffee: '#6E5A3E',
  tea: '#C08A3E',
  water: '#9AC2D6',
  'reading-pages': '#F2EFE9',
  steps: '#3B3F44',
}

export function activityHex(activity: string): string {
  return ACTIVITY_HEX[activity] ?? '#A8844A'
}

/** `prefers-reduced-motion` — wyłącza pętle i choreografie. */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Limit instancji na mobile/Low — źródło: QUALITY_PRESETS (E2-14). */
export const LOW_INSTANCE_CAP = QUALITY_PRESETS.low.maxInstances
export const DESKTOP_INSTANCE_CAP = QUALITY_PRESETS.medium.maxInstances
