import { memo, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Exhibit, MuseumLayout } from '../core/schema'
import { getExhibitView } from '../museum/exhibits/views'
import type { ExhibitLabels } from '../museum/exhibits/views'
import type { Quality } from './quality'
import { DEFAULT_QUALITY } from './quality'
import { usePlayerRef } from './player-context'
import { visibleRoomIds } from './room-visibility'

interface ExhibitNodeProps {
  readonly exhibit: Exhibit
  readonly labels: ExhibitLabels
  readonly reducedMotion?: boolean
  readonly quality?: Quality
  readonly onScaleActivityChange?: ((activity: string) => void) | undefined
}

/** Eksponat w świecie: grupa w `position`, obrócona o `yaw` wokół Y; zawartość rysuje widok typu. Nieznany typ: bez 3D. */
export const ExhibitNode = memo(function ExhibitNode({
  exhibit,
  labels,
  reducedMotion = false,
  quality = DEFAULT_QUALITY,
  onScaleActivityChange,
}: ExhibitNodeProps) {
  const View = getExhibitView(exhibit.type)
  const label = useMemo(() => labels(exhibit), [labels, exhibit])
  if (!View) return null
  return (
    <group position={[exhibit.position[0], exhibit.position[1], exhibit.position[2]]} rotation={[0, exhibit.yaw, 0]}>
      <View exhibit={exhibit} label={label} labelFor={labels} reducedMotion={reducedMotion} quality={quality}
        onScaleActivityChange={exhibit.type === 'scale-room' ? onScaleActivityChange : undefined}
      />
    </group>
  )
})

/**
 * Eksponaty z LOD widoczności §1.3: montujemy tylko sale bieżącą + sąsiednie (przez drzwi).
 * Odległe sale odpadają z draw calli / tris (architektura zostaje).
 */
export function Exhibits({
  layout,
  exhibits,
  labels,
  reducedMotion = false,
  quality = DEFAULT_QUALITY,
  onScaleActivityChange,
}: {
  readonly layout: MuseumLayout
  readonly exhibits: readonly Exhibit[]
  readonly labels: ExhibitLabels
  readonly reducedMotion?: boolean
  readonly quality?: Quality
  readonly onScaleActivityChange?: ((activity: string) => void) | undefined
}) {
  const player = usePlayerRef()
  const [visible, setVisible] = useState(() =>
    visibleRoomIds(layout, player.current.x, player.current.z),
  )
  const lastKey = useRef('')

  useFrame(() => {
    const next = visibleRoomIds(layout, player.current.x, player.current.z)
    const key = [...next].sort().join(',')
    if (key === lastKey.current) return
    lastKey.current = key
    setVisible(next)
  })

  const shown = useMemo(
    () => exhibits.filter(e => visible.has(e.roomId)),
    [exhibits, visible],
  )

  return (
    <>
      {shown.map(exhibit => (
        <ExhibitNode
          key={exhibit.id}
          exhibit={exhibit}
          labels={labels}
          reducedMotion={reducedMotion}
          quality={quality}
          onScaleActivityChange={onScaleActivityChange}
        />
      ))}
    </>
  )
}
