import { describe, expect, it } from 'vitest'
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { calculateStatistics } from '../statistics'
import { buildMvpInputs, generateLayout, makeConfig, MVP_ROOMS, seedFromProfile } from '../museum/generator'
import { roomAdjacency, visibleRoomIds } from './room-visibility'

function exampleLayout() {
  const example = exampleProfiles.find(p => p.id === 'example-full')!
  const statistics = calculateStatistics(example.profile)
  const seed = seedFromProfile(example.profile)
  return generateLayout({
    ...makeConfig(statistics, seed, [...MVP_ROOMS]),
    mvp: buildMvpInputs(example.profile, statistics, seed),
  })
}

describe('room-visibility §1.3', () => {
  it('graf sąsiedztwa łączy sale przez drzwi', () => {
    const layout = exampleLayout()
    const graph = roomAdjacency(layout)
    const atrium = layout.rooms.find(r => r.kind === 'atrium')!
    expect(graph.get(atrium.id)?.size).toBeGreaterThan(0)
  })

  it('w atrium widać atrium + sąsiadów, nie całą mapę', () => {
    const layout = exampleLayout()
    const atrium = layout.rooms.find(r => r.kind === 'atrium')!
    const c = {
      x: atrium.bounds.x + atrium.bounds.width / 2,
      z: atrium.bounds.z + atrium.bounds.depth / 2,
    }
    const visible = visibleRoomIds(layout, c.x, c.z)
    expect(visible.has(atrium.id)).toBe(true)
    expect(visible.size).toBeLessThan(layout.rooms.length)
    expect(visible.size).toBeGreaterThanOrEqual(2)
  })
})
