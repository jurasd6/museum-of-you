import type { MuseumLayout } from '../core/schema'
import type { Box } from './boxes'
import { boxFromRect } from './boxes'

type Layout = Pick<MuseumLayout, 'rooms' | 'modules' | 'walls' | 'doors'>
type Rect = MuseumLayout['walls'][number]['bounds']

/** Stałe wykończeń (art direction §3). */
export const WALL_THICKNESS = 0.3
export const SKIRTING_HEIGHT = 0.12
const SKIRTING_PROUD = 0.015
const FRAME_WIDTH = 0.1
const FRAME_PROUD = 0.03
const CEILING_THICKNESS = 0.2
const FLOOR_THICKNESS = 0.1
/** Świetlik zajmuje tyle szerokości i głębokości modułu. */
export const SKYLIGHT_RATIO = 0.4
/** Rodziny sal ze świetlikiem dachowym (art direction §2: atrium i duże hale). */
const SKYLIGHT_ROOMS: ReadonlySet<string> = new Set(['atrium', 'scale'])

export interface ArchitectureBoxes {
  readonly floors: Box[]
  readonly ceilings: Box[]
  readonly wallsPlaster: Box[]
  readonly wallsConcrete: Box[]
  readonly skirting: Box[]
  readonly steel: Box[]
  readonly skylights: Box[]
  /** E3-08 (audyt §3): dąb — siedziska ławek (listwy przypodłogowe są betonowe, nie czarne). */
  readonly oak: Box[]
  /** Rama świetlika i nogi ławek (poza ościeżnicami portali w `steel`). */
  readonly steelDetail: Box[]
  /** Listwa sufitowa (tynk `#E3E0D9`, jak sufit). */
  readonly trim: Box[]
  /** Środki otworów świetlików (do ustawienia światła dziennego). */
  readonly skylightCenters: { x: number; z: number; y: number }[]
}

const isConcrete = (material: string) => material.toLowerCase().includes('concrete')

const TRIM_HEIGHT = 0.06
const TRIM_PROUD = 0.04

/**
 * Ławki atrium (audyt §3): siedzisko 2,20 × 0,45 × 0,08 m na nogach 0,45 m, przy ścianach,
 * z dala od otworów drzwiowych (≥ 2,5 m) — maks. 2 szt., deterministyczny wybór po stronach N/S/E/W.
 */
function addBenches(layout: Layout, out: ArchitectureBoxes): void {
  const atriumIds = new Set(layout.rooms.filter(r => r.kind === 'atrium').map(r => r.id))
  const mod = layout.modules.find(m => atriumIds.has(m.roomId))
  if (!mod) return
  const b = mod.bounds
  const L = 2.2, D = 0.45, off = 0.6 + D / 2
  const cx = b.x + b.width / 2, cz = b.z + b.depth / 2
  const cands: { x0: number; z0: number; w: number; d: number }[] = [
    { x0: cx - L / 2, z0: b.z + off - D / 2, w: L, d: D }, // N
    { x0: cx - L / 2, z0: b.z + b.depth - off - D / 2, w: L, d: D }, // S
    { x0: b.x + off - D / 2, z0: cz - L / 2, w: D, d: L }, // W
    { x0: b.x + b.width - off - D / 2, z0: cz - L / 2, w: D, d: L }, // E
  ]
  const clear = 2.5
  let placed = 0
  for (const c of cands) {
    if (placed >= 2) break
    const near = layout.doors.some(d => {
      const r = d.bounds
      return c.x0 < r.x + r.width + clear && c.x0 + c.w > r.x - clear && c.z0 < r.z + r.depth + clear && c.z0 + c.d > r.z - clear
    })
    if (near) continue
    out.oak.push({ minX: c.x0, maxX: c.x0 + c.w, minZ: c.z0, maxZ: c.z0 + c.d, minY: 0.45, maxY: 0.53 })
    const leg = 0.06
    const along = c.w > c.d
    for (const t of [0.12, 0.88]) {
      for (const s of [0, 1]) {
        const lx = along ? c.x0 + (c.w - leg) * t : c.x0 + s * (c.w - leg)
        const lz = along ? c.z0 + s * (c.d - leg) : c.z0 + (c.d - leg) * t
        out.steelDetail.push({ minX: lx, maxX: lx + leg, minZ: lz, maxZ: lz + leg, minY: 0, maxY: 0.45 })
      }
    }
    placed++
  }
}

/** Obrys świetlika: wyśrodkowany prostokąt modułu. */
export function skylightRect(bounds: Rect): Rect {
  const width = bounds.width * SKYLIGHT_RATIO, depth = bounds.depth * SKYLIGHT_RATIO
  return { x: bounds.x + (bounds.width - width) / 2, z: bounds.z + (bounds.depth - depth) / 2, width, depth }
}

/**
 * Układa bryły architektury wyłącznie z MuseumLayout: podłogi i sufity z obrysów modułów (wysokość z modułu),
 * ściany z `walls` (już po wycięciu otworów), nadproża i ramy portali z `doors`, świetliki w atrium i halach.
 * Nadproże nad otworem (od `door.height` do wysokości wyższego z łączonych modułów) rysuje renderer —
 * generator nie musi dodawać go do `walls`.
 */
