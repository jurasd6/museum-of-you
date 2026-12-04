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
  buildAtriumTopStatPoses,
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

  it('places title, wall map, and top-stat boards in the atrium', () => {
    expect(buildAtriumTitlePose(layout)).not.toBeNull()
    expect(buildAtriumWallMapPose(layout)).not.toBeNull()
    const tops = pickAtriumTopStats(statistics, 3)
    expect(tops.length).toBeGreaterThan(0)
    expect(buildAtriumTopStatPoses(layout, tops.length)).toHaveLength(tops.length)
  })

  it('E3-11: top-stat boards stay off the spawn→sculpture sight line and face the visitor', () => {
    for (const ex of exampleProfiles) {
      const p = ex.profile
      const st = calculateStatistics(p)
      const s = seedFromProfile(p)
      const l = generateLayout({ ...makeConfig(st, s, [...MVP_ROOMS]), mvp: buildMvpInputs(p, st, s) })
      const atrium = l.rooms.find(r => r.kind === 'atrium')!
      const [cx, , cz] = l.sculpture!.position
      const [sx, , sz] = l.spawn
      const len = Math.hypot(cx - sx, cz - sz)
      const fx = (cx - sx) / len, fz = (cz - sz) / len
      for (const pose of buildAtriumTopStatPoses(l, 3)) {
        const [px, , pz] = pose.position
        const vx = px - sx, vz = pz - sz
        // Odległość od osi widoku (linia spawn→rzeźba) — panel 1,1 m nie zasłania totemu (r ≈ 1,8 m).
        const lateral = Math.abs(vx * fz - vz * fx)
        expect(lateral).toBeGreaterThanOrEqual(4)
        // Kąt od osi startowej ≥ 25° → poza kadrem telefonu w pionie (½ hFOV ≈ 19°).
        const along = vx * fx + vz * fz
        expect((Math.atan2(lateral, along) * 180) / Math.PI).toBeGreaterThanOrEqual(25)
        // Przejście: ≥ 2,2 m od obrysu rzeźby (r 1,8 m) do krawędzi panelu (½ szer. 0,55).
        expect(Math.hypot(px - cx, pz - cz) - 1.8 - 0.55).toBeGreaterThanOrEqual(2.2)
        // Front panelu (sin θ, cos θ) zwrócony do spawnu.
        expect(Math.sin(pose.rotationY) * (sx - px) + Math.cos(pose.rotationY) * (sz - pz)).toBeGreaterThan(0)
        expect(px).toBeGreaterThan(atrium.bounds.x + 1)
        expect(px).toBeLessThan(atrium.bounds.x + atrium.bounds.width - 1)
        expect(pz).toBeGreaterThan(atrium.bounds.z + 1)
        expect(pz).toBeLessThan(atrium.bounds.z + atrium.bounds.depth - 1)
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
