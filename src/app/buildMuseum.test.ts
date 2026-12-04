import { describe, expect, it } from 'vitest'
import { quickAnswersToProfile } from '../core/quick'
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { validateLayout } from '../museum/layout'
import { buildMuseum, buildMuseumFromProfile } from './buildMuseum'

const AS_OF = '2026-12-03'

describe('buildMuseum', () => {
  it('profil wyłącznie z pominiętymi odpowiedziami daje poprawny layout', () => {
    const built = buildMuseum({}, AS_OF)
    expect(validateLayout(built.layout)).toEqual([])
    expect(built.layout.rooms.some(r => r.kind === 'atrium')).toBe(true)
    expect(built.seed).toBeGreaterThan(0)
  })

  it.each(exampleProfiles.map(p => [p.id, p] as const))(
    'fikcyjny profil %s: validateLayout i determinizm (ten sam wynik 2×)',
    (_id, example) => {
      const a = buildMuseumFromProfile(example.profile)
      const b = buildMuseumFromProfile(example.profile)
      expect(validateLayout(a.layout)).toEqual([])
      expect(JSON.stringify(a.layout)).toBe(JSON.stringify(b.layout))
      expect(a.seed).toBe(b.seed)
    },
  )

  it('przy edycji zachowuje seed, gdy przekazany (D-012)', () => {
    const profile = quickAnswersToProfile({ coffee: { value: 2, fromAge: 20 } }, AS_OF)
    const first = buildMuseumFromProfile(profile)
    const revised = buildMuseumFromProfile(
      quickAnswersToProfile({ coffee: { value: 3, fromAge: 20 } }, AS_OF),
      first.seed,
    )
    expect(revised.seed).toBe(first.seed)
    expect(revised.layout.seed).toBe(first.seed)
  })
})