import { describe, expect, it } from 'vitest'
import {
  DEFAULT_JOYSTICK_RADIUS,
  DEFAULT_MAX_PITCH,
  ZERO_MOVEMENT_INPUT,
  computeJoystickAxes,
  computeLookDelta,
  createInitialGestureState,
  mobileGestureReducer,
  selectMovementInput,
} from './gestureLogic'

describe('computeJoystickAxes', () => {
  it('utrzymuje zero wewnątrz martwej strefy', () => {
    const inside = computeJoystickAxes(4, -4) // dist ≈ 5.66 <= 48 * 0.15 (7.2)
    expect(inside.forward).toBe(0)
    expect(inside.strafe).toBe(0)
    expect(inside.sprint).toBe(false)

    const boundary = computeJoystickAxes(0, -DEFAULT_JOYSTICK_RADIUS * 0.15)
    expect(boundary.forward).toBe(0)
    expect(boundary.strafe).toBe(0)
    expect(boundary.sprint).toBe(false)
  })

  it('normalizuje osie do [-1, 1] i ogranicza przekątną do długości jednostkowej', () => {
    const up = computeJoystickAxes(0, -DEFAULT_JOYSTICK_RADIUS)
    expect(up.forward).toBeCloseTo(1, 6)
    expect(up.strafe).toBe(0)

    const down = computeJoystickAxes(0, DEFAULT_JOYSTICK_RADIUS * 3)
    expect(down.forward).toBeCloseTo(-1, 6)
    expect(down.strafe).toBe(0)

    const right = computeJoystickAxes(DEFAULT_JOYSTICK_RADIUS, 0)
    expect(right.strafe).toBeCloseTo(1, 6)
    expect(right.forward).toBe(0)

    const diag = computeJoystickAxes(100, -100)
    expect(diag.forward).toBeCloseTo(Math.SQRT1_2, 5)
    expect(diag.strafe).toBeCloseTo(Math.SQRT1_2, 5)
    expect(Math.hypot(diag.forward, diag.strafe)).toBeLessThanOrEqual(1 + 1e-9)
  })

  it('obsługuje opcjonalny sprint przy pełnym wychyleniu', () => {
    const half = computeJoystickAxes(0, -28)
    expect(half.forward).toBeGreaterThan(0)
    expect(half.forward).toBeLessThan(0.9)
    expect(half.sprint).toBe(false)

    const fullWithSprint = computeJoystickAxes(0, -DEFAULT_JOYSTICK_RADIUS, { enableSprint: true })
    expect(fullWithSprint.sprint).toBe(true)

    const fullNoSprint = computeJoystickAxes(0, -DEFAULT_JOYSTICK_RADIUS, { enableSprint: false })
    expect(fullNoSprint.sprint).toBe(false)
  })
})

describe('computeLookDelta', () => {
  it('skaluje obrót czułością i zamienia piksele na radiany', () => {
    const base = computeLookDelta(20, -10, 0, { sensitivity: 1 })
    const faster = computeLookDelta(20, -10, 0, { sensitivity: 2 })
    expect(base.lookYaw).toBeLessThan(0)
    expect(base.lookPitch).toBeGreaterThan(0)
    expect(faster.lookYaw).toBeCloseTo(base.lookYaw * 2, 8)
    expect(faster.lookPitch).toBeCloseTo(base.lookPitch * 2, 8)

    const zeroSens = computeLookDelta(50, 50, 0.2, { sensitivity: 0 })
    expect(zeroSens.lookYaw).toBe(0)
    expect(zeroSens.lookPitch).toBe(0)
    expect(zeroSens.nextPitch).toBe(0.2)
  })

  it('ogranicza pitch do [-maxPitch, maxPitch] przy pojedynczym i skumulowanym ruchu', () => {
    const hugeUp = computeLookDelta(0, -10_000, 0, { sensitivity: 2, maxPitch: DEFAULT_MAX_PITCH })
    expect(hugeUp.nextPitch).toBeCloseTo(DEFAULT_MAX_PITCH, 8)
    expect(hugeUp.lookPitch).toBeCloseTo(DEFAULT_MAX_PITCH, 8)

    const alreadyAtTop = computeLookDelta(10, -50, DEFAULT_MAX_PITCH, { maxPitch: DEFAULT_MAX_PITCH })
    expect(alreadyAtTop.lookPitch).toBe(0)
    expect(alreadyAtTop.nextPitch).toBeCloseTo(DEFAULT_MAX_PITCH, 8)
    expect(alreadyAtTop.lookYaw).not.toBe(0)

    const hugeDown = computeLookDelta(0, 10_000, 0, { maxPitch: DEFAULT_MAX_PITCH })
    expect(hugeDown.nextPitch).toBeCloseTo(-DEFAULT_MAX_PITCH, 8)
    expect(hugeDown.lookPitch).toBeCloseTo(-DEFAULT_MAX_PITCH, 8)
  })
})

