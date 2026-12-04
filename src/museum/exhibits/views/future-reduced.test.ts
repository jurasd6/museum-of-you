// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { futureRevealProgress } from '../../../accessibility/exhibitMotion'
import { prefersReducedMotion } from './shared'

afterEach(() => {
  vi.restoreAllMocks()
})

function mockPrefersReduce(matches: boolean): void {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: matches && query === '(prefers-reduced-motion: reduce)',
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

describe('F-09 FutureScenarioView — reducedMotion ∪ prefers-reduced-motion', () => {
  it('jak ScaleRoomView: prop false + OS reduce → reduced', () => {
    mockPrefersReduce(true)
    const propReduced = false
    const reduced = propReduced || prefersReducedMotion()
    expect(prefersReducedMotion()).toBe(true)
    expect(reduced).toBe(true)
    expect(futureRevealProgress(0, 1.2, { reducedMotion: reduced })).toBe(1)
  })

  it('prop true bez OS reduce → reduced', () => {
    mockPrefersReduce(false)
    const propReduced = true
    const reduced = propReduced || prefersReducedMotion()
    expect(prefersReducedMotion()).toBe(false)
    expect(reduced).toBe(true)
    expect(futureRevealProgress(0, 1.2, { reducedMotion: reduced })).toBe(1)
  })

  it('prop false i OS bez reduce → animacja (progress 0 na starcie)', () => {
    mockPrefersReduce(false)
    const propReduced = false
    const reduced = propReduced || prefersReducedMotion()
    expect(reduced).toBe(false)
    expect(futureRevealProgress(0, 1.2, { reducedMotion: reduced })).toBe(0)
  })
})
