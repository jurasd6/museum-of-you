/**
 * Contact shadows (audyt-mvp §6 wariant A) — elipsy nad posadzką pod rzeźbą / cokołami.
 * Czyste funkcje: bez React/Three. SSAO (wariant B) nie jest tu — osobny tor High.
 */

import type { Exhibit, MuseumLayout } from '../core/schema'
import { SCALE_HERO_PEDESTAL } from '../museum/layout/installations'
import type { Quality } from './quality'

/** Obrys prostokątny (layout / footprint). */
export interface ShadowRect {
  readonly x: number
  readonly z: number
  readonly width: number
  readonly depth: number
}

/** Jedna elipsa contact shadow w świecie. */
export interface ContactShadowBlob {
  readonly id: string
  /** sculpture | hero | pedestal — kolejność priorytetu Low. */
  readonly kind: 'sculpture' | 'hero' | 'pedestal'
  readonly x: number
  readonly z: number
  /** Średnice elipsy (m) po skali 0.85 × footprint. */
  readonly width: number
  readonly depth: number
}

/** Limity N i cull z audytu §6. */
export const CONTACT_SHADOW_CAPS: Readonly<
  Record<Quality, { readonly maxBlobs: number; readonly nearCullM: number | null; readonly maxNearPedestals: number }>
> = {
  low: { maxBlobs: 12, nearCullM: 8, maxNearPedestals: 4 },
  medium: { maxBlobs: 28, nearCullM: null, maxNearPedestals: Number.POSITIVE_INFINITY },
  high: { maxBlobs: 40, nearCullM: null, maxNearPedestals: Number.POSITIVE_INFINITY },
}

/**
 * Skala elipsy względem footprintu (§6 A ≈ 0.85).
 * Z miękkim alpha: zewnętrzna średnica 1.15×, ciemny rdzeń ≈ 0.85× footprint
 * (inaczej blob chowa się całkowicie pod nieprzezroczystym cokołem).
 */
export const CONTACT_SHADOW_SCALE = 1.15
/** Wysokość płaszczyzny nad posadzką (m) — nad y=0 (góra podłogi). */
export const CONTACT_SHADOW_Y = 0.006
/** Kolor blobów. */
export const CONTACT_SHADOW_COLOR = '#161615'
/** Opacity Low → High (§6: 0.18–0.28). */
export const CONTACT_SHADOW_OPACITY: Readonly<Record<Quality, number>> = {
  low: 0.22,
  medium: 0.26,
  high: 0.28,
}

/** SSAO (wariant B): tylko High desktop — wyłączone w MVP bez EffectComposer (brak dep, fill-rate). */
export function contactShadowSsaoEnabled(
  quality: Quality,
  opts?: { readonly reducedMotion?: boolean },
): boolean {
  void quality
  void opts
  return false
}

function ellipseFromRect(rect: ShadowRect): { x: number; z: number; width: number; depth: number } {
  return {
    x: rect.x + rect.width / 2,
    z: rect.z + rect.depth / 2,
    width: rect.width * CONTACT_SHADOW_SCALE,
    depth: rect.depth * CONTACT_SHADOW_SCALE,
  }
}

function dist2(ax: number, az: number, bx: number, bz: number): number {
  const dx = ax - bx
  const dz = az - bz
  return dx * dx + dz * dz
}

/** Kandydaci z layoutu (bez cull jakości) — rzeźba, Hero Scale, cokoły floor. */
export function collectContactShadowCandidates(
  layout: Pick<MuseumLayout, 'sculpture' | 'exhibits'>,
  visibleRoomIds: ReadonlySet<string>,
): ContactShadowBlob[] {
  const out: ContactShadowBlob[] = []

  const sculpture = layout.sculpture
  if (sculpture) {
    const e = ellipseFromRect(sculpture.footprint)
    out.push({ id: 'sculpture', kind: 'sculpture', ...e })
  }

  for (const exhibit of layout.exhibits) {
    if (!visibleRoomIds.has(exhibit.roomId)) continue
    const hero = heroPedestalBlob(exhibit)
    if (hero) out.push(hero)
    const pedestal = pedestalBlob(exhibit)
    if (pedestal) out.push(pedestal)
  }

  return out
}

