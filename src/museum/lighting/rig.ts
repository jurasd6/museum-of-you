/**
 * Rig świateł Atrium i Scale Room — installations-mvp.md §6.2.
 * Czyste dane (pozycje lokalne sali / Hero); renderer mnoży intensywność przez SPOT_CANDELA.
 * Sun/hemi per sala: `ambientForRoomKind` — lokalne spoty poniżej, bez duplikacji sun/hemi.
 */
import type { Quality } from '../../rendering/quality'

export const GALLERY_KELVIN = '#FFF0DC'
export const DAY_KELVIN = '#FFF8EE'
export const HEMI_SKY = '#FFFDF8'
/** F-15: jaśniejszy ground bounce → sufit nie wychodzi oliwkowo. */
export const HEMI_GROUND = '#D9D4CB'

/** Rodzaje sal z layoutu — tylko `scale` ma osobny ambient; reszta jak atrium (§6.2). */
export type AmbientRoomKind = 'atrium' | 'time' | 'habits' | 'digital' | 'future' | 'scale'

/**
 * Globalne sun + hemi dla sali (SceneLighting). Pozycja sun względem środka sali XZ.
 * Intensywność Low osobno od Med/High — zgodnie z tabelą §6.2.
 */
export interface AmbientSunHemi {
  readonly id: 'atr' | 'sc'
  readonly sunOffset: readonly [number, number, number]
  readonly sunColor: string
  readonly sunIntensityLow: number
  readonly sunIntensityMedHigh: number
  readonly hemiSky: string
  readonly hemiGround: string
  readonly hemiSkyIntensity: number
  readonly hemiGroundIntensity: number
}

/** atr.hemi + atr.sun — Atrium i domyślne galerie. */
export const ATR_AMBIENT: AmbientSunHemi = {
  id: 'atr',
  sunOffset: [2.5, 10.0, 4.0],
  sunColor: DAY_KELVIN,
  sunIntensityLow: 0.95,
  sunIntensityMedHigh: 1.1,
  hemiSky: HEMI_SKY,
  hemiGround: HEMI_GROUND,
  hemiSkyIntensity: 0.65,
  hemiGroundIntensity: 0.35,
}

/** sc.hemi + sc.sun — Scale Room (ciemniejszy hemi = dramat). */
export const SC_AMBIENT: AmbientSunHemi = {
  id: 'sc',
  sunOffset: [-1.5, 9.5, 6.0],
  sunColor: DAY_KELVIN,
  sunIntensityLow: 0.9,
  sunIntensityMedHigh: 1.05,
  hemiSky: HEMI_SKY,
  hemiGround: HEMI_GROUND,
  hemiSkyIntensity: 0.6,
  hemiGroundIntensity: 0.32,
}

/** Per-sala sun/hemi: tylko `scale` → sc.*; pozostałe → atr.*. */
export function ambientForRoomKind(kind: AmbientRoomKind | string | undefined): AmbientSunHemi {
  return kind === 'scale' ? SC_AMBIENT : ATR_AMBIENT
}

/** Intensywność Directional z §6.2 dla presetu jakości. */
export function sunIntensityFor(ambient: AmbientSunHemi, quality: Quality): number {
  return quality === 'low' ? ambient.sunIntensityLow : ambient.sunIntensityMedHigh
}

/** Jednostka intensywności Point/Spot w scenie (jak SceneLighting.SPOT_CANDELA). */
export const RIG_CANDELA = 8.5

export interface SpotRig {
  readonly position: readonly [number, number, number]
  readonly target: readonly [number, number, number]
  readonly color: string
  readonly intensity: number
  readonly distance: number
  readonly angle: number
  readonly penumbra: number
}

export interface PointRig {
  readonly position: readonly [number, number, number]
  readonly color: string
  readonly intensity: number
  readonly distance: number
}

/** atr.sculptSpot — Med/High. */
export const ATR_SCULPT_SPOT: SpotRig = {
  position: [3.2, 6.5, 2.8],
  target: [0, 2.4, 0],
  color: GALLERY_KELVIN,
  intensity: 1.2,
  distance: 14,
  angle: 0.42,
  penumbra: 0.45,
}

/** atr.sculptFill — Low only. */
export const ATR_SCULPT_FILL: PointRig = {
  position: [2.0, 3.5, 2.0],
  color: GALLERY_KELVIN,
  intensity: 0.55,
  distance: 8,
}

/** sc.heroSpot względem Hero (Y lokalne); Z = heroZ + offset. */
export const SC_HERO_SPOT: Omit<SpotRig, 'position' | 'target'> & {
  readonly positionOffset: readonly [number, number, number]
  readonly targetY: number
} = {
  positionOffset: [0.6, 3.2, 1.8],
  targetY: 1.05,
  color: GALLERY_KELVIN,
  intensity: 1.4,
  distance: 6,
  angle: 0.35,
  penumbra: 0.55,
}

/** sc.heroFill — Low. */
export const SC_HERO_FILL: Omit<PointRig, 'position'> & {
  readonly positionOffset: readonly [number, number, number]
} = {
  positionOffset: [0.4, 2.4, 1.2],
  color: GALLERY_KELVIN,
  intensity: 0.7,
  distance: 5,
}

/** sc.matrixSpotA — High only, względem Hero. */
export const SC_MATRIX_SPOT_A: SpotRig = {
  position: [-4.0, 6.8, -7.0],
  target: [-2.0, 3.2, -9.5],
  color: GALLERY_KELVIN,
  intensity: 0.85,
  distance: 12,
  angle: 0.55,
  penumbra: 0.5,
}

/** sc.matrixSpotB — High only. */
export const SC_MATRIX_SPOT_B: SpotRig = {
  position: [4.0, 6.8, -7.0],
  target: [2.0, 3.2, -9.5],
  color: DAY_KELVIN,
  intensity: 0.65,
  distance: 12,
  angle: 0.55,
  penumbra: 0.5,
}

/** sc.matrixFill — Medium (zastępuje 2 spoty matrycy). */
export const SC_MATRIX_FILL: PointRig = {
  position: [0, 5.5, -8.0],
  color: GALLERY_KELVIN,
  intensity: 0.45,
  distance: 10,
}

/** Które światła lokalne Atrium są aktywne dla presetu. */
export function atriumLocalLights(quality: Quality): 'fill' | 'spot' {
  return quality === 'low' ? 'fill' : 'spot'
}

/**
 * Lokalne światła Scale Room (§6.2 limit w kadrze):
 * High: heroSpot + matrixSpotA/B; Medium: heroSpot + matrixFill; Low: heroFill.
 */
export function scaleLocalLights(quality: Quality): 'fill' | 'spot+fill' | 'spot+matrix' {
  if (quality === 'low') return 'fill'
  if (quality === 'medium') return 'spot+fill'
  return 'spot+matrix'
}

/** Twarde capy tris Low (§6.3). */
export const TRIS_CAP = {
  atriumSculpture: { high: 4500, medium: 3200, low: 2000 },
  scaleInstallation: { high: 220_000, medium: 120_000, low: 45_000 },
  scaleFrame: { high: 250_000, medium: 140_000, low: 55_000 },
} as const
