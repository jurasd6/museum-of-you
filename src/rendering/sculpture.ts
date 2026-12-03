import type { MaterialId } from '../museum/materials/palette'

/** Rzeźba centralna Atrium (art direction §5): wymiary w metrach. */
export const PLINTH_DIAMETER = 3.6
export const PLINTH_HEIGHT = 0.35
export const SCULPTURE_MIN_HEIGHT = 2.2
export const SCULPTURE_MAX_HEIGHT = 4.8
export const SCULPTURE_LEVELS = 7
/** Obrót pierścienia (rad/s), wyłączany przy prefers-reduced-motion. */
export const RING_SPIN = 0.05
/** Promień strefy zajętej na podłodze przez rzeźbę wraz z postumentem (kwadrat 3,6 × 3,6 m w kolizjach). */
export const SCULPTURE_RADIUS = PLINTH_DIAMETER / 2

export interface SculpturePiece {
  readonly shape: 'box' | 'cylinder'
  readonly material: Extract<MaterialId, 'oak' | 'concrete' | 'brass'>
  /** Dół i wysokość elementu nad podłogą. */
  readonly y: number
  readonly height: number
  /** Box: bok kwadratu; walec: średnica. */
  readonly width: number
  readonly yaw: number
}

export interface SculpturePlan {
  readonly height: number
  readonly pieces: readonly SculpturePiece[]
  /** Mosiężne pierścienie między poziomami: y i promień. */
  readonly rings: readonly { y: number; radius: number }[]
  /** Pochylony pierścień-halo, obracany powoli. */
  readonly halo: { y: number; radius: number; tilt: number }
}

function mulberry(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), s | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000
  }
}

/**
 * Plan rzeźby wyłącznie z `seed` i liczby lat życia: wysokość 2,2–4,8 m rośnie z wiekiem (0,025 m/rok),
 * skręt kolejnych poziomów i kąt halo pochodzą z seeda. Deterministyczne, bez zegara i `Math.random`.
 */
export function sculpturePlan(seed: number, years: number | undefined): SculpturePlan {
  const random = mulberry(seed ^ 0x5c01b7)
  const age = years !== undefined && Number.isFinite(years) && years > 0 ? years : 30
  const height = Math.min(SCULPTURE_MAX_HEIGHT, Math.max(SCULPTURE_MIN_HEIGHT, SCULPTURE_MIN_HEIGHT + age * 0.026))
  const step = height / SCULPTURE_LEVELS
  const twist = 0.28 + random() * 0.3
  const pieces: SculpturePiece[] = []
  const rings: { y: number; radius: number }[] = []
  let yaw = random() * Math.PI
  for (let i = 0; i < SCULPTURE_LEVELS; i++) {
    const width = 1.7 - i * 0.13
    const kind = i % 3
    pieces.push({
      shape: kind === 1 ? 'cylinder' : 'box',
      material: kind === 1 ? 'concrete' : 'oak',
      y: PLINTH_HEIGHT + i * step,
      height: step * 0.9,
      width: kind === 1 ? width * 1.08 : width,
      yaw,
    })
    if (i % 2 === 1) rings.push({ y: PLINTH_HEIGHT + (i + 1) * step - step * 0.05, radius: width * 0.62 })
    yaw += twist
  }
  return { height, pieces, rings, halo: { y: PLINTH_HEIGHT + height * 0.55, radius: 1.5, tilt: 0.35 + random() * 0.3 } }
}
