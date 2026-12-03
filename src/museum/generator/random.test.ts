import { describe, expect, it } from 'vitest'
import type { ProfileInput } from '../../core/schema/profile'
import { createRandom, seedFromProfile } from './random'

describe('generator v1', () => {
  it('zachowuje wektor Mulberry32 i odrębny stan każdej instancji', () => {
    const next = createRandom(1)
    const other = createRandom(1)
    const words = [2693262067, 11749833, 2265367787, 4213581821]
    for (const word of words) {
      expect(next() * 2 ** 32).toBe(word)
      expect(other() * 2 ** 32).toBe(word)
    }
    expect(createRandom(0)()).not.toBe(createRandom(1)())
  })
  it('hashuje kanoniczne odpowiedzi, niezależnie od kolejności kluczy', () => {
    const input: ProfileInput = { schemaVersion: 1, asOf: '2026-01-01', age: 25, activities: [] }
    expect(seedFromProfile(input)).toBe(3805507353)
    expect(seedFromProfile({ activities: [], asOf: input.asOf, age: 25, schemaVersion: 1 })).toBe(seedFromProfile(input))
    expect(seedFromProfile({ ...input, age: 26 })).not.toBe(seedFromProfile(input))
  })
})
