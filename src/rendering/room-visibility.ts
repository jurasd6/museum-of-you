/**
 * Widoczność sal (§1.3): pełne LOD tylko dla bieżącej sali i sal sąsiednich (przez drzwi).
 * Czyste funkcje — bez React/Three.
 */

import type { MuseumLayout } from '../core/schema'
import { roomAt } from '../museum/navigation'

/** Graf sąsiedztwa roomId → roomId z drzwi (moduł → sala). */
export function roomAdjacency(layout: Pick<MuseumLayout, 'modules' | 'doors'>): ReadonlyMap<string, ReadonlySet<string>> {
  const moduleRoom = new Map(layout.modules.map(m => [m.id, m.roomId]))
  const graph = new Map<string, Set<string>>()
  const touch = (a: string, b: string) => {
    if (a === b) return
    let set = graph.get(a)
    if (!set) {
      set = new Set()
      graph.set(a, set)
    }
    set.add(b)
  }
  for (const door of layout.doors) {
    const from = moduleRoom.get(door.from.moduleId)
    const to = moduleRoom.get(door.to.moduleId)
    if (!from || !to) continue
    touch(from, to)
    touch(to, from)
  }
  return graph
}

/**
 * Sale z pełnym detallem instalacji: bieżąca + sąsiednie.
 * Poza obrysem modułów → atrium (spawn) jeśli jest, inaczej pusto.
 */
export function visibleRoomIds(
  layout: Pick<MuseumLayout, 'modules' | 'doors' | 'rooms'>,
  x: number,
  z: number,
): ReadonlySet<string> {
  const current =
    roomAt(layout, x, z) ?? layout.rooms.find(r => r.kind === 'atrium')?.id
  const out = new Set<string>()
  if (!current) return out
  out.add(current)
  const neighbors = roomAdjacency(layout).get(current)
  if (neighbors) for (const id of neighbors) out.add(id)
  return out
}
