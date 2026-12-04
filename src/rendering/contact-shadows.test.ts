import { describe, expect, it } from 'vitest'
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { calculateStatistics } from '../statistics'
import { buildMvpInputs, generateLayout, makeConfig, MVP_ROOMS, seedFromProfile } from '../museum/generator'
import {
  CONTACT_SHADOW_CAPS,
  CONTACT_SHADOW_SCALE,
  collectContactShadowCandidates,
  contactShadowSsaoEnabled,
  estimateContactShadowTris,
  selectContactShadows,
} from './contact-shadows'
import { visibleRoomIds } from './room-visibility'

function exampleLayout() {
  const example = exampleProfiles.find(p => p.id === 'example-full')!
  const statistics = calculateStatistics(example.profile)
  const seed = seedFromProfile(example.profile)
  return generateLayout({
    ...makeConfig(statistics, seed, [...MVP_ROOMS]),
    mvp: buildMvpInputs(example.profile, statistics, seed),
  })
}

describe('contact shadows §6 A', () => {
  it('kandydaci: rzeźba + Hero scale-room + cokoły w widocznych salach', () => {
    const layout = exampleLayout()
    expect(layout.sculpture).toBeDefined()
    const atrium = layout.rooms.find(r => r.kind === 'atrium')!
    const c = {
      x: atrium.bounds.x + atrium.bounds.width / 2,
      z: atrium.bounds.z + atrium.bounds.depth / 2,
    }
    const visible = visibleRoomIds(layout, c.x, c.z)
    const candidates = collectContactShadowCandidates(layout, visible)
    expect(candidates.some(b => b.kind === 'sculpture')).toBe(true)
    const scale = layout.exhibits.find(e => e.type === 'scale-room')
    if (scale && visible.has(scale.roomId)) {
      expect(candidates.some(b => b.kind === 'hero')).toBe(true)
    }
    for (const b of candidates) {
      expect(b.width).toBeGreaterThan(0)
      expect(b.depth).toBeGreaterThan(0)
    }
  })

  it('Low: rzeźba + Hero + ≤4 cokołów w 8 m; N ≤ 12', () => {
    const layout = exampleLayout()
    const atrium = layout.rooms.find(r => r.kind === 'atrium')!
    const player = {
      x: atrium.bounds.x + atrium.bounds.width / 2,
      z: atrium.bounds.z + atrium.bounds.depth / 2,
    }
    const allRooms = new Set(layout.rooms.map(r => r.id))
    const candidates = collectContactShadowCandidates(layout, allRooms)
    const selected = selectContactShadows(candidates, 'low', player)
    expect(selected.length).toBeLessThanOrEqual(CONTACT_SHADOW_CAPS.low.maxBlobs)
    expect(selected.filter(b => b.kind === 'sculpture').length).toBeLessThanOrEqual(1)
    expect(selected.filter(b => b.kind === 'pedestal').length).toBeLessThanOrEqual(
      CONTACT_SHADOW_CAPS.low.maxNearPedestals,
    )
    for (const b of selected.filter(c => c.kind === 'pedestal')) {
      const d = Math.hypot(b.x - player.x, b.z - player.z)
      expect(d).toBeLessThanOrEqual(CONTACT_SHADOW_CAPS.low.nearCullM!)
    }
  })

  it('High: cap 40; Medium ≤ 28; skala elipsy 1.15 (rdzeń ~0.85 z alpha)', () => {
    const layout = exampleLayout()
    const allRooms = new Set(layout.rooms.map(r => r.id))
    const candidates = collectContactShadowCandidates(layout, allRooms)
    const player = { x: layout.spawn[0], z: layout.spawn[2] }
    expect(selectContactShadows(candidates, 'high', player).length).toBeLessThanOrEqual(40)
    expect(selectContactShadows(candidates, 'medium', player).length).toBeLessThanOrEqual(28)
    if (layout.sculpture) {
      const sc = candidates.find(b => b.kind === 'sculpture')!
      expect(sc.width).toBeCloseTo(layout.sculpture.footprint.width * CONTACT_SHADOW_SCALE, 5)
      expect(CONTACT_SHADOW_SCALE * 0.74).toBeCloseTo(0.85, 1)
    }
  })

  it('tris = 2 × N; SSAO wariant B wyłączony (brak EffectComposer)', () => {
    expect(estimateContactShadowTris(12)).toBe(24)
    expect(contactShadowSsaoEnabled('high')).toBe(false)
    expect(contactShadowSsaoEnabled('low')).toBe(false)
  })
})
