import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { EYE_HEIGHT, spawnState, stepPlayer, type PlayerState } from '../../camera'
import type { MuseumLayout } from '../../core/schema'
import { nearestExhibit } from '../../museum/navigation'
import { usePlayerRef } from '../../rendering/player-context'
import { InputAccumulator, MOUSE_SENSITIVITY } from './input'

export interface DesktopControlsProps {
  readonly layout: MuseumLayout
  readonly onInspect: (exhibitId: string) => void
  readonly onExit?: (() => void) | undefined
  readonly onNearestExhibitChange?: ((exhibitId: string | undefined) => void) | undefined
  readonly onPlayerChange?: ((state: PlayerState) => void) | undefined
  readonly onPointerLockChange?: ((locked: boolean) => void) | undefined
  /** Gdy aplikacja pokazuje nakładkę (menu, mapa, panel): wejście zerowane, ruch i E wstrzymane, kamera stoi. */
  readonly paused?: boolean | undefined
  /** Mnożnik czułości myszy z menu Esc (1 = domyślna). */
  readonly mouseSensitivity?: number | undefined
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
  const { layout, mouseSensitivity = 1 } = props
  const { camera, gl } = useThree()
  const player = usePlayerRef()
  const spawn = useMemo(() => spawnState(layout), [layout])
  const sens = Number.isFinite(mouseSensitivity) && mouseSensitivity > 0 ? mouseSensitivity : 1
  const input = useMemo(() => new InputAccumulator(MOUSE_SENSITIVITY * sens), [sens])
  const latest = useRef(props)
  latest.current = props
  const locked = useRef(false)
  const nearest = useRef<string | undefined>(undefined)
  const sinceReport = useRef(0)
  const reported = useRef<PlayerState | undefined>(undefined)

  useLayoutEffect(() => {
    camera.rotation.order = 'YXZ'
    player.current = spawn
    nearest.current = undefined
    reported.current = undefined
    input.reset()
  }, [camera, player, spawn, input])

  useEffect(() => {
    const canvas = gl.domElement
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return
      if (latest.current.paused) return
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
      if (latest.current.paused || locked.current || typeof canvas.requestPointerLock !== 'function') return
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
    if (latest.current.paused) input.reset()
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
    if (movement.interact && found !== undefined && !latest.current.paused) {
      latest.current.onInspect(found)
      if (document.pointerLockElement === gl.domElement) document.exitPointerLock()
    }
    sinceReport.current += delta
    // Raportujemy zmiany względem ostatniego raportu (także skok z mapy / teleport), nie względem poprzedniej klatki.
    const last = reported.current
    const changed = !last || next.x !== last.x || next.z !== last.z || next.yaw !== last.yaw || next.pitch !== last.pitch
    if (sinceReport.current >= PLAYER_CHANGE_INTERVAL && changed) {
      sinceReport.current = 0
      reported.current = next
      latest.current.onPlayerChange?.(next)
    }
  }, -1)

  return null
}
