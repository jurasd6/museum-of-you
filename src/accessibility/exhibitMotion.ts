import {
  sampleScaleReveal,
  type ScaleRevealSample,
} from '../museum/exhibits/views/scale-reveal'

export interface ExhibitMotionOptions {
  readonly reducedMotion?: boolean
  readonly vertical?: boolean
}

/**
 * Kamera Scale Reveal z respektowaniem `reducedMotion` (skok 1→finał zamiast 9,5 s choreografii).
 */
export function scaleRevealAt(
  tSeconds: number,
  options: ExhibitMotionOptions = {},
): ScaleRevealSample {
  return sampleScaleReveal(tSeconds, {
    reducedMotion: options.reducedMotion === true,
    vertical: options.vertical === true,
  })
}

/**
 * Postęp animacji horyzontów Future (0…1). Przy `reducedMotion` od razu 1 (bez narastania filarów).
 */
export function futureRevealProgress(
  tSeconds: number,
  durationSeconds = 1.2,
  options: ExhibitMotionOptions = {},
): number {
  if (options.reducedMotion) return 1
  if (!(durationSeconds > 0) || !Number.isFinite(tSeconds)) return 1
  const raw = Math.min(1, Math.max(0, tSeconds / durationSeconds))
  return raw * (2 - raw)
}