export function buildArchitectureBoxes(layout: Layout): ArchitectureBoxes {
  const out: ArchitectureBoxes = {
    floors: [], ceilings: [], wallsPlaster: [], wallsConcrete: [], skirting: [], steel: [], skylights: [], oak: [], steelDetail: [], trim: [],
    skylightCenters: [],
  }
  const kindOf = new Map(layout.rooms.map(r => [r.id, r.kind]))

  for (const m of layout.modules) {
    out.floors.push(boxFromRect(m.bounds, -FLOOR_THICKNESS, 0))
    const kind = kindOf.get(m.roomId)
    if (kind !== undefined && SKYLIGHT_ROOMS.has(kind)) {
      const hole = skylightRect(m.bounds)
      const b = m.bounds
      const top = m.height + CEILING_THICKNESS
      // Cztery pasy wokół otworu.
      out.ceilings.push(
        boxFromRect({ x: b.x, z: b.z, width: b.width, depth: hole.z - b.z }, m.height, top),
        boxFromRect({ x: b.x, z: hole.z + hole.depth, width: b.width, depth: b.z + b.depth - hole.z - hole.depth }, m.height, top),
        boxFromRect({ x: b.x, z: hole.z, width: hole.x - b.x, depth: hole.depth }, m.height, top),
        boxFromRect({ x: hole.x + hole.width, z: hole.z, width: b.x + b.width - hole.x - hole.width, depth: hole.depth }, m.height, top),
      )
      out.skylights.push(boxFromRect(hole, m.height + CEILING_THICKNESS - 0.04, m.height + CEILING_THICKNESS))
      out.skylightCenters.push({ x: hole.x + hole.width / 2, z: hole.z + hole.depth / 2, y: m.height })
      // Rama świetlika: cienka stalowa ościeżnica na obwodzie wnęki (schodzi 0,06 m pod sufit).
      const rw = 0.08, ry = m.height - 0.06
      out.steelDetail.push(
        boxFromRect({ x: hole.x - rw, z: hole.z - rw, width: hole.width + 2 * rw, depth: rw }, ry, m.height),
        boxFromRect({ x: hole.x - rw, z: hole.z + hole.depth, width: hole.width + 2 * rw, depth: rw }, ry, m.height),
        boxFromRect({ x: hole.x - rw, z: hole.z, width: rw, depth: hole.depth }, ry, m.height),
        boxFromRect({ x: hole.x + hole.width, z: hole.z, width: rw, depth: hole.depth }, ry, m.height),
      )
    } else {
      out.ceilings.push(boxFromRect(m.bounds, m.height, m.height + CEILING_THICKNESS))
    }
  }

  for (const wall of layout.walls) {
    const target = isConcrete(wall.material) ? out.wallsConcrete : out.wallsPlaster
    target.push(boxFromRect(wall.bounds, 0, wall.height))
    const b = wall.bounds
    out.skirting.push({
      minX: b.x - SKIRTING_PROUD, maxX: b.x + b.width + SKIRTING_PROUD,
      minZ: b.z - SKIRTING_PROUD, maxZ: b.z + b.depth + SKIRTING_PROUD,
      minY: 0, maxY: SKIRTING_HEIGHT,
    })
    // Listwa sufitowa 0,06 × 0,04 m u góry ściany (tylko pełne ściany, nie nadproża).
    if (wall.height >= 3) {
      out.trim.push({
        minX: b.x - TRIM_PROUD, maxX: b.x + b.width + TRIM_PROUD,
        minZ: b.z - TRIM_PROUD, maxZ: b.z + b.depth + TRIM_PROUD,
        minY: wall.height - TRIM_HEIGHT, maxY: wall.height,
      })
    }
  }

  addBenches(layout, out)

  const heightOf = new Map(layout.modules.map(m => [m.id, m.height]))
  for (const door of layout.doors) {
    const b = door.bounds
    const alongX = b.width >= b.depth // ściana biegnie wzdłuż X
    const wallHeight = Math.max(heightOf.get(door.from.moduleId) ?? 0, heightOf.get(door.to.moduleId) ?? 0)
    if (wallHeight > door.height + FRAME_WIDTH + 1e-6) out.wallsPlaster.push(boxFromRect(b, door.height + FRAME_WIDTH, wallHeight))
    // Rama: dwa słupki w ościeżach (na zewnątrz otworu, zachodzą na ścianę) i nadproże z ciemnej stali.
    const ext = (r: Rect): Rect => ({ x: r.x - FRAME_PROUD, z: r.z - FRAME_PROUD, width: r.width + 2 * FRAME_PROUD, depth: r.depth + 2 * FRAME_PROUD })
    if (alongX) {
      out.steel.push(
        boxFromRect(ext({ x: b.x - FRAME_WIDTH, z: b.z, width: FRAME_WIDTH, depth: b.depth }), 0, door.height + FRAME_WIDTH),
        boxFromRect(ext({ x: b.x + b.width, z: b.z, width: FRAME_WIDTH, depth: b.depth }), 0, door.height + FRAME_WIDTH),
        boxFromRect(ext({ x: b.x, z: b.z, width: b.width, depth: b.depth }), door.height, door.height + FRAME_WIDTH),
      )
    } else {
      out.steel.push(
        boxFromRect(ext({ x: b.x, z: b.z - FRAME_WIDTH, width: b.width, depth: FRAME_WIDTH }), 0, door.height + FRAME_WIDTH),
        boxFromRect(ext({ x: b.x, z: b.z + b.depth, width: b.width, depth: FRAME_WIDTH }), 0, door.height + FRAME_WIDTH),
        boxFromRect(ext({ x: b.x, z: b.z, width: b.width, depth: b.depth }), door.height, door.height + FRAME_WIDTH),
      )
    }
  }
  return out
}
