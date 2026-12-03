import type { MovementInput, XZ } from '../core/contracts'
import type { MuseumLayout } from '../core/schema'
import { PLAYER_RADIUS, isPositionFree, movePlayer } from '../museum/physics'

/** Wysokość oczu (art direction §3), bez kołysania kamery. */
export const EYE_HEIGHT = 1.65
export const WALK_SPEED = 2.2
export const SPRINT_SPEED = 4.2
/** Dłuższa klatka jest skracana (po karcie w tle nie „przeskakujemy” przez pół muzeum); movePlayer i tak sprawdza całą drogę. */
export const MAX_FRAME_SECONDS = 0.25
/** Limit pochylenia głowy (~80°). */
export const MAX_PITCH = 1.4

/**
 * Stan gracza. `yaw` w radianach: 0 = patrzy na północ (−Z), dodatni = obrót w lewo (jak `rotation.y` w Three).
 * `pitch` > 0 = patrzy w górę.
 */
export interface PlayerState {
  readonly x: number
  readonly z: number
  readonly yaw: number
  readonly pitch: number
}

export interface CameraSettings {
  readonly walkSpeed: number
  readonly sprintSpeed: number
  readonly radius: number
}
export const defaultCameraSettings: CameraSettings = { walkSpeed: WALK_SPEED, sprintSpeed: SPRINT_SPEED, radius: PLAYER_RADIUS }

export interface StepResult {
  readonly state: PlayerState
  /** Gracz utknął w przeszkodzie (zablokowany start) i wrócił do spawnu — D-020. */
  readonly reset: boolean
}

export const forwardVector = (yaw: number): XZ => [-Math.sin(yaw), -Math.cos(yaw)]
export const rightVector = (yaw: number): XZ => [Math.cos(yaw), -Math.sin(yaw)]
/** Kierunek (dx, dz) → yaw, dla którego `forwardVector` wskazuje ten kierunek. */
export const yawToward = (dx: number, dz: number): number => Math.atan2(-dx, -dz)

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const axis = (v: number) => (Number.isFinite(v) ? clamp(v, -1, 1) : 0)

export const eyePosition = (state: PlayerState): [number, number, number] => [state.x, EYE_HEIGHT, state.z]

/**
 * Stan startowy i punkt powrotu do atrium: layout.spawn, twarzą do środka modułu, w którym stoi spawn
 * (rzeźba/środek atrium); gdy stoi w jego środku — do najbliższych drzwi; bez drzwi: na północ.
 */
export function spawnState(layout: Pick<MuseumLayout, 'spawn' | 'doors' | 'modules'>): PlayerState {
  const [x, , z] = layout.spawn
  const home = layout.modules.find(m => x >= m.bounds.x && x < m.bounds.x + m.bounds.width && z >= m.bounds.z && z < m.bounds.z + m.bounds.depth)
  if (home) {
    const dx = home.bounds.x + home.bounds.width / 2 - x, dz = home.bounds.z + home.bounds.depth / 2 - z
    if (Math.hypot(dx, dz) > 1) return { x, z, yaw: yawToward(dx, dz), pitch: 0 }
  }
  let best: { d: number; yaw: number } | undefined
  for (const door of layout.doors) {
    const dx = door.bounds.x + door.bounds.width / 2 - x
    const dz = door.bounds.z + door.bounds.depth / 2 - z
    const d = Math.hypot(dx, dz)
    if (d > 1e-6 && (!best || d < best.d)) best = { d, yaw: yawToward(dx, dz) }
  }
  return { x, z, yaw: best?.yaw ?? 0, pitch: 0 }
}
/** Powrót do atrium = ponowne ustawienie w punkcie startowym. */
export const returnToAtrium = spawnState

/**
 * Jeden krok kontrolera: obrót, potem ruch w nowym kierunku (normalizacja przekątnej, sprint) przez `movePlayer`.
 * Czysta funkcja — bez WebGL i DOM. `spawn` to stan, do którego wracamy po zablokowanym starcie.
 */
export function stepPlayer(
  state: PlayerState,
  input: MovementInput,
  seconds: number,
  collision: MuseumLayout['collision'],
  spawn: PlayerState,
  settings: CameraSettings = defaultCameraSettings,
): StepResult {
  const dt = Number.isFinite(seconds) ? clamp(seconds, 0, MAX_FRAME_SECONDS) : 0
  const yaw = state.yaw + (Number.isFinite(input.lookYaw) ? input.lookYaw : 0)
  const pitch = clamp(state.pitch + (Number.isFinite(input.lookPitch) ? input.lookPitch : 0), -MAX_PITCH, MAX_PITCH)

  let forward = axis(input.forward)
  let strafe = axis(input.strafe)
  const length = Math.hypot(forward, strafe)
  if (length > 1) { forward /= length; strafe /= length }
  const speed = (input.sprint ? settings.sprintSpeed : settings.walkSpeed) * dt
  const f = forwardVector(yaw), r = rightVector(yaw)
  const delta: XZ = [(f[0] * forward + r[0] * strafe) * speed, (f[1] * forward + r[1] * strafe) * speed]

  const from: XZ = [state.x, state.z]
  const to = movePlayer(collision, from, delta, settings.radius)
  if (to[0] === from[0] && to[1] === from[1] && !isPositionFree(collision, from, settings.radius)) {
    return { state: { x: spawn.x, z: spawn.z, yaw: spawn.yaw, pitch: 0 }, reset: true }
  }
  return { state: { x: to[0], z: to[1], yaw, pitch }, reset: false }
}
