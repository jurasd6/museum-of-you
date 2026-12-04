import type { MovementInput } from '../../core/contracts'

export const DEFAULT_JOYSTICK_RADIUS = 48
export const DEFAULT_DEADZONE = 0.15
export const DEFAULT_SPRINT_THRESHOLD = 0.92
export const DEFAULT_LOOK_RADIANS_PER_PX = 0.005
export const DEFAULT_MAX_PITCH = (80 * Math.PI) / 180
export const DEFAULT_SPLIT_RATIO = 0.5

export type GestureZone = 'joystick' | 'look'

export interface MobileGestureConfig {
  readonly joystickRadius?: number | undefined
  readonly deadzone?: number | undefined
  readonly sprintThreshold?: number | undefined
  readonly enableSprint?: boolean | undefined
  readonly sensitivity?: number | undefined
  readonly lookRadiansPerPx?: number | undefined
  readonly maxPitch?: number | undefined
  readonly splitRatio?: number | undefined
}

export interface JoystickState {
  readonly pointerId: number | null
  readonly originX: number
  readonly originY: number
  readonly currentX: number
  readonly currentY: number
  readonly thumbDx: number
  readonly thumbDy: number
  readonly forward: number
  readonly strafe: number
  readonly sprint: boolean
}

export interface LookState {
  readonly pointerId: number | null
  readonly lastX: number
  readonly lastY: number
  readonly deltaYaw: number
  readonly deltaPitch: number
  readonly pitch: number
}

export interface MobileGestureState {
  readonly joystick: JoystickState
  readonly look: LookState
  readonly interactPending: boolean
}

export type MobileGestureAction =
  | {
      readonly type: 'pointer_down'
      readonly pointerId: number
      readonly x: number
      readonly y: number
      readonly viewportWidth: number
      readonly zone?: GestureZone
    }
  | {
      readonly type: 'pointer_move'
      readonly pointerId: number
      readonly x: number
      readonly y: number
    }
  | {
      readonly type: 'pointer_up'
      readonly pointerId: number
    }
  | {
      readonly type: 'pointer_cancel'
      readonly pointerId: number
    }
  | {
      readonly type: 'trigger_interact'
    }
  | {
      readonly type: 'consume_transient'
    }
  | {
      readonly type: 'cancel_all'
    }
  | {
      readonly type: 'set_pitch'
      readonly pitch: number
    }

export const ZERO_MOVEMENT_INPUT: MovementInput = Object.freeze({
  forward: 0,
  strafe: 0,
  lookYaw: 0,
  lookPitch: 0,
  sprint: false,
  interact: false,
})

function cleanZero(n: number): number {
  return n === 0 ? 0 : n
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * Oblicza znormalizowane osie ruchu `forward`/`strafe` w [-1, 1], opcjonalny sprint
 * oraz pozycję wizualnego uchwytu joysticka na podstawie wychylenia (dx, dy) w pikselach.
 */
export function computeJoystickAxes(
  dx: number,
  dy: number,
  options: {
    readonly maxRadius?: number | undefined
    readonly deadzone?: number | undefined
    readonly sprintThreshold?: number | undefined
    readonly enableSprint?: boolean | undefined
  } = {},
): {
  readonly forward: number
  readonly strafe: number
  readonly sprint: boolean
  readonly thumbDx: number
  readonly thumbDy: number
} {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) {
    return { forward: 0, strafe: 0, sprint: false, thumbDx: 0, thumbDy: 0 }
  }

  const maxRadius = options.maxRadius ?? DEFAULT_JOYSTICK_RADIUS
  if (!Number.isFinite(maxRadius) || maxRadius <= 0) {
    return { forward: 0, strafe: 0, sprint: false, thumbDx: 0, thumbDy: 0 }
  }

  const deadzone = clamp(options.deadzone ?? DEFAULT_DEADZONE, 0, 0.99)
  const sprintThreshold = clamp(options.sprintThreshold ?? DEFAULT_SPRINT_THRESHOLD, 0, 1)
  const enableSprint = options.enableSprint ?? true

  const dist = Math.hypot(dx, dy)
  if (dist === 0) {
    return { forward: 0, strafe: 0, sprint: false, thumbDx: 0, thumbDy: 0 }
  }

  const thumbScale = dist > maxRadius ? maxRadius / dist : 1
  const thumbDx = cleanZero(dx * thumbScale)
  const thumbDy = cleanZero(dy * thumbScale)

  const deadzonePx = maxRadius * deadzone
  if (dist <= deadzonePx) {
    return { forward: 0, strafe: 0, sprint: false, thumbDx, thumbDy }
  }

  const magnitude = Math.min(1, (dist - deadzonePx) / (maxRadius - deadzonePx))
  const ux = dx / dist
  const uy = dy / dist

  const strafe = cleanZero(clamp(ux * magnitude, -1, 1))
  const forward = cleanZero(clamp(-uy * magnitude, -1, 1))
  const sprint = enableSprint && magnitude >= sprintThreshold

  return { forward, strafe, sprint, thumbDx, thumbDy }
}

