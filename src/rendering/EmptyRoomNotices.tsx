import { useMemo } from 'react'
import type { MuseumLayout } from '../core/schema'
import { findEmptyRooms } from '../museum/navigation'
import { PlaqueStand } from '../museum/exhibits/views'
import type { EmptyRoomLabels } from '../museum/exhibits/views'

/**
 * Sala bez eksponatów = brak danych: spokojna tabliczka na pulpicie pośrodku sali, zwrócona do wejścia.
 * Teksty dostarcza aplikacja (`room.empty`); bez propa niczego nie rysujemy. Pulpit nie jest w kolizjach.
 */
export function EmptyRoomNotices({ layout, label }: { readonly layout: MuseumLayout; readonly label: EmptyRoomLabels | undefined }) {
  const notices = useMemo(() => {
    if (!label) return []
    return findEmptyRooms(layout)
      .map(room => {
        const cx = room.bounds.x + room.bounds.width / 2
        const cz = room.bounds.z + room.bounds.depth / 2
        const [ex, , ez] = room.entrance
        const text = label(room)
        return {
          id: room.id,
          x: cx,
          z: cz,
          // Front pulpitu = lokalne +Z → (sin yaw, cos yaw); zwracamy go do wejścia.
          yaw: Math.atan2(ex - cx, ez - cz),
          label: { title: text.title, value: '', kindLabel: '', method: text.description ?? '', hint: '' },
        }
      })
  }, [layout, label])
  return (
    <>
      {notices.map(n => (
        <group key={n.id} position={[n.x, 0, n.z]} rotation={[0, n.yaw, 0]}>
          <PlaqueStand label={n.label} />
        </group>
      ))}
    </>
  )
}
