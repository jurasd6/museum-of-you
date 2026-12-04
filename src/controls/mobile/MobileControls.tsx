import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Eye, Map as MapIcon, Menu } from 'lucide-react'
import type { MovementInput } from '../../core/contracts'
import type { Locale } from '../../localization'
import { useAppStore } from '../../app/store'
import {
  DEFAULT_JOYSTICK_RADIUS,
  ZERO_MOVEMENT_INPUT,
  createInitialGestureState,
  hasActivePointers,
  mobileGestureReducer,
  selectMovementInput,
  type MobileGestureAction,
  type MobileGestureConfig,
  type MobileGestureState,
} from './gestureLogic'
import { MOBILE_CONTROLS_LABELS, type MobileControlsLabels } from './labels'

export interface MobileControlsProps {
  onInput: (input: MovementInput) => void
  sensitivity?: number
  onInteract?: () => void
  onMap?: () => void
  onMenu?: () => void
  interactAvailable?: boolean
  interactLabel?: string
  roomLabel?: string
  enableSprint?: boolean
  locale?: Locale
  labels?: Partial<MobileControlsLabels>
  className?: string
}

interface JoystickVisualState {
  readonly active: boolean
  readonly originLocalX: number | null
  readonly originLocalY: number | null
  readonly thumbDx: number
  readonly thumbDy: number
  readonly sprint: boolean
}

const IDLE_VISUAL: JoystickVisualState = {
  active: false,
  originLocalX: null,
  originLocalY: null,
  thumbDx: 0,
  thumbDy: 0,
  sprint: false,
}

const JOYSTICK_DIAMETER = DEFAULT_JOYSTICK_RADIUS * 2

