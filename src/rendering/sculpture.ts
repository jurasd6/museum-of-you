import type { z } from 'zod'
import { SculptureParametersSchema } from '../core/schema/installations'
import type { MaterialId } from '../museum/materials/palette'
import type { Quality } from './quality'
import { TRIS_CAP } from '../museum/lighting/rig'

type SculptureParameters = z.infer<typeof SculptureParametersSchema>

/** Rzeźba centralna Atrium (art direction §5 / installations-mvp §3.4): wymiary w metrach. */
export const PLINTH_DIAMETER = 3.6
export const PLINTH_HEIGHT = 0.35
export const SCULPTURE_MIN_HEIGHT = 2.2
export const SCULPTURE_MAX_HEIGHT = 4.8
/** Fallback gdy brak `layout.sculpture`. */
export const SCULPTURE_LEVELS = 7
/** Obrót pierścieni (rad/s), wyłączany przy prefers-reduced-motion. */
export const RING_SPIN = 0.05
export const RING_SPIN_ALT = -0.03
/** Promień strefy zajętej na podłodze przez rzeźbę wraz z postumentem (kwadrat 3,6 × 3,6 m w kolizjach). */
export const SCULPTURE_RADIUS = PLINTH_DIAMETER / 2

/**
 * Segmenty geometrii wg presetu (§6.3 / §3.4) — Low trzyma rzeźbę ≤ 2k tris.
 */
export interface SculptureLod {
  readonly plinthRadial: number
  readonly plinthTorusTubular: number
  readonly plinthTorusRadial: number
  readonly pieceRadial: number
  readonly ringTubular: number
  readonly ringRadial: number
  readonly halo: boolean
  readonly crown: 'octahedron' | 'box'
  readonly doubleCrownFrame: boolean
}

export function sculptureLod(quality: Quality): SculptureLod {
  if (quality === 'low') {
    return {
      plinthRadial: 16,
      plinthTorusTubular: 6,
      plinthTorusRadial: 24,
      pieceRadial: 6,
      ringTubular: 6,
      ringRadial: 24,
      halo: false,
      crown: 'box',
      doubleCrownFrame: false,
    }
  }
  if (quality === 'medium') {
    return {
      plinthRadial: 24,
      plinthTorusTubular: 8,
      plinthTorusRadial: 32,
      pieceRadial: 8,
      ringTubular: 8,
      ringRadial: 32,
      halo: true,
      crown: 'octahedron',
      doubleCrownFrame: false,
    }
  }
  // Bez dodatkowego halo — 3 pierścienie 10×48 + postument mieszczą się w High ≤ 4500 (§6.3).
  return {
    plinthRadial: 32,
    plinthTorusTubular: 8,
    plinthTorusRadial: 48,
    pieceRadial: 8,
    ringTubular: 10,
    ringRadial: 48,
    halo: false,
    crown: 'octahedron',
    doubleCrownFrame: true,
  }
}

/** Szacunek tris bez Three (cylinder h=1 + torus + box/octa) — do capów §6.3. */
export function estimateSculptureTris(plan: SculpturePlan, quality: Quality): number {
  const lod = sculptureLod(quality)
  const cyl = (radial: number) => 4 * radial
  const torus = (tubular: number, radial: number) => 2 * tubular * radial
  let tris = cyl(lod.plinthRadial) + torus(lod.plinthTorusTubular, lod.plinthTorusRadial)
  for (const p of plan.pieces) {
    tris += p.shape === 'box' ? 12 : cyl(lod.pieceRadial)
  }
  tris += plan.rings.length * torus(lod.ringTubular, lod.ringRadial)
  if (lod.halo) tris += torus(lod.ringTubular, lod.ringRadial)
  tris += lod.crown === 'box' ? 12 : 8
  if (lod.doubleCrownFrame) tris += 12
  return tris
}

export function sculptureTrisCap(quality: Quality): number {
  return TRIS_CAP.atriumSculpture[quality]
}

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
  readonly rings: readonly { y: number; radius: number; spin: number }[]
  /** Pochylony pierścień-halo, obracany powoli. */
  readonly halo: { y: number; radius: number; tilt: number }
  /** Zwieńczenie — ośmiościan / ramka na szczycie. */
  readonly crown: { y: number; size: number }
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

