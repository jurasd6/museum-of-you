import type { MuseumLayout } from '../core/schema'
import { PLINTH_HEIGHT } from '../rendering/sculpture'
import { EYE_HEIGHT, spawnState, yawToward, type PlayerState } from './index'

export const TOUCH_FOV = 76

/** Centruje pionowy kadr atrium na rzeźbie, zachowując pozycję spawnu i kolizje. */
export function touchSpawnState(layout: Pick<MuseumLayout, 'spawn' | 'doors' | 'modules' | 'sculpture'>): PlayerState {
  const state = spawnState(layout)
  const sculpture = layout.sculpture
  if (!sculpture) return state
  const dx = sculpture.position[0] - state.x
  const dz = sculpture.position[2] - state.z
  const distance = Math.hypot(dx, dz)
  if (distance < 1) return state
  const [, baseY] = sculpture.position
  const bottom = Math.atan2(baseY - EYE_HEIGHT, distance)
  const top = Math.atan2(baseY + PLINTH_HEIGHT + sculpture.height + 0.1 - EYE_HEIGHT, distance)
  return { ...state, yaw: yawToward(dx, dz), pitch: (bottom + top) / 2 }
}
