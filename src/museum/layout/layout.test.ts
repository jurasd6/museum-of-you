import { describe, expect, it } from 'vitest'
import type { MuseumLayout } from '../../core/schema'
import { calculateStatistics } from '../../statistics'
import { exampleProfiles } from '../generator/fixtures/profiles'
import { MVP_ROOMS, SLICE_ROOMS, buildMvpInputs, generateLayout, makeConfig, seedFromProfile } from '../generator'
import type { RoomKind } from '../rooms'
import { exhibitSolids, facingForYaw, findPath, interactionPoint, subtractIntervals, validateLayout, yawForFacing } from './index'

const layoutOf = (index: number, rooms: readonly RoomKind[]): MuseumLayout => {
  const profile = exampleProfiles[index]!.profile
  const statistics = calculateStatistics(profile)
  const seed = seedFromProfile(profile)
  return generateLayout({ ...makeConfig(statistics, seed, [...rooms]), mvp: buildMvpInputs(profile, statistics, seed) })
}
const base = (): MuseumLayout => layoutOf(0, SLICE_ROOMS)
const mvp = (): MuseumLayout => layoutOf(0, MVP_ROOMS)
const has = (issues: readonly string[], code: string) => issues.some(i => i.startsWith(`${code}:`) || i === code)

describe('geometria layoutu', () => {
  it('yaw ↔ kierunek przodu, odejmowanie przedziałów', () => {
    for (const f of ['N', 'E', 'S', 'W'] as const) expect(facingForYaw(yawForFacing(f))).toBe(f)
    expect(facingForYaw(-Math.PI / 2)).toBe('W')
    expect(facingForYaw(0.3)).toBeNull()
    expect(subtractIntervals([0, 10], [[2, 3], [9, 12]])).toEqual([[0, 2], [3, 9]])
  })
})

describe('validateLayout', () => {
  it('poprawny layout → []', () => {
    expect(validateLayout(base())).toEqual([])
  })

  it('błąd schematu zwraca problemy Zod', () => {
    const layout = { ...base(), style: 'baroque' } as unknown as MuseumLayout
    expect(validateLayout(layout)[0]).toMatch(/^schema: style/)
  })

  it('wykrywa powtórzone ID', () => {
    const layout = base()
    layout.walls[1]!.id = layout.walls[0]!.id
    expect(has(validateLayout(layout), 'duplicate-id')).toBe(true)
  })

  it('wykrywa nakładanie modułów', () => {
    const layout = base()
    const room = layout.modules.find(m => m.id === 'habits.main')!
    const atrium = layout.modules.find(m => m.id === 'atrium.main')!
    room.bounds = { ...room.bounds, x: atrium.bounds.x + 2, z: atrium.bounds.z + 2 }
    expect(has(validateLayout(layout), 'module-overlap')).toBe(true)
  })

  it('wykrywa drzwi w ścianę (gniazda niepołączone i ściana na otworze)', () => {
    const layout = base()
    const door = layout.doors[0]!
    const target = layout.modules.find(m => m.id === door.to.moduleId)!
    door.to = { moduleId: target.id, socketId: target.sockets.find(s => s.id !== door.to.socketId)!.id }
    expect(has(validateLayout(layout), 'door-into-wall')).toBe(true)

    const walled = base()
    walled.walls.push({ id: 'wall-extra', bounds: { ...walled.doors[0]!.bounds }, height: 4, material: 'gallery-wall' })
    expect(validateLayout(walled).some(i => i.startsWith('door-into-wall') && i.includes('wall-extra'))).toBe(true)
  })

  it('wykrywa niedostępną salę (brak drzwi w grafie)', () => {
    const layout = base()
    layout.doors = layout.doors.filter(d => d.to.moduleId !== 'digital.main' && d.from.moduleId !== 'digital.main')
    layout.map.passages = layout.map.passages.filter(p => layout.doors.some(d => d.id === p.doorId))
    expect(has(validateLayout(layout), 'graph-unreachable-room')).toBe(true)
  })

  it('wykrywa zablokowane przejście (poprawny graf, przeszkoda w siatce kolizji)', () => {
    const layout = base()
    const door = layout.doors.find(d => d.to.moduleId === 'time.main')!
    const b = door.bounds
    layout.collision.solids.push({ ...b })
    const issues = validateLayout(layout)
    expect(issues).toContain('grid-unreachable-room: time')
    expect(issues.some(i => i.startsWith('graph-'))).toBe(false)
  })

  it('wykrywa eksponat poza salą i nakładanie eksponatów', () => {
    const layout = base()
    const e = layout.exhibits[0]!
    e.position = [e.position[0] + 100, 0, e.position[2]]
    e.space.footprint = { ...e.space.footprint, x: e.space.footprint.x + 100 }
    expect(has(validateLayout(layout), 'exhibit-outside-room')).toBe(true)

    const crowded = base()
    const [a, b] = crowded.exhibits.filter(x => x.roomId === 'time')
    b!.position = [...a!.position]
    b!.yaw = a!.yaw
    b!.size = [...a!.size]
    b!.space.footprint = { ...a!.space.footprint }
    expect(has(validateLayout(crowded), 'exhibit-overlap')).toBe(true)
  })

  it('wykrywa zablokowany spawn', () => {
    const layout = base()
    layout.collision.solids.push({ x: layout.spawn[0] - 0.5, z: layout.spawn[2] - 0.5, width: 1, depth: 1 })
    expect(validateLayout(layout)).toContain('spawn-blocked')
  })

  it('findPath prowadzi do punktu interakcji każdego eksponatu', () => {
    const layout = base()
    for (const e of layout.exhibits) expect(findPath(layout.collision, [layout.spawn[0], layout.spawn[2]], interactionPoint(e))).not.toBeNull()
  })
})

