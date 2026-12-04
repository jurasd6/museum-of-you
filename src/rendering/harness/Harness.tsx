import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PlayerState } from '../../camera'
import { MuseumScene, type MuseumSceneApi, type Quality, type RenderStats } from '../MuseumScene'
import type { MuseumLayout } from '../../core/schema'
import { buildMvpInputs, generateLayout, makeConfig, MVP_ROOMS, seedFromProfile } from '../../museum/generator'
import { exampleProfiles } from '../../museum/generator/fixtures/profiles'
import { calculateStatistics } from '../../statistics'
import { harnessEmptyRoom, harnessLabel } from './labels'

/** Stan debugowy dostępny w e2e i w konsoli (`window.__museumDebug`) — tylko w trybie dev. */
export interface MuseumDebug {
  readonly ready: boolean
  /** Id przykładowego profilu, z którego wygenerowano muzeum (?profile=, domyślnie example-full). */
  readonly profileId: string
  /** Preset z `?quality=` (low|medium|high). */
  readonly quality: Quality
  readonly player: PlayerState
  readonly nearestExhibitId: string | undefined
  readonly inspectedExhibitId: string | undefined
  readonly locked: boolean
  readonly exited: number
  readonly rooms: readonly { id: string; kind: string; bounds: { x: number; z: number; width: number; depth: number }; entrance: readonly number[] }[]
  readonly exhibits: readonly { id: string; type: string; roomId: string; position: readonly number[]; yaw: number }[]
  stats: () => RenderStats
  teleport: (x: number, z: number, yaw?: number) => void
  returnToAtrium: () => void
}
declare global {
  interface Window { __museumDebug?: MuseumDebug }
}

const QUALITIES: readonly Quality[] = ['low', 'medium', 'high']
const parseQuality = (value: string | null): Quality => (QUALITIES as readonly string[]).includes(value ?? '') ? (value as Quality) : 'high'

const hudStyle = {
  position: 'fixed', left: 16, bottom: 16, padding: '10px 14px', borderRadius: 4, background: 'rgba(28,26,24,0.72)', color: '#f4f1ea',
  font: '13px/1.4 "Inter Variable", system-ui, sans-serif', pointerEvents: 'none', maxWidth: 420,
} as const

const DEFAULT_PROFILE = 'example-full'

/** Muzeum MVP (6 sal) z projekcjami `mvp` — podgląd pełnych widoków E2-09 w harnessie. */
function generateExample(profileId: string): MuseumLayout {
  const example = exampleProfiles.find(p => p.id === profileId) ?? exampleProfiles.find(p => p.id === DEFAULT_PROFILE)!
  const statistics = calculateStatistics(example.profile)
  const seed = seedFromProfile(example.profile)
  return generateLayout({
    ...makeConfig(statistics, seed, [...MVP_ROOMS]),
    mvp: buildMvpInputs(example.profile, statistics, seed),
  })
}

/** Podgląd i e2e sceny na układzie z generatora (dev-only); ?profile=example-senior|example-student, ?quality=. */
export function Harness() {
  const profileId = useMemo(() => new URLSearchParams(location.search).get('profile') ?? DEFAULT_PROFILE, [])
  const layout = useMemo(() => generateExample(profileId), [profileId])
  const quality = useMemo(() => parseQuality(new URLSearchParams(location.search).get('quality')), [])
  const [nearest, setNearest] = useState<string | undefined>()
  const [inspected, setInspected] = useState<string | undefined>()
  const [locked, setLocked] = useState(false)
  const state = useRef({ nearest: undefined as string | undefined, inspected: undefined as string | undefined, locked: false, exited: 0 })
  const api = useRef<MuseumSceneApi | undefined>(undefined)

  useEffect(() => {
    const debug: MuseumDebug = {
      get ready() { return api.current !== undefined },
      profileId,
      quality,
      get player() { return api.current?.getPlayer() ?? { x: NaN, z: NaN, yaw: 0, pitch: 0 } },
      get nearestExhibitId() { return state.current.nearest },
      get inspectedExhibitId() { return state.current.inspected },
      get locked() { return state.current.locked },
      get exited() { return state.current.exited },
      rooms: layout.rooms.map(r => ({ id: r.id, kind: r.kind, bounds: r.bounds, entrance: r.entrance })),
      exhibits: layout.exhibits.map(e => ({ id: e.id, type: e.type, roomId: e.roomId, position: e.position, yaw: e.yaw })),
      stats: () => api.current?.getRenderStats() ?? { drawCalls: 0, triangles: 0, geometries: 0, textures: 0 },
      teleport: (x, z, yaw) => api.current?.teleport(x, z, yaw),
      returnToAtrium: () => api.current?.returnToAtrium(),
    }
    window.__museumDebug = debug
    return () => { delete window.__museumDebug }
  }, [layout, profileId, quality])

  const onNearest = useCallback((id: string | undefined) => { state.current.nearest = id; setNearest(id) }, [])
  const onInspect = useCallback((id: string) => { state.current.inspected = id; setInspected(id) }, [])
  const onLock = useCallback((value: boolean) => { state.current.locked = value; setLocked(value) }, [])
  const onExit = useCallback(() => { state.current.exited += 1 }, [])
  const onReady = useCallback((value: MuseumSceneApi) => { api.current = value }, [])

  const nearestExhibit = layout.exhibits.find(e => e.id === nearest)
  return (
    <>
      <MuseumScene
        layout={layout}
        labels={harnessLabel}
        emptyRoomLabel={harnessEmptyRoom}
        quality={quality}
        onInspect={onInspect}
        onExit={onExit}
        onNearestExhibitChange={onNearest}
        onPointerLockChange={onLock}
        onReady={onReady}
      />
      <div style={hudStyle} data-testid="harness-hud">
        <div>{locked ? 'Mouse look on · Esc releases' : 'Click the scene to look around'} · WASD / arrows move · Shift sprint · Home or R: back to atrium</div>
        {nearestExhibit && <div data-testid="harness-hint">[E] {harnessLabel(nearestExhibit).title}</div>}
        {inspected && <div data-testid="harness-inspected">Inspect: {inspected}</div>}
      </div>
    </>
  )
}
