// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react'
import type { MovementInput } from '../../core/contracts'
import { MobileControls } from './MobileControls'
import { detectInputMode, useInputMode } from './inputMode'

const originalMatchMedia = window.matchMedia

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  Object.defineProperty(window, 'matchMedia', { value: originalMatchMedia, writable: true, configurable: true })
})

function mockMatchMedia(initialCoarse: boolean) {
  let matches = initialCoarse
  const listeners = new Set<() => void>()
  const mql = {
    get matches() {
      return matches
    },
    media: '(pointer: coarse)',
    addEventListener: (_event: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_event: string, cb: () => void) => listeners.delete(cb),
    addListener: (cb: () => void) => listeners.add(cb),
    removeListener: (cb: () => void) => listeners.delete(cb),
    dispatchEvent: () => true,
    onchange: null,
  }
  Object.defineProperty(window, 'matchMedia', {
    value: () => mql as unknown as MediaQueryList,
    writable: true,
    configurable: true,
  })
  return {
    setCoarse(next: boolean) {
      matches = next
      for (const listener of listeners) listener()
    },
  }
}

describe('detectInputMode i useInputMode', () => {
  it('wykrywa touch tylko przy pointer: coarse; sam touchscreen (fine) zostaje desktop', () => {
    expect(detectInputMode({ coarsePointer: false, maxTouchPoints: 0 })).toBe('desktop')
    expect(detectInputMode({ coarsePointer: true, maxTouchPoints: 0 })).toBe('touch')
    expect(detectInputMode({ coarsePointer: false, maxTouchPoints: 5 })).toBe('desktop')
  })

  it('reaguje w hooku useInputMode() na zmianę media query (pointer: coarse)', () => {
    const media = mockMatchMedia(false)
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 0, configurable: true })

    const { result } = renderHook(() => useInputMode())
    expect(result.current).toBe('desktop')

    act(() => {
      media.setCoarse(true)
    })
    expect(result.current).toBe('touch')

    act(() => {
      media.setCoarse(false)
    })
    expect(result.current).toBe('desktop')
  })
})

describe('MobileControls', () => {
  it('obsługuje joystick, rozglądanie wielodotykowe, interakcję, mapę i anulowanie przy blur', () => {
    const inputs: MovementInput[] = []
    const onInteract = vi.fn()
    const onMap = vi.fn()

    render(
      createElement(MobileControls, {
        onInput: input => inputs.push(input),
        sensitivity: 1.5,
        onInteract,
        onMap,
        interactAvailable: true,
        locale: 'en',
      }),
    )

    const leftZone = screen.getByTestId('mobile-joystick-zone')
    const rightZone = screen.getByTestId('mobile-look-zone')

    // Dotyk joysticka i ruch w górę
    fireEvent.pointerDown(leftZone, { pointerId: 1, clientX: 80, clientY: 700, button: 0 })
    fireEvent.pointerMove(leftZone, { pointerId: 1, clientX: 80, clientY: 652 })

    const afterMove = inputs.at(-1)!
    expect(afterMove.forward).toBeCloseTo(1, 5)
    expect(afterMove.strafe).toBe(0)
    expect(afterMove.sprint).toBe(true)

    // Jednoczesne rozglądanie drugim palcem
    fireEvent.pointerDown(rightZone, { pointerId: 2, clientX: 280, clientY: 400, button: 0 })
    fireEvent.pointerMove(rightZone, { pointerId: 2, clientX: 320, clientY: 380 })

    const afterLook = inputs.at(-1)!
    expect(afterLook.forward).toBeCloseTo(1, 5)
    expect(afterLook.lookYaw).toBeLessThan(0)
    expect(afterLook.lookPitch).toBeGreaterThan(0)

    // Utrata fokusu zeruje aktywne wejście
    fireEvent(window, new Event('blur'))
    expect(inputs.at(-1)).toEqual({
      forward: 0,
      strafe: 0,
      lookYaw: 0,
      lookPitch: 0,
      sprint: false,
      interact: false,
    })

    // Przycisk interakcji emituje pojedyncze zdarzenie interact: true i woła onInteract
    fireEvent.click(screen.getByTestId('mobile-interact-button'))
    expect(onInteract).toHaveBeenCalledTimes(1)
    expect(inputs.at(-1)?.interact).toBe(true)

    // Kolejny ruch nie powtarza interact: true
    fireEvent.pointerDown(leftZone, { pointerId: 3, clientX: 80, clientY: 700, button: 0 })
    fireEvent.pointerMove(leftZone, { pointerId: 3, clientX: 80, clientY: 670 })
    expect(inputs.at(-1)?.interact).toBe(false)

    // Przycisk mapy
    fireEvent.click(screen.getByTestId('mobile-map-button'))
    expect(onMap).toHaveBeenCalledTimes(1)
  })

  it('ukrywa przycisk interakcji gdy interactAvailable=false', () => {
    render(
      createElement(MobileControls, {
        onInput: vi.fn(),
        interactAvailable: false,
      }),
    )

    expect(screen.queryByTestId('mobile-interact-button')).toBeNull()
  })
})