export function MobileControls({
  onInput,
  sensitivity = 1,
  onInteract,
  onMap,
  onMenu,
  interactAvailable = false,
  interactLabel,
  roomLabel,
  enableSprint = true,
  locale: localeProp,
  labels: labelOverrides,
  className = '',
}: MobileControlsProps) {
  const storeLocale = useAppStore(state => state.locale)
  const locale = localeProp ?? storeLocale
  const labels = { ...MOBILE_CONTROLS_LABELS[locale], ...labelOverrides }

  const leftZoneRef = useRef<HTMLDivElement>(null)
  const gestureRef = useRef<MobileGestureState>(createInitialGestureState())
  const onInputRef = useRef(onInput)
  onInputRef.current = onInput

  const configRef = useRef<MobileGestureConfig>({})
  configRef.current = {
    joystickRadius: DEFAULT_JOYSTICK_RADIUS,
    sensitivity,
    enableSprint,
  }

  const [joystickVisual, setJoystickVisual] = useState<JoystickVisualState>(IDLE_VISUAL)

  const syncVisualFromState = useCallback((next: MobileGestureState) => {
    if (next.joystick.pointerId === null) {
      setJoystickVisual(IDLE_VISUAL)
      return
    }
    const rect = leftZoneRef.current?.getBoundingClientRect()
    const originLocalX = rect ? next.joystick.originX - rect.left : null
    const originLocalY = rect ? next.joystick.originY - rect.top : null
    setJoystickVisual({
      active: true,
      originLocalX,
      originLocalY,
      thumbDx: next.joystick.thumbDx,
      thumbDy: next.joystick.thumbDy,
      sprint: next.joystick.sprint,
    })
  }, [])

  const applyAndEmit = useCallback(
    (action: MobileGestureAction, forceEmit = false) => {
      const prev = gestureRef.current
      const next = mobileGestureReducer(prev, action, configRef.current)
      const input = selectMovementInput(next)
      const consumed = mobileGestureReducer(next, { type: 'consume_transient' }, configRef.current)
      gestureRef.current = consumed

      syncVisualFromState(consumed)

      const changed =
        forceEmit ||
        prev.joystick.forward !== next.joystick.forward ||
        prev.joystick.strafe !== next.joystick.strafe ||
        prev.joystick.sprint !== next.joystick.sprint ||
        next.look.deltaYaw !== 0 ||
        next.look.deltaPitch !== 0 ||
        next.interactPending

      if (changed) {
        onInputRef.current(input)
      }
    },
    [syncVisualFromState],
  )

  const cancelAllPointers = useCallback(() => {
    const current = gestureRef.current
    if (
      hasActivePointers(current) ||
      current.joystick.forward !== 0 ||
      current.joystick.strafe !== 0 ||
      current.interactPending
    ) {
      gestureRef.current = mobileGestureReducer(current, { type: 'cancel_all' }, configRef.current)
      setJoystickVisual(IDLE_VISUAL)
      onInputRef.current(ZERO_MOVEMENT_INPUT)
    }
  }, [])

  useEffect(() => {
    const handleBlur = () => cancelAllPointers()
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        cancelAllPointers()
      }
    }

    window.addEventListener('blur', handleBlur)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      window.removeEventListener('blur', handleBlur)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      cancelAllPointers()
    }
  }, [cancelAllPointers])

  const getViewportWidth = () =>
    typeof window !== 'undefined' && window.innerWidth > 0 ? window.innerWidth : 390

  const handleZonePointerDown =
    (zone: 'joystick' | 'look') => (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      try {
        e.currentTarget.setPointerCapture?.(e.pointerId)
      } catch {
        // Ignore capture errors in synthetic test environments
      }
      applyAndEmit({
        type: 'pointer_down',
        pointerId: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        viewportWidth: getViewportWidth(),
        zone,
      })
    }

  const handleZonePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    applyAndEmit({
      type: 'pointer_move',
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
    })
  }

  const handleZonePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // Ignore release errors
    }
    applyAndEmit({
      type: 'pointer_up',
      pointerId: e.pointerId,
    })
  }

  const handleZonePointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    applyAndEmit(
      {
        type: 'pointer_cancel',
        pointerId: e.pointerId,
      },
      true,
    )
  }

  const handleInteractClick = () => {
    applyAndEmit({ type: 'trigger_interact' }, true)
    onInteract?.()
  }

  const stopZonePointerPropagation = (e: ReactPointerEvent<HTMLElement>) => {
    e.stopPropagation()
  }

  const joystickBaseStyle =
    joystickVisual.active &&
    joystickVisual.originLocalX !== null &&
    joystickVisual.originLocalY !== null
      ? {
          width: `${JOYSTICK_DIAMETER}px`,
          height: `${JOYSTICK_DIAMETER}px`,
          left: `${joystickVisual.originLocalX - DEFAULT_JOYSTICK_RADIUS}px`,
          top: `${joystickVisual.originLocalY - DEFAULT_JOYSTICK_RADIUS}px`,
        }
      : {
          width: `${JOYSTICK_DIAMETER}px`,
          height: `${JOYSTICK_DIAMETER}px`,
        }

  return (
    <div
      role="region"
      aria-label={labels.region}
      data-testid="mobile-controls"
      className={`pointer-events-none fixed inset-0 z-20 select-none ${className}`}
    >
      {/* Left half: virtual joystick gesture zone */}
      <div
        ref={leftZoneRef}
        data-testid="mobile-joystick-zone"
        aria-label={labels.joystick}
        onPointerDown={handleZonePointerDown('joystick')}
        onPointerMove={handleZonePointerMove}
        onPointerUp={handleZonePointerUp}
        onPointerCancel={handleZonePointerCancel}
        onLostPointerCapture={handleZonePointerCancel}
        className="pointer-events-auto absolute inset-y-0 left-0 w-1/2 touch-none"
      >
        <div
          data-testid="mobile-joystick"
          aria-hidden="true"
          style={joystickBaseStyle}
          className={`pointer-events-none absolute flex items-center justify-center rounded-full border border-[rgba(247,246,242,0.28)] bg-[rgba(20,20,19,0.42)] backdrop-blur-xs ${
            joystickVisual.active ? '' : 'bottom-7 left-6'
          } ${joystickVisual.sprint ? 'ring-1 ring-[var(--color-accent-warm)]' : ''}`}
        >
          <div
            data-testid="mobile-joystick-thumb"
            style={{
              transform: `translate3d(${joystickVisual.thumbDx}px, ${joystickVisual.thumbDy}px, 0)`,
            }}
            className="h-10 w-10 rounded-full border border-[var(--color-hud-border)] bg-[rgba(247,246,242,0.82)] shadow-[var(--shadow-hud)]"
          />
        </div>
      </div>

      {/* Right half: camera look gesture zone */}
      <div
        data-testid="mobile-look-zone"
        aria-label={labels.lookArea}
        onPointerDown={handleZonePointerDown('look')}
        onPointerMove={handleZonePointerMove}
        onPointerUp={handleZonePointerUp}
        onPointerCancel={handleZonePointerCancel}
        onLostPointerCapture={handleZonePointerCancel}
        className="pointer-events-auto absolute inset-y-0 right-0 w-1/2 touch-none"
      />

      {/* Top HUD row: optional room badge + Map/Menu actions */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
        <div>
          {roomLabel && (
            <div
              data-testid="hud-room-label"
              className="rounded-[var(--radius-xs)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-2.5 py-1.5 text-xs font-medium tracking-wide text-[var(--color-hud-text-primary)] backdrop-blur-md"
            >
              {roomLabel}
            </div>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {onMap && (
            <button
              type="button"
              data-testid="mobile-map-button"
              aria-label={labels.map}
              onPointerDown={stopZonePointerPropagation}
              onClick={onMap}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3 text-xs font-medium text-[var(--color-hud-text-primary)] shadow-[var(--shadow-hud)] backdrop-blur-md active:bg-[var(--color-hud-bg-solid)]"
            >
              <MapIcon size={20} strokeWidth={1.5} aria-hidden="true" />
              <span>{labels.map}</span>
            </button>
          )}

          {onMenu && (
            <button
              type="button"
              data-testid="mobile-menu-button"
              aria-label={labels.menu}
              onPointerDown={stopZonePointerPropagation}
              onClick={onMenu}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-2.5 text-[var(--color-hud-text-primary)] shadow-[var(--shadow-hud)] backdrop-blur-md active:bg-[var(--color-hud-bg-solid)]"
            >
              <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom-right contextual interact button (E / Inspect) */}
      {interactAvailable && (
        <div className="pointer-events-auto absolute right-5 bottom-8 max-w-[calc(100vw-152px)]">
          <button
            type="button"
            data-testid="mobile-interact-button"
            aria-label={interactLabel ?? labels.interact}
            onPointerDown={stopZonePointerPropagation}
            onClick={handleInteractClick}
            className="inline-flex min-h-[44px] min-w-[44px] max-w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3.5 py-2 text-left text-sm leading-snug font-medium text-[var(--color-hud-text-primary)] shadow-[var(--shadow-hud)] backdrop-blur-md active:bg-[var(--color-hud-bg-solid)]"
          >
            <span className="font-mono-data shrink-0 rounded-[var(--radius-xs)] border border-[var(--color-hud-border)] px-1.5 py-0.5 text-xs text-[var(--color-hud-text-secondary)]">
              E
            </span>
            <Eye size={18} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
            <span>{interactLabel ?? labels.interact}</span>
          </button>
        </div>
      )}
    </div>
  )
}