const SHARE_KEYS = ['sleep', 'work-study', 'screen', 'movement'] as const

/**
 * Plan z parametrów generatora MVP (`layout.sculpture`): wysokość, liczba warstw, udziały typicalWeek,
 * skręt i akcenty zainteresowań. Bez parametrów → fallback `sculpturePlan(seed, years)`.
 */
export function sculpturePlanFromParams(
  params: Pick<SculptureParameters, 'height' | 'elements' | 'timeShares' | 'twist' | 'accents'>,
  seed: number,
): SculpturePlan {
  const random = mulberry(seed ^ 0xa781c7)
  const height = Math.min(SCULPTURE_MAX_HEIGHT, Math.max(SCULPTURE_MIN_HEIGHT, params.height))
  const levels = Math.min(8, Math.max(4, params.elements))
  const step = (height - 0.15) / levels
  const shares = SHARE_KEYS.map(k => params.timeShares[k] ?? 0)
  const shareSum = shares.reduce((a, b) => a + b, 0) || 1
  const pieces: SculpturePiece[] = []
  const rings: { y: number; radius: number; spin: number }[] = []
  let yaw = params.twist
  for (let i = 0; i < levels; i++) {
    const share = shares[i % shares.length]! / shareSum
    const width = Math.min(1.15, Math.max(0.45, 0.55 + share * 1.1)) * 2
    const kind = i % 3
    pieces.push({
      shape: kind === 1 ? 'cylinder' : 'box',
      material: kind === 1 ? 'concrete' : kind === 2 && params.accents.length > 0 ? 'brass' : 'oak',
      y: PLINTH_HEIGHT + i * step,
      height: step * 0.88,
      width: kind === 1 ? width * 1.05 : width,
      yaw,
    })
    if (i % 2 === 1 && rings.length < 3) {
      rings.push({
        y: PLINTH_HEIGHT + (i + 1) * step - step * 0.08,
        radius: width * 0.55,
        spin: rings.length % 2 === 0 ? RING_SPIN : RING_SPIN_ALT,
      })
    }
    yaw += params.twist
  }
  const crownY = PLINTH_HEIGHT + height - 0.12
  return {
    height,
    pieces,
    rings,
    halo: { y: PLINTH_HEIGHT + height * 0.52, radius: 1.35 + random() * 0.25, tilt: 0.28 + Math.abs(params.twist) * 0.4 },
    crown: { y: crownY, size: 0.28 + (params.accents.length > 0 ? 0.06 : 0) },
  }
}

/**
 * Plan rzeźby wyłącznie z `seed` i liczby lat życia (fallback gdy brak `layout.sculpture`).
 */
export function sculpturePlan(seed: number, years: number | undefined): SculpturePlan {
  const random = mulberry(seed ^ 0x5c01b7)
  const age = years !== undefined && Number.isFinite(years) && years > 0 ? years : 30
  const height = Math.min(SCULPTURE_MAX_HEIGHT, Math.max(SCULPTURE_MIN_HEIGHT, SCULPTURE_MIN_HEIGHT + age * 0.026))
  const step = height / SCULPTURE_LEVELS
  const twist = 0.28 + random() * 0.3
  const pieces: SculpturePiece[] = []
  const rings: { y: number; radius: number; spin: number }[] = []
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
    if (i % 2 === 1) {
      rings.push({
        y: PLINTH_HEIGHT + (i + 1) * step - step * 0.05,
        radius: width * 0.62,
        spin: rings.length % 2 === 0 ? RING_SPIN : RING_SPIN_ALT,
      })
    }
    yaw += twist
  }
  return {
    height,
    pieces,
    rings,
    halo: { y: PLINTH_HEIGHT + height * 0.55, radius: 1.5, tilt: 0.35 + random() * 0.3 },
    crown: { y: PLINTH_HEIGHT + height - 0.1, size: 0.32 },
  }
}
