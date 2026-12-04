// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createMovementInputRef, resetMovementInputRef } from './movementInputBridge'
import { ZERO_MOVEMENT_INPUT } from './gestureLogic'

describe('movementInputBridge', () => {
  it('tworzy ref z zerowym wejściem i resetuje do zera', () => {
    const ref = createMovementInputRef()
    expect(ref.current).toEqual(ZERO_MOVEMENT_INPUT)
    ref.current = { forward: 1, strafe: 0.5, lookYaw: 0.1, lookPitch: -0.05, sprint: true, interact: false }
    resetMovementInputRef(ref)
    expect(ref.current).toEqual(ZERO_MOVEMENT_INPUT)
  })
})