describe('mobileGestureReducer', () => {
  it('obsługuje wielodotyk (2 pointery jednocześnie po pointerId)', () => {
    let state = createInitialGestureState()

    // Pointer 1 w lewej połowie (joystick)
    state = mobileGestureReducer(state, {
      type: 'pointer_down',
      pointerId: 101,
      x: 80,
      y: 700,
      viewportWidth: 390,
    })
    // Pointer 2 w prawej połowie (rozglądanie)
    state = mobileGestureReducer(state, {
      type: 'pointer_down',
      pointerId: 202,
      x: 300,
      y: 400,
      viewportWidth: 390,
    })
    // Trzeci pointer w lewej połowie jest ignorowany
    state = mobileGestureReducer(state, {
      type: 'pointer_down',
      pointerId: 303,
      x: 60,
      y: 650,
      viewportWidth: 390,
    })

    // Ruch obu pointerów naraz (nawet po przekroczeniu środka ekranu dla pointerId 101)
    state = mobileGestureReducer(state, { type: 'pointer_move', pointerId: 101, x: 80, y: 652 })
    state = mobileGestureReducer(state, { type: 'pointer_move', pointerId: 202, x: 340, y: 380 })
    state = mobileGestureReducer(state, { type: 'pointer_move', pointerId: 303, x: 10, y: 10 })

    const input = selectMovementInput(state)
    expect(input.forward).toBeCloseTo(1, 6)
    expect(input.strafe).toBe(0)
    expect(input.sprint).toBe(true)
    expect(input.lookYaw).toBeLessThan(0)
    expect(input.lookPitch).toBeGreaterThan(0)

    // Zwolnienie prawego pointera nie przerywa pracy joysticka
    state = mobileGestureReducer(state, { type: 'pointer_up', pointerId: 202 })
    expect(state.joystick.pointerId).toBe(101)
    expect(state.look.pointerId).toBeNull()
    expect(selectMovementInput(state).forward).toBeCloseTo(1, 6)
  })

  it('anuluje gest przy pointer_cancel oraz przy cancel_all (utrata fokusu)', () => {
    let state = createInitialGestureState()
    state = mobileGestureReducer(state, {
      type: 'pointer_down',
      pointerId: 1,
      x: 80,
      y: 700,
      viewportWidth: 390,
    })
    state = mobileGestureReducer(state, { type: 'pointer_move', pointerId: 1, x: 100, y: 660 })
    expect(selectMovementInput(state).forward).toBeGreaterThan(0)

    state = mobileGestureReducer(state, { type: 'pointer_cancel', pointerId: 1 })
    expect(selectMovementInput(state)).toEqual(ZERO_MOVEMENT_INPUT)

    state = mobileGestureReducer(state, {
      type: 'pointer_down',
      pointerId: 2,
      x: 80,
      y: 700,
      viewportWidth: 390,
    })
    state = mobileGestureReducer(state, { type: 'pointer_move', pointerId: 2, x: 80, y: 660 })
    state = mobileGestureReducer(state, {
      type: 'pointer_down',
      pointerId: 3,
      x: 280,
      y: 400,
      viewportWidth: 390,
    })
    state = mobileGestureReducer(state, { type: 'pointer_move', pointerId: 3, x: 300, y: 390 })
    state = mobileGestureReducer(state, { type: 'trigger_interact' })

    state = mobileGestureReducer(state, { type: 'cancel_all' })
    expect(selectMovementInput(state)).toEqual(ZERO_MOVEMENT_INPUT)
    expect(state.joystick.pointerId).toBeNull()
    expect(state.look.pointerId).toBeNull()
  })

  it('emituje pojedyncze zdarzenie interact i czyści je po consume_transient', () => {
    let state = createInitialGestureState()
    state = mobileGestureReducer(state, { type: 'trigger_interact' })
    expect(selectMovementInput(state).interact).toBe(true)

    state = mobileGestureReducer(state, { type: 'consume_transient' })
    expect(selectMovementInput(state).interact).toBe(false)
  })
})
