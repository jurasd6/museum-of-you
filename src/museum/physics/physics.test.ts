import { describe, expect, it } from 'vitest'
import type { XZ } from '../../core/contracts'
import { PLAYER_RADIUS, buildCollisionGrid, isPositionFree, movePlayer } from './index'
import type { Collision } from './index'

const R = PLAYER_RADIUS
const open = (width: number, depth: number, solids: Collision['solids'] = [], cells?: (0 | 1)[]): Collision => ({
  origin: [0, 0], cellSize: 1, width, depth, cells: cells ?? new Array<0 | 1>(width * depth).fill(0), solids,
})
const wall = (x: number, z: number, width: number, depth: number) => ({ x, z, width, depth })
const close = (a: XZ, x: number, z: number) => {
  expect(a[0]).toBeCloseTo(x, 4)
  expect(a[1]).toBeCloseTo(z, 4)
}

describe('movePlayer', () => {
  it('ruch swobodny: pełne przesunięcie', () => {
    expect(movePlayer(open(20, 20), [10, 10], [1, 0.5], R)).toEqual([11, 10.5])
  })

  it('brak ruchu przy zerowej delcie i niepoprawnych liczbach', () => {
    const c = open(20, 20)
    expect(movePlayer(c, [5, 5], [0, 0], R)).toEqual([5, 5])
    expect(movePlayer(c, [5, 5], [Number.NaN, 1], R)).toEqual([5, 5])
  })

  it('zatrzymuje się na ścianie w odległości promienia', () => {
    const c = open(20, 20, [wall(12, 0, 0.3, 20)])
    close(movePlayer(c, [10, 10], [5, 0], R), 12 - R, 10)
    close(movePlayer(c, [14, 10], [-5, 0], R), 12.3 + R, 10)
    close(movePlayer(c, [5, 5], [0, -20], R), 5, R) // granica siatki od północy
  })

  it('ślizg po skosie: składowa równoległa do ściany zostaje', () => {
    const c = open(20, 20, [wall(12, 0, 0.3, 20)])
    const out = movePlayer(c, [11, 10], [3, 2], R)
    close(out, 12 - R, 12)
    const back = movePlayer(c, [11, 10], [3, -2], R)
    close(back, 12 - R, 8)
  })

  it('ślizg po ścianie złożonej z wielu segmentów nie zacina się na szwach', () => {
    const c = open(40, 20, [wall(12, 0, 0.3, 5), wall(12, 5, 0.3, 5), wall(12, 10, 0.3, 10)])
    let p: XZ = [11, 1]
    for (let i = 0; i < 18; i++) p = movePlayer(c, p, [0.4, 1], R)
    expect(p[0]).toBeLessThan(12 - R + 1e-6)
    expect(p[1]).toBeGreaterThan(17.5) // przejechał całą ścianę, nie zatrzymał się na szwie
  })

  it('narożnik wewnętrzny: zatrzymanie bez przenikania', () => {
    const c = open(20, 20, [wall(12, 0, 0.3, 20), wall(0, 12, 20, 0.3)])
    const out = movePlayer(c, [10, 10], [5, 5], R)
    expect(out[0]).toBeLessThanOrEqual(12 - R + 1e-6)
    expect(out[1]).toBeLessThanOrEqual(12 - R + 1e-6)
    close(out, 12 - R, 12 - R)
  })

  it('brak tunelowania: cienka ściana, sprint i bardzo długa klatka', () => {
    const c = open(200, 20, [wall(15, 0, 0.05, 20)])
    close(movePlayer(c, [10, 10], [100, 0], R), 15 - R, 10)
    close(movePlayer(c, [10, 10], [190, 3], R), 15 - R, 13) // ślizg zachowuje całe przesunięcie w Z
    close(movePlayer(c, [20, 10], [-100, 0], R), 15.05 + R, 10)
  })

  it('brak tunelowania przez zablokowaną komórkę siatki', () => {
    const cells = new Array<0 | 1>(20 * 5).fill(0)
    for (let j = 0; j < 5; j++) cells[j * 20 + 10] = 1 // kolumna x ∈ [10, 11)
    const c = open(20, 5, [], cells)
    close(movePlayer(c, [2, 2.5], [17, 0], R), 10 - R, 2.5)
    close(movePlayer(c, [18, 2.5], [-17, 0], R), 11 + R, 2.5)
  })

  it('kolizja z eksponatem (solid) i obejście go ślizgiem', () => {
    const c = open(20, 20, [wall(8, 8, 2, 2)])
    close(movePlayer(c, [4, 9], [10, 0], R), 8 - R, 9)
    // idąc po skosie w narożnik eksponatu, gracz go opływa i nie przenika
    let p: XZ = [4, 7]
    for (let i = 0; i < 30; i++) p = movePlayer(c, p, [0.5, 0.25], R)
    expect(isPositionFree(c, p, R)).toBe(true)
    expect(p[0]).toBeGreaterThan(10 + R - 1e-6) // minął eksponat z drugiej strony
  })

  it('granica siatki: nie wychodzi poza obszar i nie wchodzi z zewnątrz', () => {
    const c = open(20, 20)
    close(movePlayer(c, [18, 10], [10, 0], R), 20 - R, 10)
    close(movePlayer(c, [10, 18], [0, 10], R), 10, 20 - R)
    expect(movePlayer(c, [-5, 10], [10, 0], R)).toEqual([-5, 10]) // start poza siatką → bez zmian
    const half = open(20, 20, [], Array.from({ length: 400 }, (_, i): 0 | 1 => (i % 20 >= 10 ? 1 : 0)))
    close(movePlayer(half, [5, 5], [10, 0], R), 10 - R, 5)
  })

  it('wypycha gracza z przeszkody, gdy start jest płytko w niej, i nie ucieka przez nią', () => {
    const c = open(20, 20, [wall(10, 0, 0.3, 20)])
    const out = movePlayer(c, [9.8, 10], [0, 1], R) // 0,2 m od ściany wewnątrz strefy promienia
    expect(out[0]).toBeLessThan(10 - R + 1e-6)
    expect(out[1]).toBeCloseTo(11, 4)
  })

  it('przejście przez otwór drzwi szerokości 3,2 m (i blokada przez zbyt wąski)', () => {
    const doorWalls = (gap: number) => {
      const left = 10 - gap / 2, right = 10 + gap / 2
      return [wall(0, 9.85, left, 0.3), wall(right, 9.85, 20 - right, 0.3)]
    }
    const c = open(20, 20, doorWalls(3.2))
    close(movePlayer(c, [10, 4], [0, 12], R), 10, 16)
    close(movePlayer(c, [10, 4], [0, 12], R), 10, 16)
    // przejście skosem przez drzwi, w dwóch krokach (jak klatki gry)
    let p: XZ = [9, 5]
    for (let i = 0; i < 20; i++) p = movePlayer(c, p, [0.05, 0.6], R)
    expect(p[1]).toBeGreaterThan(14)
    // po wejściu w framugę ślizga, a nie zatrzymuje się
    const slide = movePlayer(c, [8.8, 5], [0.3, 6], R)
    expect(slide[1]).toBeGreaterThan(9.4)
    // zbyt wąski otwór (0,8 m < 2 × promień)
    const narrow = open(20, 20, doorWalls(0.8))
    expect(movePlayer(narrow, [10, 4], [0, 12], R)[1]).toBeLessThan(9.85 - R + 1e-6)
  })

  it('deterministyczne i bez mutacji wejścia', () => {
    const c = open(20, 20, [wall(12, 0, 0.3, 20)])
    const snapshot = JSON.stringify(c)
    const a = movePlayer(c, [11, 10], [3, 2], R)
    const b = movePlayer(c, [11, 10], [3, 2], R)
    expect(a).toEqual(b)
    expect(JSON.stringify(c)).toBe(snapshot)
  })
})