/** Cokół Hero Scale Room (osobny od obrysu instalacji). */
function heroPedestalBlob(exhibit: Exhibit): ContactShadowBlob | null {
  if (exhibit.type !== 'scale-room') return null
  const ped = exhibit.space.pedestalFootprint
  if (ped) {
    const e = ellipseFromRect(ped)
    return { id: `${exhibit.id}:hero`, kind: 'hero', ...e }
  }
  // Fallback gdy brak footprintu w layoucie — stała SCALE_HERO_PEDESTAL w lokalnym +Z wystawy.
  const s = SCALE_HERO_PEDESTAL.size
  const localZ = SCALE_HERO_PEDESTAL.distance
  const cos = Math.cos(exhibit.yaw)
  const sin = Math.sin(exhibit.yaw)
  const wx = exhibit.position[0] + sin * localZ
  const wz = exhibit.position[2] + cos * localZ
  return {
    id: `${exhibit.id}:hero`,
    kind: 'hero',
    x: wx,
    z: wz,
    width: s * CONTACT_SHADOW_SCALE,
    depth: s * CONTACT_SHADOW_SCALE,
  }
}

/**
 * Cokół / pulpit floor: `pedestalFootprint`, albo footprint przy `mount: floor`
 * (bez scale-room — Hero już pokryty; wall bez cokołu → brak).
 */
function pedestalBlob(exhibit: Exhibit): ContactShadowBlob | null {
  if (exhibit.type === 'scale-room') return null
  const ped = exhibit.space.pedestalFootprint
  if (ped) {
    const e = ellipseFromRect(ped)
    return { id: `${exhibit.id}:pedestal`, kind: 'pedestal', ...e }
  }
  if (exhibit.space.mount !== 'floor') return null
  // Duże instalacje floor (ściany/matryce) — cienki blob pod środkiem footprintu, nie cały obrys.
  const f = exhibit.space.footprint
  const span = Math.min(f.width, f.depth, 2.4)
  return {
    id: `${exhibit.id}:foot`,
    kind: 'pedestal',
    x: f.x + f.width / 2,
    z: f.z + f.depth / 2,
    width: span * CONTACT_SHADOW_SCALE,
    depth: span * CONTACT_SHADOW_SCALE,
  }
}

/**
 * Wybór blobów wg presetu: Low = rzeźba + Hero + ≤4 najbliższych cokołów (≤8 m), N≤12;
 * Medium/High = wszystkie widoczne aż do capu.
 */
export function selectContactShadows(
  candidates: readonly ContactShadowBlob[],
  quality: Quality,
  player: { readonly x: number; readonly z: number },
): ContactShadowBlob[] {
  const cap = CONTACT_SHADOW_CAPS[quality]
  const sculpture = candidates.filter(c => c.kind === 'sculpture')
  const heroes = candidates.filter(c => c.kind === 'hero')
  const pedestals = candidates.filter(c => c.kind === 'pedestal')

  const picked: ContactShadowBlob[] = [...sculpture, ...heroes]

  if (quality === 'low') {
    const cull2 = (cap.nearCullM ?? 8) ** 2
    const near = pedestals
      .map(c => ({ c, d2: dist2(player.x, player.z, c.x, c.z) }))
      .filter(e => e.d2 <= cull2)
      .sort((a, b) => a.d2 - b.d2)
      .slice(0, cap.maxNearPedestals)
      .map(e => e.c)
    picked.push(...near)
  } else {
    picked.push(...pedestals)
  }

  // Stabilna kolejność, potem cap N.
  picked.sort((a, b) => a.id.localeCompare(b.id))
  return picked.slice(0, cap.maxBlobs)
}

/** Szacunek tris contact shadows (Plane = 2 tris × N). */
export function estimateContactShadowTris(blobCount: number): number {
  return blobCount * 2
}
