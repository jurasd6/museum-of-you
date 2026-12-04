import { describe, expect, it } from 'vitest'
import { futureRevealProgress, scaleRevealAt } from './exhibitMotion'
import { SCALE_REVEAL_DURATION } from '../museum/exhibits/views/scale-reveal'

describe('exhibitMotion (E2-15 Scale / Future + reducedMotion)', () => {
  it('Scale Reveal przy reducedMotion skacze do finału (bez płynnej choreografii)', () => {
    const mid = scaleRevealAt(1, { reducedMotion: true })
    expect(mid.done).toBe(true)
    expect(mid.fov).toBe(64)

    const animated = scaleRevealAt(1, { reducedMotion: false })
    expect(animated.done).toBe(false)
    expect(animated.fov).toBeLessThan(64)

    const end = scaleRevealAt(SCALE_REVEAL_DURATION, { reducedMotion: false })
    expect(end.done).toBe(true)
  })

  it('Future reveal przy reducedMotion jest natychmiast gotowy', () => {
    expect(futureRevealProgress(0, 1.2, { reducedMotion: true })).toBe(1)
    expect(futureRevealProgress(0, 1.2, { reducedMotion: false })).toBe(0)
    expect(futureRevealProgress(1.2, 1.2, { reducedMotion: false })).toBe(1)
  })
})