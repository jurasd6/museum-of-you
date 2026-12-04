import { describe, expect, it } from 'vitest'
import {
  MVP_ROOMS,
  buildMvpInputs,
  generateLayout,
  makeConfig,
  seedFromProfile,
} from '../../museum/generator'
import { exampleProfiles } from '../../museum/generator/fixtures/profiles'
import { calculateStatistics } from '../../statistics'
import {
  buildAtriumSignposts,
  buildAtriumTitlePose,
  buildAtriumWallMapPose,
  museumSymbolParams,
} from './atriumSignage'
import { pickAtriumTopStats } from './atriumTopStats'

describe('E3-02 atrium signage', () => {
  const profile = exampleProfiles[0]!.profile
  const statistics = calculateStatistics(profile)
  const seed = seedFromProfile(profile)
  const layout = generateLayout({
    ...makeConfig(statistics, seed, [...MVP_ROOMS]),
    mvp: buildMvpInputs(profile, statistics, seed),
  })

  it('builds signposts from layout rooms/doors (not a hard-coded gallery list)', () => {
    const signs = buildAtriumSignposts(layout)
    const expected = layout.rooms.filter(r => r.kind !== 'atrium').map(r => r.id).sort()
    expect(signs.map(s => s.roomId).sort()).toEqual(expected)
    expect(signs.some(s => s.roomKind === 'future' || s.roomKind === 'scale')).toBe(true)
    expect(signs.length).toBeGreaterThanOrEqual(3)
    for (const sign of signs) {
      expect(sign.position[1]).toBeCloseTo(3.55, 5)
      expect(['N', 'E', 'S', 'W']).toContain(sign.facing)
    }
  })

  it('places only the title plate and wall map as standing panels in the atrium (E3-15)', () => {
    expect(buildAtriumTitlePose(layout)).not.toBeNull()
    expect(buildAtriumWallMapPose(layout)).not.toBeNull()
  })

  it('E3-15: highlights and directions stay as text data for the catalog, not as 3D boards', () => {
    const tops = pickAtriumTopStats(statistics, 3)
    expect(tops.length).toBeGreaterThan(0)
    const signs = buildAtriumSignposts(layout)
    expect(signs.length).toBeGreaterThanOrEqual(3)
    for (const sign of signs) expect(sign.facing).toMatch(/^[NESW]$/)
  })

  it('E3-15: wall panels face the visitor and leave every door opening clear', () => {
    for (const ex of exampleProfiles) {
      const p = ex.profile
      const st = calculateStatistics(p)
      const s = seedFromProfile(p)
      const l = generateLayout({ ...makeConfig(st, s, [...MVP_ROOMS]), mvp: buildMvpInputs(p, st, s) })
      const [sx, , sz] = l.spawn
      const panels = [
        { pose: buildAtriumTitlePose(l)!, half: 1.6 },
        { pose: buildAtriumWallMapPose(l)!, half: 1.3 },
      ]
      for (const { pose, half } of panels) {
        const [px, , pz] = pose.position
        // Przód panelu (sin θ, cos θ) musi być zwrócony do odwiedzającego, czyli do spawnu.
        expect(Math.sin(pose.rotationY) * (sx - px) + Math.cos(pose.rotationY) * (sz - pz)).toBeGreaterThan(0)
        // Rzut panelu na podłogę (szer. 2·half wzdłuż ściany, ~0,6 m w głąb) nie może przecinać przejścia.
        const alongX = Math.abs(Math.cos(pose.rotationY)) > Math.abs(Math.sin(pose.rotationY))
        const rect = alongX
          ? { x0: px - half, x1: px + half, z0: pz - 0.3, z1: pz + 0.3 }
          : { x0: px - 0.3, x1: px + 0.3, z0: pz - half, z1: pz + half }
        for (const door of l.doors) {
          const d = door.bounds
          const hit = rect.x0 < d.x + d.width && rect.x1 > d.x && rect.z0 < d.z + d.depth && rect.z1 > d.z
          expect(hit, `panel at (${px.toFixed(2)}, ${pz.toFixed(2)}) blocks a doorway`).toBe(false)
        }
      }
    }
  })

  it('derives a stable museum symbol from seed and interests', () => {
    const a = museumSymbolParams(layout.seed, profile.interests ?? [])
    const b = museumSymbolParams(layout.seed, profile.interests ?? [])
    expect(a).toEqual(b)
    expect(museumSymbolParams(layout.seed + 1, profile.interests ?? [])).not.toEqual(a)
  })
})
