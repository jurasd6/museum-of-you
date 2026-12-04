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

  it('derives a stable museum symbol from seed and interests', () => {
    const a = museumSymbolParams(layout.seed, profile.interests ?? [])
    const b = museumSymbolParams(layout.seed, profile.interests ?? [])
    expect(a).toEqual(b)
    expect(museumSymbolParams(layout.seed + 1, profile.interests ?? [])).not.toEqual(a)
  })
})
