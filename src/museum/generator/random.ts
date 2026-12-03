import type { ProfileInput } from '../../core/schema/profile'

export const GENERATOR_VERSION = 2

// Porządek kluczy jest niezależny od sposobu utworzenia obiektu.
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']'
  if (value !== null && typeof value === 'object') {
    const fields = Object.entries(value).filter(([, entry]) => entry !== undefined)
    fields.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    return '{' + fields.map(([k, v]) => JSON.stringify(k) + ':' + canonicalJson(v)).join(',') + '}'
  }
  return JSON.stringify(value)
}

export function seedFromProfile(profile: ProfileInput): number {
  const activities = [...profile.activities].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  const input = canonicalJson({
    ...profile, activities,
    ...(profile.interests !== undefined && { interests: [...profile.interests].sort() }),
  })
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i)
    hash = Math.imul(hash ^ (code & 255), 0x01000193)
    hash = Math.imul(hash ^ (code >>> 8), 0x01000193)
  }
  return hash >>> 0
}

export function createRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let bits = Math.imul(state ^ (state >>> 15), state | 1)
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61)
    return ((bits ^ (bits >>> 14)) >>> 0) / 0x100000000
  }
}
