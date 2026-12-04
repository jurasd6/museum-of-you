/**
 * Kontrakt presetów jakości grafiki (ROADMAP #19, PRODUCT §46, installations-mvp §1.3).
 *
 * `GraphicsQuality` — wybór użytkownika (ustawienia / import).
 * `Quality` — poziom rozwiązany, który konsumuje MuseumScene i światła.
 * Auto: touch → low, desktop → medium (bez benchmarku).
 */

/** Poziom rozwiązany dla renderera (Canvas, cienie, światła, instancje). */
export type Quality = 'low' | 'medium' | 'high'

/** Preferencja użytkownika; `auto` mapuje się przez `resolveQuality`. */
export type GraphicsQuality = Quality | 'auto'

export interface QualityHints {
  /** Główne wejście / urządzenie touch (coarse pointer lub maxTouchPoints). */
  readonly touch: boolean
}

export interface QualityPreset {
  /** Zakres DPR przekazywany do Canvas (min, max) — pixel ratio. */
  readonly dpr: readonly [number, number]
  readonly antialias: boolean
  /** Cienie od jedynego światła dziennego (art direction: tylko Medium/High). */
  readonly shadows: boolean
  readonly shadowMapSize: number
  /**
   * Maks. aktywnych świateł miejscowych (Spot/Point) w puli sceny.
   * `spotLights` jest aliasem tego samego limitu (SceneLighting / World).
   */
  readonly maxLights: number
  /** Alias `maxLights` — zostawione dla World (E2-10). */
  readonly spotLights: number
  /** Próg InstancedMesh na jedną ścianę / instalację (installations-mvp §1.3). */
  readonly maxInstances: number
}

export const QUALITY_PRESETS: Readonly<Record<Quality, QualityPreset>> = {
  low: {
    dpr: [1, 1],
    antialias: false,
    shadows: false,
    shadowMapSize: 0,
    maxLights: 2,
    spotLights: 2,
    maxInstances: 1000,
  },
  medium: {
    dpr: [1, 1.5],
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    maxLights: 4,
    spotLights: 4,
    maxInstances: 2000,
  },
  high: {
    dpr: [1, 2],
    antialias: true,
    shadows: true,
    shadowMapSize: 2048,
    maxLights: 6,
    spotLights: 6,
    maxInstances: 2000,
  },
}

/** Domyślny poziom sceny, gdy brak propów (harness / smoke). */
export const DEFAULT_QUALITY: Quality = 'high'

/** Domyślna preferencja w ustawieniach aplikacji. */
export const DEFAULT_GRAPHICS_QUALITY: GraphicsQuality = 'auto'

export const GRAPHICS_QUALITY_OPTIONS: readonly GraphicsQuality[] = [
  'low',
  'medium',
  'high',
  'auto',
] as const

export function isQuality(value: string): value is Quality {
  return value === 'low' || value === 'medium' || value === 'high'
}

export function isGraphicsQuality(value: string): value is GraphicsQuality {
  return isQuality(value) || value === 'auto'
}

/**
 * Auto → Low na touch, Medium na desktop. Jawne low/medium/high bez zmian.
 */
export function resolveQuality(
  preference: GraphicsQuality,
  hints: QualityHints,
): Quality {
  if (preference !== 'auto') return preference
  return hints.touch ? 'low' : 'medium'
}

export function resolveQualityPreset(
  preference: GraphicsQuality,
  hints: QualityHints,
): QualityPreset {
  return QUALITY_PRESETS[resolveQuality(preference, hints)]
}

export interface TouchDetectionEnv {
  readonly maxTouchPoints?: number
  readonly matchMedia?: (query: string) => { readonly matches: boolean }
}

/** Detekcja touch bez benchmarku — maxTouchPoints lub pointer:coarse. */
export function detectTouchPrimary(env?: TouchDetectionEnv): boolean {
  let maxTouchPoints = 0
  let matchMedia: TouchDetectionEnv['matchMedia']

  if (env) {
    maxTouchPoints = env.maxTouchPoints ?? 0
    matchMedia = env.matchMedia
  } else if (typeof globalThis !== 'undefined') {
    const nav = (globalThis as { navigator?: { maxTouchPoints?: number } }).navigator
    maxTouchPoints = typeof nav?.maxTouchPoints === 'number' ? nav.maxTouchPoints : 0
    const mm = (globalThis as { matchMedia?: (q: string) => { matches: boolean } }).matchMedia
    if (typeof mm === 'function') matchMedia = mm
  }

  if (maxTouchPoints > 0) return true
  if (typeof matchMedia !== 'function') return false
  try {
    return matchMedia('(pointer: coarse)').matches
  } catch {
    return false
  }
}
