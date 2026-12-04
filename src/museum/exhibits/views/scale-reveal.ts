/**
 * Choreografia kamery Scale Room „Od jednej filiżanki do całej instalacji” (installations-mvp §2.6).
 * Współrzędne lokalne względem środka cokołu Hero `(0, 0, 0)`; instalacja w `Z = -9.5`.
 */

export type Vec3 = readonly [number, number, number]

export interface ScaleRevealKeyframe {
  readonly t0: number
  readonly t1: number
  readonly fromPos: Vec3
  readonly toPos: Vec3
  readonly fromLook: Vec3
  readonly toLook: Vec3
  readonly fromFov: number
  readonly toFov: number
  /** CSS cubic-bezier albo easeOutQuad. */
  readonly easing: 'cubic' | 'easeOutQuad'
  readonly bezier?: readonly [number, number, number, number]
}

export const SCALE_REVEAL_DURATION = 9.5

/** Środek instalacji względem cokołu Hero (m). */
export const SCALE_INSTALLATION_OFFSET_Z = -9.5

/** Kluczowe ujęcia 16:9 (desktop). */
export const SCALE_REVEAL_16x9: readonly ScaleRevealKeyframe[] = [
  {
    t0: 0, t1: 1.8,
    fromPos: [0, 1.18, 0.42], toPos: [0.12, 1.16, 0.48],
    fromLook: [0, 1.05, 0], toLook: [0, 1.05, 0],
    fromFov: 36, toFov: 36,
    easing: 'cubic', bezier: [0.25, 0.1, 0.25, 1],
  },
  {
    t0: 1.8, t1: 4.2,
    fromPos: [0.12, 1.16, 0.48], toPos: [0, 1.65, 2.2],
    fromLook: [0, 1.05, 0], toLook: [0, 2.4, -9.5],
    fromFov: 36, toFov: 48,
    easing: 'cubic', bezier: [0.42, 0, 0.2, 1],
  },
  {
    t0: 4.2, t1: 7.6,
    fromPos: [0, 1.65, 2.2], toPos: [0, 3.3, 7.2],
    fromLook: [0, 2.4, -9.5], toLook: [0, 3.2, -9.5],
    fromFov: 48, toFov: 64,
    easing: 'cubic', bezier: [0.16, 1, 0.3, 1],
  },
  {
    t0: 7.6, t1: 9.5,
    fromPos: [0, 3.3, 7.2], toPos: [0.35, 3.4, 7.4],
    fromLook: [0, 3.2, -9.5], toLook: [0, 3.2, -9.5],
    fromFov: 64, toFov: 64,
    easing: 'easeOutQuad',
  },
]

/** Wariant pionowy 9:16 — FOV do 72°, kamera dalej o 0,6 m. */
export const SCALE_REVEAL_9x16: readonly ScaleRevealKeyframe[] = [
  SCALE_REVEAL_16x9[0]!,
  SCALE_REVEAL_16x9[1]!,
  {
    t0: 4.2, t1: 7.6,
    fromPos: [0, 1.65, 2.2], toPos: [0, 3.3, 7.8],
    fromLook: [0, 2.4, -9.5], toLook: [0, 3.2, -9.5],
    fromFov: 54, toFov: 72,
    easing: 'cubic', bezier: [0.16, 1, 0.3, 1],
  },
  {
    t0: 7.6, t1: 9.5,
    fromPos: [0, 3.3, 7.8], toPos: [0.35, 3.4, 7.8],
    fromLook: [0, 3.2, -9.5], toLook: [0, 3.2, -9.5],
    fromFov: 72, toFov: 72,
    easing: 'easeOutQuad',
  },
]

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t)
}

/** Przybliżenie cubic-bezier (Newton) dla x∈[0,1]. */
function cubicBezier(t: number, x1: number, y1: number, x2: number, y2: number): number {
  let u = t
  for (let i = 0; i < 6; i++) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
    const x = ((ax * u + bx) * u + cx) * u - t
    const dx = (3 * ax * u + 2 * bx) * u + cx
    if (Math.abs(dx) < 1e-6) break
    u -= x / dx
    u = Math.min(1, Math.max(0, u))
  }
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  return ((ay * u + by) * u + cy) * u
}

export interface ScaleRevealSample {
  readonly position: Vec3
  readonly lookAt: Vec3
  readonly fov: number
  readonly done: boolean
}

/**
 * Próbka kamery w chwili `t` (sekundy od startu). Dla `reducedMotion` — skok między ujęciem 1 a 4.
 */
export function sampleScaleReveal(
  t: number,
  opts: { readonly vertical?: boolean; readonly reducedMotion?: boolean } = {},
): ScaleRevealSample {
  const keys = opts.vertical ? SCALE_REVEAL_9x16 : SCALE_REVEAL_16x9
  if (opts.reducedMotion) {
    const first = keys[0]!
    const last = keys[keys.length - 1]!
    const useEnd = t >= 0.15
    const k = useEnd ? last : first
    return {
      position: useEnd ? k.toPos : k.fromPos,
      lookAt: useEnd ? k.toLook : k.fromLook,
      fov: useEnd ? k.toFov : k.fromFov,
      done: useEnd,
    }
  }
  const clamped = Math.min(SCALE_REVEAL_DURATION, Math.max(0, t))
  const key = keys.find(k => clamped >= k.t0 && clamped <= k.t1) ?? keys[keys.length - 1]!
  const span = key.t1 - key.t0
  const raw = span > 0 ? (clamped - key.t0) / span : 1
  const eased = key.easing === 'easeOutQuad'
    ? easeOutQuad(raw)
    : cubicBezier(raw, ...(key.bezier ?? [0.25, 0.1, 0.25, 1]))
  return {
    position: lerp3(key.fromPos, key.toPos, eased),
    lookAt: lerp3(key.fromLook, key.toLook, eased),
    fov: lerp(key.fromFov, key.toFov, eased),
    done: clamped >= SCALE_REVEAL_DURATION,
  }
}
