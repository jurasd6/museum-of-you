import { expect, it } from 'vitest'
import { objectWallScale } from '../exhibits/definitions/scale'
import { createRandom } from '../generator/random'
import { PLAYER_RADIUS, buildCollisionGrid, isPositionFree, movePlayer } from './index'

it('R-01: 512 ruchów skosem z obu stron cienkiej ściany nie przenika przeszkody', () => {
  const c = buildCollisionGrid({ walkable: [{ x: 0, z: 0, width: 20, depth: 20 }],
    solids: [{ x: 10, z: 0, width: 0.02, depth: 20 }] })
  const rand = createRandom(1977)
  for (let i = 0; i < 512; i++) {
    const side = i % 2 ? 1 : -1
    const end = movePlayer(c, [10 + side * (1 + 8 * rand()), 1 + 18 * rand()],
      [-side * (2 + 120 * rand()), 60 * rand() - 30], PLAYER_RADIUS)
    expect(isPositionFree(c, end)).toBe(true)
    expect(side * (end[0] - 10)).toBeGreaterThanOrEqual(PLAYER_RADIUS - 1e-6)
  }
})

it('R-01: liczność, limit modeli i reszta po obu stronach progów oraz dla dużych dokładnych liczb', () => {
  for (const n of [0, 1, 16, 17, 1999, 2000, 2001, 20000, 20001, 200000, 200001, 1e9 + 17, Number.MAX_SAFE_INTEGER]) {
    const s = objectWallScale(n)
    expect(s.fullModels * s.unitsPerModel + s.remainder).toBe(n)
    expect(s.remainder).toBeGreaterThanOrEqual(0)
    expect(s.remainder).toBeLessThan(s.unitsPerModel)
    expect(s.fullModels).toBeLessThanOrEqual(2000)
  }
})
