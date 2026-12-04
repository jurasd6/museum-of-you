import type { z } from 'zod'
import { SculptureParametersSchema } from '../core/schema/installations'
import type { MaterialId } from '../museum/materials/palette'
import type { Quality } from './quality'
import { TRIS_CAP } from '../museum/lighting/rig'

type SculptureParameters = z.infer<typeof SculptureParametersSchema>

/** Rzeźba centralna Atrium (audyt E3-03 §1 / installations-mvp §3.4): wymiary w metrach. */
export const PLINTH_DIAMETER = 3.6
export const PLINTH_HEIGHT = 0.35
export const SCULPTURE_MIN_HEIGHT = 2.2
export const SCULPTURE_MAX_HEIGHT = 4.8
/** Fallback gdy brak wieku: 2,60 m / 4 warstwy (audyt §1). */
export const SCULPTURE_DEFAULT_HEIGHT = 2.6
export const SCULPTURE_DEFAULT_LEVELS = 4
/** Legacy alias — max warstw totemu. */
export const SCULPTURE_LEVELS = 8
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
  tris += plan.pieces.length * cyl(lod.pieceRadial)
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
  /** E3-03: trzon wyłącznie cylindryczny (audyt §1). */
  readonly shape: 'cylinder'
  readonly material: Extract<MaterialId, 'oak' | 'concrete'>
  /** Dół i wysokość elementu nad podłogą. */
  readonly y: number
  readonly height: number
  /** Średnica u dołu (m); góra lekko zwężona w widoku. */
  readonly width: number
  readonly yaw: number
}

export interface SculpturePlan {
  readonly height: number
  readonly pieces: readonly SculpturePiece[]
  /** Mosiężne pierścienie między poziomami: y i promień. */
  readonly rings: readonly { y: number; radius: number; spin: number }[]
  /** Pochylony pierścień-halo, obracany powoli (Medium). */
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

/** Klucze z `SculptureParameters.timeShares` (core) — music nie ma pola w kontrakcie. */
const SHARE_KEYS = ['sleep', 'work-study', 'screen', 'movement'] as const

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n))
}

function layerCountForYears(years: number | undefined): number {
  if (years === undefined || !Number.isFinite(years) || years <= 0) return SCULPTURE_DEFAULT_LEVELS
  return clamp(Math.round(4 + years / 20), 4, 8)
}

function heightForYears(years: number | undefined): number {
  if (years === undefined || !Number.isFinite(years) || years <= 0) return SCULPTURE_DEFAULT_HEIGHT
  return clamp(SCULPTURE_MIN_HEIGHT + years * 0.026, SCULPTURE_MIN_HEIGHT, SCULPTURE_MAX_HEIGHT)
}

/** Skręt warstwy ±12°…±45° (rad). */
function twistStep(base: number, random: () => number): number {
  const mag = (12 + random() * 33) * (Math.PI / 180)
  return (base >= 0 ? 1 : -1) * mag
}

function buildTotem(opts: {
  height: number
  levels: number
  shares: readonly number[]
  twist: number
  seed: number
  accents: number
}): SculpturePlan {
  const random = mulberry(opts.seed ^ 0xa781c7)
  const height = clamp(opts.height, SCULPTURE_MIN_HEIGHT, SCULPTURE_MAX_HEIGHT)
  const levels = clamp(opts.levels, 4, 8)
  const stem = Math.max(0.4, height - 0.15)
  const step = stem / levels
  const shareSum = opts.shares.reduce((a, b) => a + b, 0) || 1
  const pieces: SculpturePiece[] = []
  const rings: { y: number; radius: number; spin: number }[] = []
  let yaw = opts.twist
  for (let i = 0; i < levels; i++) {
    const share = (opts.shares[i % opts.shares.length] ?? 0.2) / shareSum
    const radius = clamp(0.45 + share * 0.7, 0.45, 1.15)
    const material: SculpturePiece['material'] = i % 2 === 0 ? 'oak' : 'concrete'
    pieces.push({
      shape: 'cylinder',
      material,
      y: PLINTH_HEIGHT + i * step,
      height: step * 0.88,
      width: radius * 2,
      yaw,
    })
    if (i % 2 === 1 && rings.length < 3) {
      rings.push({
        y: PLINTH_HEIGHT + (i + 1) * step - step * 0.08,
        radius: radius * 1.05,
        spin: rings.length % 2 === 0 ? RING_SPIN : RING_SPIN_ALT,
      })
    }
    yaw += twistStep(opts.twist, random)
  }
  if (rings.length < 2 && levels >= 2) {
    rings.push({
      y: PLINTH_HEIGHT + stem * 0.55,
      radius: 0.85,
      spin: RING_SPIN_ALT,
    })
  }
  const crownY = PLINTH_HEIGHT + height - 0.12
  return {
    height,
    pieces,
    rings: rings.slice(0, 3),
    halo: {
      y: PLINTH_HEIGHT + height * 0.52,
      radius: 1.15 + random() * 0.2,
      tilt: 0.22 + Math.abs(opts.twist) * 0.35,
    },
    crown: { y: crownY, size: 0.28 + (opts.accents > 0 ? 0.06 : 0) },
  }
}

/**
 * Plan z parametrów generatora MVP (`layout.sculpture`): wysokość, liczba warstw, udziały typicalWeek,
 * skręt i akcenty zainteresowań. Bez parametrów → fallback `sculpturePlan(seed, years)`.
 * E3-03: totem cylindryczny dąb/beton + pierścienie mosiądz (bez pudeł w trzonie).
 */
export function sculpturePlanFromParams(
  params: Pick<SculptureParameters, 'height' | 'elements' | 'timeShares' | 'twist' | 'accents'>,
  seed: number,
): SculpturePlan {
  const shares = SHARE_KEYS.map(k => params.timeShares[k] ?? 0)
  return buildTotem({
    height: params.height,
    levels: params.elements,
    shares,
    twist: params.twist,
    seed,
    accents: params.accents.length,
  })
}

/**
 * Plan rzeźby wyłącznie z `seed` i liczby lat życia (fallback gdy brak `layout.sculpture`).
 * Brak wieku → 2,60 m / 4 warstwy.
 */
export function sculpturePlan(seed: number, years: number | undefined): SculpturePlan {
  const random = mulberry(seed ^ 0x5c01b7)
  const shares = [0.28, 0.22, 0.18, 0.16, 0.16].map(s => s + (random() - 0.5) * 0.04)
  const twist = ((random() > 0.5 ? 1 : -1) * (12 + random() * 33)) * (Math.PI / 180)
  return buildTotem({
    height: heightForYears(years),
    levels: layerCountForYears(years),
    shares,
    twist,
    seed,
    accents: 0,
  })
}
