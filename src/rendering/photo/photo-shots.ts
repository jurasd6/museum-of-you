/**
 * Presety kamery trybu Foto `F` — kontrakt E2-10d / installations-mvp.md §6.4.
 * Współrzędne lokalne: Atrium względem środka sali; Scale względem cokołu Hero `(0,0,0)`.
 */

export type Vec3 = readonly [number, number, number]

/** Proporcje wspierane przez capture (Frontend E2-13). */
export type CaptureAspect = '9:16' | '1:1' | '16:9' | '4:5'

/** Proporcje wbudowane w 7 presetów §6.4. */
export type ShotAspect = '16:9' | '9:16'

export interface PhotoShot {
  readonly id: string
  readonly aspect: ShotAspect
  readonly fov: number
  readonly position: Vec3
  readonly lookAt: Vec3
  readonly room: 'atrium' | 'scale'
}

export const PHOTO_SHOT_IDS = [
  'shot.atr.hero.16x9',
  'shot.atr.sculpt.9x16',
  'shot.atr.sculpt.detail.16x9',
  'shot.scale.finale.9x16',
  'shot.scale.finale.16x9',
  'shot.scale.macro.16x9',
  'shot.scale.macro.9x16',
] as const

export type PhotoShotId = (typeof PHOTO_SHOT_IDS)[number]

export const PHOTO_SHOTS: readonly PhotoShot[] = [
  { id: 'shot.atr.hero.16x9', aspect: '16:9', fov: 52, position: [0, 1.65, 8.2], lookAt: [0, 2.75, 0], room: 'atrium' },
  { id: 'shot.atr.sculpt.9x16', aspect: '9:16', fov: 58, position: [0.55, 1.55, 4.8], lookAt: [0, 2.4, 0], room: 'atrium' },
  { id: 'shot.atr.sculpt.detail.16x9', aspect: '16:9', fov: 40, position: [1.4, 1.9, 2.1], lookAt: [0.15, 2.1, 0], room: 'atrium' },
  { id: 'shot.scale.finale.9x16', aspect: '9:16', fov: 72, position: [0.35, 3.4, 7.8], lookAt: [0, 3.2, -9.5], room: 'scale' },
  { id: 'shot.scale.finale.16x9', aspect: '16:9', fov: 64, position: [0.35, 3.4, 7.4], lookAt: [0, 3.2, -9.5], room: 'scale' },
  { id: 'shot.scale.macro.16x9', aspect: '16:9', fov: 36, position: [0.12, 1.16, 0.48], lookAt: [0, 1.05, 0], room: 'scale' },
  { id: 'shot.scale.macro.9x16', aspect: '9:16', fov: 42, position: [0.12, 1.16, 0.48], lookAt: [0, 1.05, 0], room: 'scale' },
]

export function getPhotoShot(id: string): PhotoShot | undefined {
  return PHOTO_SHOTS.find(s => s.id === id)
}

/** Stosunek szerokość/wysokość dla capture. */
export function aspectRatio(aspect: CaptureAspect | ShotAspect): number {
  switch (aspect) {
    case '16:9': return 16 / 9
    case '9:16': return 9 / 16
    case '1:1': return 1
    case '4:5': return 4 / 5
  }
}

/**
 * Rozmiar w pikselach: dłuższa krawędź = `longEdge` (domyślnie 1920).
 */
export function capturePixelSize(aspect: CaptureAspect | ShotAspect, longEdge = 1920): { width: number; height: number } {
  const r = aspectRatio(aspect)
  if (r >= 1) return { width: longEdge, height: Math.max(1, Math.round(longEdge / r)) }
  return { width: Math.max(1, Math.round(longEdge * r)), height: longEdge }
}