/**
 * Zamienia przesunięcie palca (deltaX, deltaY w px) na przyrosty kąta w radianach
 * z uwzględnieniem czułości i ograniczenia pitch do [-maxPitch, maxPitch].
 */
export function computeLookDelta(
  deltaX: number,
  deltaY: number,
  currentPitch: number,
  options: {
    readonly sensitivity?: number | undefined
    readonly lookRadiansPerPx?: number | undefined
    readonly maxPitch?: number | undefined
  } = {},
): {
  readonly lookYaw: number
  readonly lookPitch: number
  readonly nextPitch: number
} {
  const maxPitch = Math.abs(options.maxPitch ?? DEFAULT_MAX_PITCH)
  const safePitch = Number.isFinite(currentPitch) ? clamp(currentPitch, -maxPitch, maxPitch) : 0

  if (!Number.isFinite(deltaX) || !Number.isFinite(deltaY)) {
    return { lookYaw: 0, lookPitch: 0, nextPitch: safePitch }
  }

  const sensitivity =
    options.sensitivity !== undefined && Number.isFinite(options.sensitivity)
      ? Math.max(0, options.sensitivity)
      : 1
  const radPerPx =
    options.lookRadiansPerPx !== undefined && Number.isFinite(options.lookRadiansPerPx)
      ? Math.max(0, options.lookRadiansPerPx)
      : DEFAULT_LOOK_RADIANS_PER_PX

  const scale = radPerPx * sensitivity
  const lookYaw = cleanZero(-deltaX * scale)
  const rawDeltaPitch = -deltaY * scale
  const nextPitch = cleanZero(clamp(safePitch + rawDeltaPitch, -maxPitch, maxPitch))
  const lookPitch = cleanZero(nextPitch - safePitch)

  return { lookYaw, lookPitch, nextPitch }
}

const IDLE_JOYSTICK: JoystickState = {
  pointerId: null,
  originX: 0,
  originY: 0,
  currentX: 0,
  currentY: 0,
  thumbDx: 0,
  thumbDy: 0,
  forward: 0,
  strafe: 0,
  sprint: false,
}

export function createInitialGestureState(initialPitch = 0, maxPitch = DEFAULT_MAX_PITCH): MobileGestureState {
  const safeMax = Math.abs(maxPitch)
  const pitch = Number.isFinite(initialPitch) ? cleanZero(clamp(initialPitch, -safeMax, safeMax)) : 0
  return {
    joystick: IDLE_JOYSTICK,
    look: {
      pointerId: null,
      lastX: 0,
      lastY: 0,
      deltaYaw: 0,
      deltaPitch: 0,
      pitch,
    },
    interactPending: false,
  }
}

export function resolvePointerZone(
  x: number,
  viewportWidth: number,
  splitRatio = DEFAULT_SPLIT_RATIO,
): GestureZone {
  if (!Number.isFinite(x) || !Number.isFinite(viewportWidth) || viewportWidth <= 0) {
    return 'joystick'
  }
  return x < viewportWidth * splitRatio ? 'joystick' : 'look'
}

