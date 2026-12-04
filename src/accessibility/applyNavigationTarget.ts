import type { NavigationTarget } from './navigation'

export interface NavigationSceneApi {
  getPlayer(): { readonly x: number; readonly z: number; readonly yaw: number }
  teleport(x: number, z: number, yaw?: number): void
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function shortestYawDelta(from: number, to: number): number {
  let delta = to - from
  while (delta > Math.PI) delta -= Math.PI * 2
  while (delta < -Math.PI) delta += Math.PI * 2
  return delta
}

export function applyNavigationTarget(
  scene: NavigationSceneApi | undefined,
  target: NavigationTarget,
  onArrive?: (roomId: string) => void,
): () => void {
  if (!scene) return () => {}

  const arrive = () => onArrive?.(target.roomId)
  const destX = target.position[0]
  const destZ = target.position[2]
  const destYaw = target.yaw

  if (target.transition === 'teleport' || target.durationMs <= 0) {
    scene.teleport(destX, destZ, destYaw)
    arrive()
    return () => {}
  }

  const from = scene.getPlayer()
  const yawDelta = shortestYawDelta(from.yaw, destYaw)
  const start = performance.now()
  const duration = target.durationMs
  let frame = 0

  const tick = (now: number) => {
    const raw = Math.min(1, (now - start) / duration)
    const eased = raw * (2 - raw)
    scene.teleport(lerp(from.x, destX, eased), lerp(from.z, destZ, eased), from.yaw + yawDelta * eased)
    if (raw < 1) frame = requestAnimationFrame(tick)
    else arrive()
  }

  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}
