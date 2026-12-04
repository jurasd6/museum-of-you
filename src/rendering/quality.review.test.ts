import { expect, it } from 'vitest'
import { detectInputMode } from '../controls/mobile/inputMode'
import { detectTouchPrimary, resolveQuality } from './quality'

it.fails('R-02: quality auto i tryb sterowania używają tej samej definicji touch', () => {
  const hybrid = { coarsePointer: false, maxTouchPoints: 10 }
  // Sterowanie: fine pointer → desktop (E1-08 W4).
  expect(detectInputMode(hybrid)).toBe('desktop')
  // Obecne quality: maxTouchPoints > 0 → touch → auto=low — rozjazd z inputMode.
  expect(detectTouchPrimary({ maxTouchPoints: 10, matchMedia: () => ({ matches: false }) })).toBe(false)
  expect(resolveQuality('auto', { touch: false })).toBe('medium')
})

it('R-02: coarse pointer → touch → auto=low; fine → medium', () => {
  expect(detectInputMode({ coarsePointer: true, maxTouchPoints: 0 })).toBe('touch')
  expect(resolveQuality('auto', { touch: true })).toBe('low')
  expect(resolveQuality('auto', { touch: false })).toBe('medium')
  expect(resolveQuality('high', { touch: true })).toBe('high')
})