export function mobileGestureReducer(
  state: MobileGestureState,
  action: MobileGestureAction,
  config: MobileGestureConfig = {},
): MobileGestureState {
  const maxPitch = Math.abs(config.maxPitch ?? DEFAULT_MAX_PITCH)
  const splitRatio = clamp(config.splitRatio ?? DEFAULT_SPLIT_RATIO, 0.1, 0.9)

  switch (action.type) {
    case 'pointer_down': {
      if (!Number.isFinite(action.x) || !Number.isFinite(action.y)) return state
      const zone = action.zone ?? resolvePointerZone(action.x, action.viewportWidth, splitRatio)
      if (zone === 'joystick') {
        if (state.joystick.pointerId !== null) return state
        return {
          ...state,
          joystick: {
            pointerId: action.pointerId,
            originX: action.x,
            originY: action.y,
            currentX: action.x,
            currentY: action.y,
            thumbDx: 0,
            thumbDy: 0,
            forward: 0,
            strafe: 0,
            sprint: false,
          },
        }
      }
      if (state.look.pointerId !== null) return state
      return {
        ...state,
        look: {
          ...state.look,
          pointerId: action.pointerId,
          lastX: action.x,
          lastY: action.y,
        },
      }
    }

    case 'pointer_move': {
      if (!Number.isFinite(action.x) || !Number.isFinite(action.y)) return state

      if (state.joystick.pointerId === action.pointerId) {
        const dx = action.x - state.joystick.originX
        const dy = action.y - state.joystick.originY
        const axes = computeJoystickAxes(dx, dy, {
          maxRadius: config.joystickRadius,
          deadzone: config.deadzone,
          sprintThreshold: config.sprintThreshold,
          enableSprint: config.enableSprint,
        })
        return {
          ...state,
          joystick: {
            ...state.joystick,
            currentX: action.x,
            currentY: action.y,
            thumbDx: axes.thumbDx,
            thumbDy: axes.thumbDy,
            forward: axes.forward,
            strafe: axes.strafe,
            sprint: axes.sprint,
          },
        }
      }

      if (state.look.pointerId === action.pointerId) {
        const deltaX = action.x - state.look.lastX
        const deltaY = action.y - state.look.lastY
        const look = computeLookDelta(deltaX, deltaY, state.look.pitch, {
          sensitivity: config.sensitivity,
          lookRadiansPerPx: config.lookRadiansPerPx,
          maxPitch,
        })
        return {
          ...state,
          look: {
            ...state.look,
            lastX: action.x,
            lastY: action.y,
            deltaYaw: cleanZero(state.look.deltaYaw + look.lookYaw),
            deltaPitch: cleanZero(state.look.deltaPitch + look.lookPitch),
            pitch: look.nextPitch,
          },
        }
      }

      return state
    }

    case 'pointer_up':
    case 'pointer_cancel': {
      let next = state
      if (state.joystick.pointerId === action.pointerId) {
        next = { ...next, joystick: IDLE_JOYSTICK }
      }
      if (next.look.pointerId === action.pointerId) {
        next = {
          ...next,
          look: {
            ...next.look,
            pointerId: null,
            deltaYaw: 0,
            deltaPitch: 0,
          },
        }
      }
      return next
    }

    case 'trigger_interact': {
      return { ...state, interactPending: true }
    }

    case 'consume_transient': {
      if (state.look.deltaYaw === 0 && state.look.deltaPitch === 0 && !state.interactPending) {
        return state
      }
      return {
        ...state,
        look: {
          ...state.look,
          deltaYaw: 0,
          deltaPitch: 0,
        },
        interactPending: false,
      }
    }

    case 'cancel_all': {
      return {
        joystick: IDLE_JOYSTICK,
        look: {
          ...state.look,
          pointerId: null,
          deltaYaw: 0,
          deltaPitch: 0,
        },
        interactPending: false,
      }
    }

    case 'set_pitch': {
      const pitch = Number.isFinite(action.pitch) ? cleanZero(clamp(action.pitch, -maxPitch, maxPitch)) : 0
      return {
        ...state,
        look: {
          ...state.look,
          pitch,
        },
      }
    }
  }
}

export function selectMovementInput(state: MobileGestureState): MovementInput {
  return {
    forward: state.joystick.forward,
    strafe: state.joystick.strafe,
    lookYaw: state.look.deltaYaw,
    lookPitch: state.look.deltaPitch,
    sprint: state.joystick.sprint,
    interact: state.interactPending,
  }
}

export function hasActivePointers(state: MobileGestureState): boolean {
  return state.joystick.pointerId !== null || state.look.pointerId !== null
}
