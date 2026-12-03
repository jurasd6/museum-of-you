export type Quality = 'low' | 'medium' | 'high'

export interface QualityPreset {
  /** Zakres DPR przekazywany do Canvas (min, max). */
  readonly dpr: readonly [number, number]
  readonly antialias: boolean
  /** Cienie od jedynego światła dziennego (art direction §2: tylko Medium/High). */
  readonly shadows: boolean
  readonly shadowMapSize: number
  /** Rozmiar puli świateł miejscowych (stała liczba — bez rekompilacji shaderów). */
  readonly spotLights: number
}

export const QUALITY_PRESETS: Readonly<Record<Quality, QualityPreset>> = {
  low: { dpr: [1, 1], antialias: false, shadows: false, shadowMapSize: 0, spotLights: 2 },
  medium: { dpr: [1, 1.5], antialias: true, shadows: true, shadowMapSize: 1024, spotLights: 4 },
  high: { dpr: [1, 2], antialias: true, shadows: true, shadowMapSize: 2048, spotLights: 6 },
}

export const DEFAULT_QUALITY: Quality = 'high'
