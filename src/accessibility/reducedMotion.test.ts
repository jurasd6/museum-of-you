// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { calculateStatistics } from '../statistics'
import { SLICE_ROOMS, generateLayout, makeConfig, seedFromProfile } from '../museum/generator'
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { prefersReducedMotion, useReducedMotion } from './reducedMotion'
import { useAccessibleTour } from './useAccessibleTour'

const originalMatchMedia = window.matchMedia

afterEach(() => {
  vi.restoreAllMocks()
  Object.defineProperty(window, 'matchMedia', { value: originalMatchMedia, writable: true, configurable: true })
})

function mockReducedMedia(initial: boolean) {
  let matches = initial
  const listeners = new Set<() => void>()
  const mql = {
    get matches() {
      return matches
    },
    media: '(prefers-reduced-motion: reduce)',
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
    setReduced(next: boolean) {
      matches = next
      for (const listener of listeners) listener()
    },
  }
}

describe('prefersReducedMotion i useAccessibleTour', () => {
  it('wykrywa i śledzi prefers-reduced-motion oraz szanuje jawne nadpisanie', () => {
    expect(prefersReducedMotion({ reducedMotion: true })).toBe(true)
    expect(prefersReducedMotion({ reducedMotion: false })).toBe(false)

    const media = mockReducedMedia(false)
    const { result } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(false)

    act(() => {
      media.setReduced(true)
    })
    expect(result.current).toBe(true)
  })

  it('prowadzi zwiedzanie klawiaturą i emituje teleport przy reducedMotion', () => {
    mockReducedMedia(true)
    const fixture = exampleProfiles[0]!
    const stats = calculateStatistics(fixture.profile)
    const layout = generateLayout(makeConfig(stats, seedFromProfile(fixture.profile), [...SLICE_ROOMS]))
    const onNavigate = vi.fn()

    const { result } = renderHook(() => useAccessibleTour(layout, { onNavigate }))
    expect(result.current.reducedMotion).toBe(true)
    expect(result.current.activeIndex).toBe(0)
    expect(result.current.stops.length).toBeGreaterThan(0)

    const preventDefault = vi.fn()
    act(() => {
      result.current.handleKeyDown({ key: 'Tab', shiftKey: false, preventDefault })
    })
    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(result.current.activeIndex).toBe(1)
    expect(onNavigate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        kind: 'exhibit',
        transition: 'teleport',
        durationMs: 0,
      }),
    )

    act(() => {
      result.current.goToRoom('habits')
    })
    expect(onNavigate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        kind: 'room',
        roomId: 'habits',
        transition: 'teleport',
        durationMs: 0,
      }),
    )
  })
})
