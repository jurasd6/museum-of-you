import { memo, useMemo } from 'react'
import type { Exhibit } from '../core/schema'
import { getExhibitView } from '../museum/exhibits/views'
import type { ExhibitLabels } from '../museum/exhibits/views'

interface ExhibitNodeProps {
  readonly exhibit: Exhibit
  readonly labels: ExhibitLabels
  readonly reducedMotion?: boolean
}

/** Eksponat w świecie: grupa w `position`, obrócona o `yaw` wokół Y; zawartość rysuje widok typu. Nieznany typ: bez 3D. */
export const ExhibitNode = memo(function ExhibitNode({ exhibit, labels, reducedMotion = false }: ExhibitNodeProps) {
  const View = getExhibitView(exhibit.type)
  const label = useMemo(() => labels(exhibit), [labels, exhibit])
  if (!View) return null
  return (
    <group position={[exhibit.position[0], exhibit.position[1], exhibit.position[2]]} rotation={[0, exhibit.yaw, 0]}>
      <View exhibit={exhibit} label={label} reducedMotion={reducedMotion} />
    </group>
  )
})

export function Exhibits({
  exhibits,
  labels,
  reducedMotion = false,
}: {
  readonly exhibits: readonly Exhibit[]
  readonly labels: ExhibitLabels
  readonly reducedMotion?: boolean
}) {
  return (
    <>
      {exhibits.map(exhibit => (
        <ExhibitNode key={exhibit.id} exhibit={exhibit} labels={labels} reducedMotion={reducedMotion} />
      ))}
    </>
  )
}