describe('buildCollisionGrid', () => {
  it('buduje siatkę 0/1 z obrysów, solids przechodzą bez zmian', () => {
    const rooms = [wall(0, 0, 4, 3), wall(4, 1, 2, 1)] // sala 4×3 i drzwi na wschód
    const grid = buildCollisionGrid({ walkable: rooms, solids: [wall(1, 1, 1, 1)] })
    expect(grid).toMatchObject({ origin: [0, 0], cellSize: 1, width: 6, depth: 3 })
    expect(grid.cells).toHaveLength(18)
    expect(grid.cells.slice(0, 6)).toEqual([0, 0, 0, 0, 1, 1])
    expect(grid.cells.slice(6, 12)).toEqual([0, 0, 0, 0, 0, 0])
    expect(grid.solids).toEqual([wall(1, 1, 1, 1)])
  })

  it('origin przesunięty na całą komórkę, limit 512 i brak obszarów', () => {
    const grid = buildCollisionGrid({ walkable: [wall(-10.5, 3.2, 4, 4)] })
    expect(grid.origin).toEqual([-11, 3])
    expect(() => buildCollisionGrid({ walkable: [wall(0, 0, 600, 4)] })).toThrow(RangeError)
    expect(() => buildCollisionGrid({ walkable: [] })).toThrow(RangeError)
  })

  it('zintegrowane: galeria z drzwiami i eksponatem — droga od wejścia do eksponatu', () => {
    const room = wall(0, 0, 12, 14) // środek drzwi: x = 7,3
    const door = wall(5.7, -4, 3.2, 4) // wycięcie w północnej ścianie + wolny korytarz przed nią
    const walls = [wall(-0.15, -0.15, 0.3, 14.3), wall(11.85, -0.15, 0.3, 14.3), wall(-0.15, 13.85, 12.3, 0.3),
      wall(-0.15, -0.15, 5.85, 0.3), wall(8.9, -0.15, 3.25, 0.3)]
    const grid = buildCollisionGrid({ walkable: [room, door], solids: [...walls, wall(5, 6, 2, 2)] })
    let p: XZ = [7.3, -3]
    expect(isPositionFree(grid, [7.3, 1], R)).toBe(true)
    for (let i = 0; i < 12; i++) p = movePlayer(grid, p, [0, 0.8], R)
    expect(p[1]).toBeGreaterThan(4)
    expect(p[1]).toBeLessThanOrEqual(6 - R + 1e-6) // zatrzymany przed eksponatem
  })
})
