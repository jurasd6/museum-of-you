import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { EYE_HEIGHT, stepPlayer, type PlayerState } from '../../camera'
import { touchSpawnState } from '../../camera/touchSpawn'
import type { MuseumLayout } from '../../core/schema'
import { nearestExhibit } from '../../museum/navigation'
import { usePlayerRef } from '../../rendering/player-context'
import { ZERO_MOVEMENT_INPUT } from './gestureLogic'
import { resetMovementInputRef, type MovementInputRef } from './movementInputBridge'

export interface MobileSceneControlsProps {
  readonly layout: MuseumLayout
  readonly movement: MovementInputRef
  readonly onInspect: (exhibitId: string) => void
  readonly onNearestExhibitChange?: ((exhibitId: string | undefined) => void) | undefined
  readonly onPlayerChange?: ((state: PlayerState) => void) | undefined
  /** Nakładka HUD lub tryb bez ciągłego ruchu (np. reduced motion). */
  readonly paused?: boolean | undefined
}

const PLAYER_CHANGE_INTERVAL = 0.1
const ZERO = ZERO_MOVEMENT_INPUT

/**
 * Kontroler dotykowy w Canvas: czyta `MovementInput` z overlayu (`MobileControls`) i stosuje `stepPlayer`.
 */
export function MobileSceneControls(props: MobileSceneControlsProps) {
  const { layout, movement } = props
  const { camera } = useThree()
  const player = usePlayerRef()
  const spawn = useMemo(() => touchSpawnState(layout), [layout])
  const latest = useRef(props)
  latest.current = props
  const nearest = useRef<string | undefined>(undefined)
  const sinceReport = useRef(0)
  const reported = useRef<PlayerState | undefined>(undefined)

  useLayoutEffect(() => {
    camera.rotation.order = 'YXZ'
    player.current = spawn
    nearest.current = undefined
    reported.current = undefined
    resetMovementInputRef(movement)
  }, [camera, player, spawn, movement])

  useFrame((_, delta) => {
    if (latest.current.paused) {
      resetMovementInputRef(movement)
    }
    const sample = latest.current.paused ? ZERO : movement.current
    const next = stepPlayer(player.current, sample, delta, layout.collision, spawn).state
    player.current = next
    camera.position.set(next.x, EYE_HEIGHT, next.z)
    camera.rotation.set(next.pitch, next.yaw, 0, 'YXZ')

    const found = nearestExhibit(layout.exhibits, next)?.id
    if (found !== nearest.current) {
      nearest.current = found
      latest.current.onNearestExhibitChange?.(found)
    }
    if (sample.interact && found !== undefined && !latest.current.paused) {
      latest.current.onInspect(found)
      resetMovementInputRef(movement)
    }

    sinceReport.current += delta
    const last = reported.current
    const changed =
      !last || next.x !== last.x || next.z !== last.z || next.yaw !== last.yaw || next.pitch !== last.pitch
    if (sinceReport.current >= PLAYER_CHANGE_INTERVAL && changed) {
      sinceReport.current = 0
      reported.current = next
      latest.current.onPlayerChange?.(next)
    }
  }, -1)

  return null
}
