import { expect, it } from 'vitest'
import { detectInputMode } from './inputMode'

it.fails('E1-08: ekran dotykowy z precyzyjnym wskaźnikiem zostaje w trybie desktop', () => {
  // Typowy laptop z panelem dotykowym: maxTouchPoints > 0, ale (pointer: fine).
  expect(detectInputMode({ coarsePointer: false, maxTouchPoints: 10 })).toBe('desktop')
})

it('E1-08: (pointer: coarse) włącza touch', () => {
  expect(detectInputMode({ coarsePointer: true, maxTouchPoints: 0 })).toBe('touch')
})
