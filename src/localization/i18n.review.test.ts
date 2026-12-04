import { expect, it } from 'vitest'
import { QUICK_ACTIVITIES } from '../core/quick'
import { dictionaries } from './index'

it('R-02: E2-11 pizza/km mają pełne klucze Quick i tabliczek EN/PL (W3 zamknięte E2-11b)', () => {
  for (const activity of ['pizza', 'km'] as const) {
    expect(QUICK_ACTIVITIES[activity]).toBeDefined()
    for (const key of [
      `quick.${activity}.label`,
      `quick.${activity}.unit`,
      `exhibit.object-wall.${activity}.total.title`,
      `exhibit.object-wall.${activity}.total.description`,
    ] as const) {
      expect(dictionaries.en, `missing en ${key}`).toHaveProperty(key)
      expect(dictionaries.pl, `missing pl ${key}`).toHaveProperty(key)
    }
  }
})
