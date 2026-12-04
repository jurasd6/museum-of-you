import { expect, it } from 'vitest'
import { buildMuseum } from '../../app/buildMuseum'
import { PLAYER_RADIUS, isPositionFree } from '../physics'
import { travelDestination } from './index'

it('E1-08: travelDestination dla SLICE_ROOMS zwraca wolny punkt w sali', () => {
  const { layout } = buildMuseum(
    { age: 30, coffee: { value: 2, fromAge: 20 }, sleep: { value: 7 }, screen: { value: 3 } },
    '2026-12-04',
  )
  for (const room of layout.rooms) {
    const dest = travelDestination(layout, room.id)
    expect(dest).toBeDefined()
    expect(isPositionFree(layout.collision, [dest!.x, dest!.z], PLAYER_RADIUS)).toBe(true)
    const b = room.bounds
    expect(dest!.x).toBeGreaterThan(b.x)
    expect(dest!.x).toBeLessThan(b.x + b.width)
    expect(dest!.z).toBeGreaterThan(b.z)
    expect(dest!.z).toBeLessThan(b.z + b.depth)
  }
})

it('E1-08: travelDestination zwraca undefined dla nieznanej sali i zablokowanego wnętrza', () => {
  const { layout } = buildMuseum({}, '2026-12-04')
  expect(travelDestination(layout, 'room.does-not-exist')).toBeUndefined()
  const habits = layout.rooms.find(r => r.kind === 'habits')!
  const b = habits.bounds
  layout.collision.solids = [...layout.collision.solids, { x: b.x, z: b.z, width: b.width, depth: b.depth }]
  expect(travelDestination(layout, habits.id)).toBeUndefined()
})