describe('validateLayout — instalacje MVP (v2)', () => {
  const solidsWithout = (layout: MuseumLayout, rects: readonly { x: number; z: number }[]) =>
    layout.collision.solids.filter(s => !rects.some(r => Math.abs(r.x - s.x) < 1e-6 && Math.abs(r.z - s.z) < 1e-6))

  it('poprawny layout 6 sal → []', () => {
    expect(validateLayout(mvp())).toEqual([])
  })

  it('wykrywa cokół bez kolizji i cokół nachodzący na inny eksponat', () => {
    const layout = mvp()
    const wall = layout.exhibits.find(e => e.type === 'object-wall')!
    layout.collision.solids = solidsWithout(layout, [wall.space.pedestalFootprint!])
    expect(validateLayout(layout)).toContain(`collision-missing: ${wall.id}`)

    const crowded = mvp()
    const owner = crowded.exhibits.find(e => e.type === 'object-wall')!
    const other = crowded.exhibits.find(e => e.roomId === 'habits' && e.type !== 'object-wall')!
    other.space.pedestalFootprint = { ...owner.space.pedestalFootprint! }
    expect(has(validateLayout(crowded), 'exhibit-overlap')).toBe(true)
  })

  it('wykrywa zablokowany korytarz godzin (pełny obrys zamiast pasów bocznych)', () => {
    const layout = mvp()
    const corridor = layout.exhibits.find(e => e.type === 'hours-corridor')!
    const rails = exhibitSolids(corridor)
    expect(rails).toHaveLength(2)
    layout.collision.solids = [...solidsWithout(layout, rails), { ...corridor.space.footprint }]
    expect(validateLayout(layout)).toContain(`collision-missing: ${corridor.id}`)

    const blocked = mvp()
    const c = blocked.exhibits.find(e => e.type === 'hours-corridor')!.space.footprint
    blocked.collision.solids.push({ x: c.x + c.width / 2 - 0.5, z: c.z + c.depth / 2 - 0.5, width: 1, depth: 1 })
    expect(validateLayout(blocked)).toContain(`corridor-blocked: ${corridor.id}`)
  })

  it('wykrywa brak params, zmieniony stały obrys i zły cokół Hero', () => {
    const layout = mvp()
    const days = layout.exhibits.find(e => e.type === 'wall-of-days')!
    delete days.params
    expect(validateLayout(layout)).toContain(`exhibit-params: ${days.id} brak params`)

    const resized = mvp()
    const future = resized.exhibits.find(e => e.type === 'future-scenario')!
    const f = future.space.footprint
    const grow = f.width > f.depth ? { width: f.width - 1 } : { depth: f.depth - 1 }
    future.space.footprint = { ...f, ...grow, x: f.x + (grow.width ? 0.5 : 0), z: f.z + (grow.depth ? 0.5 : 0) }
    future.size = [future.size[0] - 1, future.size[1], future.size[2]]
    resized.collision.solids.push({ ...future.space.footprint })
    expect(has(validateLayout(resized), 'exhibit-fixed')).toBe(true)

    const hero = mvp()
    const scale = hero.exhibits.find(e => e.type === 'scale-room')!
    const p = scale.space.pedestalFootprint!
    scale.space.pedestalFootprint = { ...p, x: p.x + 1 }
    hero.collision.solids.push({ ...scale.space.pedestalFootprint })
    expect(has(validateLayout(hero), 'exhibit-pedestal')).toBe(true)
  })

  it('wykrywa rzeźbę niespójną z kolizją i pozycją', () => {
    const layout = mvp()
    layout.collision.solids = solidsWithout(layout, [layout.sculpture!.footprint])
    expect(validateLayout(layout)).toContain('collision-missing: sculpture')
    const moved = mvp()
    moved.sculpture!.position = [moved.sculpture!.position[0] + 1, 0, moved.sculpture!.position[2]]
    expect(has(validateLayout(moved), 'sculpture-position')).toBe(true)
  })

  it('pusta sala musi mieć komunikat (v2); layout v1 bez tych pól nadal przechodzi', () => {
    const layout = layoutOf(1, MVP_ROOMS)
    const empty = layout.rooms.find(r => r.kind !== 'atrium' && !layout.exhibits.some(e => e.roomId === r.id))!
    delete empty.notice
    expect(has(validateLayout(layout), 'room-notice')).toBe(true)
    const v1 = { ...layout, generatorVersion: 1 }
    expect(validateLayout(v1)).toEqual([])
  })
})
