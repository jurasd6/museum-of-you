import type { MovementInput } from '../../core/contracts'
import { ZERO_MOVEMENT_INPUT } from './gestureLogic'

/** Współdzielony bufor wejścia między overlay DOM (`MobileControls`) a sceną R3F. */
export interface MovementInputRef {
  current: MovementInput
}

export function createMovementInputRef(): MovementInputRef {
  return { current: { ...ZERO_MOVEMENT_INPUT } }
}

export function resetMovementInputRef(ref: MovementInputRef): void {
  ref.current = { ...ZERO_MOVEMENT_INPUT }
}