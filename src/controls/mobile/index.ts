export {
  DEFAULT_DEADZONE,
  DEFAULT_JOYSTICK_RADIUS,
  DEFAULT_LOOK_RADIANS_PER_PX,
  DEFAULT_MAX_PITCH,
  DEFAULT_SPLIT_RATIO,
  DEFAULT_SPRINT_THRESHOLD,
  ZERO_MOVEMENT_INPUT,
  computeJoystickAxes,
  computeLookDelta,
  createInitialGestureState,
  hasActivePointers,
  mobileGestureReducer,
  resolvePointerZone,
  selectMovementInput,
  type GestureZone,
  type JoystickState,
  type LookState,
  type MobileGestureAction,
  type MobileGestureConfig,
  type MobileGestureState,
} from './gestureLogic'
export { detectInputMode, useInputMode, type InputEnvironment, type InputMode } from './inputMode'
export { MOBILE_CONTROLS_LABELS, type MobileControlsLabels } from './labels'
export { MobileControls, type MobileControlsProps } from './MobileControls'
export { MobileSceneControls, type MobileSceneControlsProps } from './MobileSceneControls'
export {
  createMovementInputRef,
  resetMovementInputRef,
  type MovementInputRef,
} from './movementInputBridge'
