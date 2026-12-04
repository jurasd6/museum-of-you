/**
 * Budżety wydajności Low/Medium/High (PRODUCT §46, installations-mvp §1.3 / §6.3).
 * Źródło liczb do PERFORMANCE.md, harnessa i testów — bez logiki renderera.
 */

import type { Quality } from './quality'
import { QUALITY_PRESETS } from './quality'

/** Rodzaj sali MVP (layout.rooms[].kind). */
export type RoomKindBudget =
  | 'atrium'
  | 'time'
  | 'habits'
  | 'digital'
  | 'future'
  | 'scale'

/** Budżet kadru całej sceny (§1.3) — assert w harnessie po teleporcie do sali. */
export interface FrameBudget {
  /** Max device pixel ratio (`QUALITY_PRESETS.dpr[1]`). */
  readonly maxDpr: number
  readonly maxDrawCalls: number
  readonly maxTriangles: number
  /** Cel frametime (ms); CI nie egzekwuje — niestabilne w headless. */
  readonly targetFrameMs: number
  /** Max bok dłuższy CanvasTexture tabliczki (px). */
  readonly maxPlaqueTextureEdge: number
}

/** Budżet hotspotu sali (§2 + §6.3) — dokumentacja i testy szacunkowe. */
export interface RoomBudget {
  readonly maxDrawCalls: Readonly<Record<Quality, number>>
  readonly maxTriangles: Readonly<Record<Quality, number>>
}

/** Kadr całej sceny — installations-mvp §1.3 + PRODUCT §46 (30/60 FPS). */
export const FRAME_BUDGETS: Readonly<Record<Quality, FrameBudget>> = {
  low: {
    maxDpr: 1,
    maxDrawCalls: 90,
    maxTriangles: 120_000,
    targetFrameMs: 1000 / 30,
    maxPlaqueTextureEdge: 256,
  },
  medium: {
    maxDpr: 1.5,
    maxDrawCalls: 160,
    maxTriangles: 350_000,
    targetFrameMs: 1000 / 45,
    maxPlaqueTextureEdge: 512,
  },
  high: {
    maxDpr: 2,
    maxDrawCalls: 250,
    maxTriangles: 800_000,
    targetFrameMs: 1000 / 60,
    maxPlaqueTextureEdge: 512,
  },
}

/**
 * Per-sala (instalacja + lokalna architektura w kadrze).
 * Atrium / Scale: twarde capy §6.3; pozostałe sale: §2.x (stałe między presetami).
 */
export const ROOM_BUDGETS: Readonly<Record<RoomKindBudget, RoomBudget>> = {
  atrium: {
    maxDrawCalls: { low: 22, medium: 28, high: 28 },
    maxTriangles: { low: 6500, medium: 12_000, high: 18_000 },
  },
  time: {
    maxDrawCalls: { low: 45, medium: 45, high: 45 },
    maxTriangles: { low: 65_000, medium: 65_000, high: 65_000 },
  },
  habits: {
    maxDrawCalls: { low: 55, medium: 55, high: 55 },
    maxTriangles: { low: 140_000, medium: 140_000, high: 140_000 },
  },
  digital: {
    maxDrawCalls: { low: 45, medium: 45, high: 45 },
    maxTriangles: { low: 70_000, medium: 70_000, high: 70_000 },
  },
  future: {
    maxDrawCalls: { low: 26, medium: 26, high: 26 },
    maxTriangles: { low: 22_000, medium: 22_000, high: 22_000 },
  },
  scale: {
    maxDrawCalls: { low: 25, medium: 25, high: 25 },
    maxTriangles: { low: 55_000, medium: 140_000, high: 250_000 },
  },
}

/** Capy instalacji Scale Room (bez architektury hali) — §6.3 / TRIS_CAP.scaleInstallation. */
export const SCALE_INSTALLATION_TRIS: Readonly<Record<Quality, number>> = {
  low: 45_000,
  medium: 120_000,
  high: 220_000,
}

/** Cap rzeźby atrium — §6.3. */
export const ATRIUM_SCULPTURE_TRIS: Readonly<Record<Quality, number>> = {
  low: 2000,
  medium: 3200,
  high: 4500,
}

/** Cap InstancedMesh na ścianę / matrycę (§1.3 + quality.ts). */
export const INSTANCE_CAPS: Readonly<Record<Quality, number>> = {
  low: QUALITY_PRESETS.low.maxInstances,
  medium: QUALITY_PRESETS.medium.maxInstances,
  high: QUALITY_PRESETS.high.maxInstances,
}

export function frameBudget(quality: Quality): FrameBudget {
  return FRAME_BUDGETS[quality]
}

export function roomBudget(kind: RoomKindBudget): RoomBudget {
  return ROOM_BUDGETS[kind]
}

export function isRoomKindBudget(value: string): value is RoomKindBudget {
  return value in ROOM_BUDGETS
}
