/** Przemiana nawyku Scale Room (installations-mvp §2.6): 250 ms fade-out + 650 ms fala w górę = 0,9 s. */

export const SCALE_TRANSFORM_OUT_MS = 250
export const SCALE_TRANSFORM_IN_MS = 650
export const SCALE_TRANSFORM_TOTAL_MS = SCALE_TRANSFORM_OUT_MS + SCALE_TRANSFORM_IN_MS

export type ScaleTransformPhase = 'idle' | 'out' | 'in'

export interface ScaleTransformSample {
  readonly phase: ScaleTransformPhase
  /** 0…1 skala wizualna matrycy (Y). */
  readonly matrixScale: number
  /** 0…1 widoczność hero (po out, przed in = 0). */
  readonly heroOpacity: number
  readonly done: boolean
}

function easeOutCubic(t: number): number {
  const u = 1 - t
  return 1 - u * u * u
}

/**
 * Próbka przemiany w chwili `elapsedMs` od startu.
 * `reducedMotion` → natychmiastowy skok do stanu końcowego (`done`).
 */
export function sampleScaleTransform(elapsedMs: number, reducedMotion = false): ScaleTransformSample {
  if (reducedMotion || elapsedMs >= SCALE_TRANSFORM_TOTAL_MS) {
    return { phase: 'idle', matrixScale: 1, heroOpacity: 1, done: true }
  }
  if (elapsedMs < 0) return { phase: 'idle', matrixScale: 1, heroOpacity: 1, done: true }
  if (elapsedMs < SCALE_TRANSFORM_OUT_MS) {
    const t = elapsedMs / SCALE_TRANSFORM_OUT_MS
    return { phase: 'out', matrixScale: 1 - t, heroOpacity: 1 - t, done: false }
  }
  const t = (elapsedMs - SCALE_TRANSFORM_OUT_MS) / SCALE_TRANSFORM_IN_MS
  const wave = easeOutCubic(Math.min(1, Math.max(0, t)))
  return { phase: 'in', matrixScale: wave, heroOpacity: wave, done: false }
}

/** Opóźnienie fali wiersza (0 = dół, 1 = góra) w fazie `in` — max 40% czasu wejścia. */
export function rowWaveScale(globalIn: number, rowNorm: number): number {
  const delay = rowNorm * 0.4
  const local = (globalIn - delay) / (1 - delay)
  return easeOutCubic(Math.min(1, Math.max(0, local)))
}
