import { describe, expect, it } from 'vitest'
import { quickAnswersToProfile } from '../core/quick'
import { MVP_ROOMS } from '../museum/generator'
import { DEMO_PROFILE, exampleProfiles } from '../museum/generator/fixtures/profiles'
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

  it('E3-01: Quick i DEMO_PROFILE generują MVP_ROOMS (6 sal, w tym future i scale)', () => {
    const quick = buildMuseum(
      {
        age: 30,
        coffee: { value: 2, fromAge: 20 },
        sleep: { value: 7 },
        screen: { value: 4 },
        movement: { value: 1 },
        steps: { value: 8000 },
      },
      AS_OF,
    )
    const demo = buildMuseumFromProfile(DEMO_PROFILE.profile)
    for (const built of [quick, demo]) {
      expect(validateLayout(built.layout)).toEqual([])
      expect(built.layout.rooms.map(r => r.kind).sort()).toEqual([...MVP_ROOMS].sort())
      expect(built.layout.rooms).toHaveLength(6)
      expect(built.layout.exhibits.some(e => e.type === 'scale-room')).toBe(true)
      expect(built.layout.exhibits.some(e => e.type === 'future-scenario')).toBe(true)
    }
  })

  it.each(exampleProfiles.map(p => [p.id, p] as const))(
    'fikcyjny profil %s: validateLayout i determinizm (ten sam wynik 2×)',
    (_id, example) => {
      const a = buildMuseumFromProfile(example.profile)
      const b = buildMuseumFromProfile(example.profile)
      expect(validateLayout(a.layout)).toEqual([])
      expect(JSON.stringify(a.layout)).toBe(JSON.stringify(b.layout))
      expect(a.seed).toBe(b.seed)
      expect(a.layout.rooms).toHaveLength(6)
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