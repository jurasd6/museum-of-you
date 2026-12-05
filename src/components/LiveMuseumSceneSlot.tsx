import { useEffect, useRef, type ReactNode } from 'react'
import type { MuseumLayout } from '../core/schema'
import { EYE_HEIGHT, type PlayerState } from '../camera'
import type { EmptyRoomLabels, ExhibitLabels } from '../museum/exhibits/views'
import type { MovementInputRef } from '../controls/mobile'
import type { InputMode } from '../controls/mobile'
import { MuseumScene, type MuseumSceneApi, type Quality, type RenderStats, type ScaleRevealPlayback } from '../rendering/MuseumScene'

declare global {
  interface Window {
    __museumAppDebug?: {
      ready: boolean
      player: PlayerState
      layoutSeed: number
      exhibitIds: readonly string[]
      rooms: readonly {
        id: string
        kind: string
        bounds: { x: number; z: number; width: number; depth: number }
        entrance: readonly [number, number, number]
      }[]
      doors: readonly {
        id: string
        bounds: { x: number; z: number; width: number; depth: number }
        fromRoomId: string
        toRoomId: string
      }[]
      stats: () => RenderStats
      teleport: (x: number, z: number, yaw?: number) => void
      returnToAtrium: () => void
      inspect: (exhibitId: string) => void
    }
  }
}

export interface LiveSceneBindings {
  readonly layout: MuseumLayout
  readonly exhibitLabels: ExhibitLabels
  readonly emptyRoomLabel: EmptyRoomLabels
  readonly quality: Quality
  readonly paused: boolean
  readonly onInspect: (exhibitId: string) => void
  readonly onNearestExhibitChange: (exhibitId: string | undefined) => void
  readonly onPlayerChange: (state: PlayerState) => void
  readonly onReady: (api: MuseumSceneApi) => void
  readonly controlMode?: InputMode
  readonly movementInputRef?: MovementInputRef
  readonly reducedMotion?: boolean
  readonly mouseSensitivity?: number
  readonly photoFov?: number
  readonly scaleReveal?: ScaleRevealPlayback | null
  readonly onScaleActivityChange?: (activity: string) => void
  /** R3F extras (Atrium §15) — outside WebGL capture of Foto. */
  readonly sceneExtras?: ReactNode
}

/** Produkcyjna MuseumScene; w dev udostępnia `window.__museumAppDebug` (e2e, bez obchodzenia logiki gry). */
export function LiveMuseumSceneSlot({
  layout,
  exhibitLabels,
  emptyRoomLabel,
  quality,
  paused,
  onInspect,
  onNearestExhibitChange,
  onPlayerChange,
  onReady,
  controlMode = 'desktop',
  movementInputRef,
  reducedMotion = false,
  mouseSensitivity = 1,
  photoFov,
  scaleReveal,
  onScaleActivityChange,
  sceneExtras,
}: LiveSceneBindings) {
  const api = useRef<MuseumSceneApi | undefined>(undefined)
  const onInspectRef = useRef(onInspect)
  onInspectRef.current = onInspect

  useEffect(() => {
    if (import.meta.env.PROD) return
    const moduleRoom = new Map(layout.modules.map(m => [m.id, m.roomId]))
    const debug = {
      get ready() {
        return api.current !== undefined
      },
      get player() {
        return api.current?.getPlayer() ?? { x: NaN, z: NaN, yaw: 0, pitch: 0 }
      },
      layoutSeed: layout.seed,
      exhibitIds: layout.exhibits.map(e => e.id),
      rooms: layout.rooms.map(r => ({
        id: r.id,
        kind: r.kind,
        bounds: r.bounds,
        entrance: r.entrance,
      })),
      doors: layout.doors.map(d => ({
        id: d.id,
        bounds: d.bounds,
        fromRoomId: moduleRoom.get(d.from.moduleId) ?? '',
        toRoomId: moduleRoom.get(d.to.moduleId) ?? '',
      })),
      stats: () => api.current?.getRenderStats() ?? { drawCalls: 0, triangles: 0, geometries: 0, textures: 0 },
      teleport: (x: number, z: number, yaw?: number) => api.current?.teleport(x, z, yaw),
      returnToAtrium: () => api.current?.returnToAtrium(),
      inspect: (exhibitId: string) => onInspectRef.current(exhibitId),
    }
    window.__museumAppDebug = debug
    return () => {
      delete window.__museumAppDebug
    }
  }, [layout.seed])

  return (
    <MuseumScene
      layout={layout}
      labels={exhibitLabels}
      emptyRoomLabel={emptyRoomLabel}
      quality={quality}
      paused={paused}
      onInspect={id => {
        api.current?.releasePointer()
        onInspectRef.current(id)
      }}
      onNearestExhibitChange={onNearestExhibitChange}
      onPlayerChange={onPlayerChange}
      onReady={value => {
        api.current = value
        onReady(value)
      }}
      controlMode={controlMode}
      reducedMotion={reducedMotion}
      mouseSensitivity={mouseSensitivity}
      scaleReveal={scaleReveal ?? null}
      {...(onScaleActivityChange ? { onScaleActivityChange } : {})}
      {...(photoFov !== undefined ? { photoFov } : {})}
      {...(movementInputRef ? { movementInputRef } : {})}
      {...(sceneExtras !== undefined ? { sceneExtras } : {})}
    />
  )
}

export const playerMapPosition = (state: PlayerState): [number, number, number] => [
  state.x,
  EYE_HEIGHT,
  state.z,
]
