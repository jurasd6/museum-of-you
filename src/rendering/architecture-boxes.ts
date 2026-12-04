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
  /** Środki otworów świetlików (do ustawienia światła dziennego). */
  readonly skylightCenters: { x: number; z: number; y: number }[]
}

const isConcrete = (material: string) => material.toLowerCase().includes('concrete')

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
    floors: [], ceilings: [], wallsPlaster: [], wallsConcrete: [], skirting: [], steel: [], skylights: [], skylightCenters: [],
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
  }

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
