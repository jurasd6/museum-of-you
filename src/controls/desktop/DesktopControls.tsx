import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { EYE_HEIGHT, spawnState, stepPlayer, type PlayerState } from '../../camera'
import type { MuseumLayout } from '../../core/schema'
import { nearestExhibit } from '../../museum/navigation'
import { usePlayerRef } from '../../rendering/player-context'
import { InputAccumulator } from './input'

export interface DesktopControlsProps {
  readonly layout: MuseumLayout
  readonly onInspect: (exhibitId: string) => void
  readonly onExit?: (() => void) | undefined
  readonly onNearestExhibitChange?: ((exhibitId: string | undefined) => void) | undefined
  readonly onPlayerChange?: ((state: PlayerState) => void) | undefined
  readonly onPointerLockChange?: ((locked: boolean) => void) | undefined
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

/** Odświeżanie `onPlayerChange` (s) — HUD i debug nie potrzebują 60 zdarzeń na sekundę. */
const PLAYER_CHANGE_INTERVAL = 0.1

/**
 * Kontroler desktop: WASD/↑↓ (←→ obracają), mysz z Pointer Lock, Shift = sprint, E = interakcja,
 * Esc zwalnia kursor (drugi Esc → `onExit`), Home/R = powrót do atrium. Ruch tylko przez `movePlayer`
 * z siatki `layout.collision`. Utrata fokusu zeruje wejście. Klawiatura działa też bez Pointer Lock.
 */
export function DesktopControls(props: DesktopControlsProps) {
  const { layout } = props
  const { camera, gl } = useThree()
  const player = usePlayerRef()
  const spawn = useMemo(() => spawnState(layout), [layout])
  const input = useMemo(() => new InputAccumulator(), [])
  const latest = useRef(props)
  latest.current = props
  const locked = useRef(false)
  const nearest = useRef<string | undefined>(undefined)
  const sinceReport = useRef(0)

  useLayoutEffect(() => {
    camera.rotation.order = 'YXZ'
    player.current = spawn
    nearest.current = undefined
    input.reset()
  }, [camera, player, spawn, input])

  useEffect(() => {
    const canvas = gl.domElement
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'Escape') {
        if (!locked.current) latest.current.onExit?.()
        return
      }
      input.keyDown(e.code, e.repeat)
    }
    const onKeyUp = (e: KeyboardEvent) => input.keyUp(e.code)
    const onMouseMove = (e: MouseEvent) => { if (locked.current) input.mouseMove(e.movementX, e.movementY) }
    const onLockChange = () => {
      const now = document.pointerLockElement === canvas
      if (now === locked.current) return
      locked.current = now
      if (!now) input.reset()
      latest.current.onPointerLockChange?.(now)
    }
    const onBlur = () => input.reset()
    const onVisibility = () => { if (document.hidden) input.reset() }
    const onClick = () => {
      if (locked.current || typeof canvas.requestPointerLock !== 'function') return
      try {
        const result = canvas.requestPointerLock() as unknown
        if (result instanceof Promise) result.catch(() => undefined)
      } catch { /* przeglądarka odmówiła — sterowanie klawiaturą działa dalej */ }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('pointerlockchange', onLockChange)
    canvas.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('pointerlockchange', onLockChange)
      canvas.removeEventListener('click', onClick)
      if (document.pointerLockElement === canvas) document.exitPointerLock()
    }
  }, [gl, input])

  useFrame((_, delta) => {
    const { movement, home } = input.sample(delta)
    const before = player.current
    const next = home ? spawn : stepPlayer(before, movement, delta, layout.collision, spawn).state
    player.current = next
    camera.position.set(next.x, EYE_HEIGHT, next.z)
    camera.rotation.set(next.pitch, next.yaw, 0, 'YXZ')

    const found = nearestExhibit(layout.exhibits, next)?.id
    if (found !== nearest.current) {
      nearest.current = found
      latest.current.onNearestExhibitChange?.(found)
    }
    if (movement.interact && found !== undefined) {
      latest.current.onInspect(found)
      if (document.pointerLockElement === gl.domElement) document.exitPointerLock()
    }
    sinceReport.current += delta
    const moved = next.x !== before.x || next.z !== before.z || next.yaw !== before.yaw || next.pitch !== before.pitch
    if (sinceReport.current >= PLAYER_CHANGE_INTERVAL && moved) {
      sinceReport.current = 0
      latest.current.onPlayerChange?.(next)
    }
  })

  return null
}
