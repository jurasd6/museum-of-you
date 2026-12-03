import { describe, expect, it } from 'vitest'
import type { MuseumLayout } from '../../core/schema'
import { calculateStatistics } from '../../statistics'
import { exampleProfiles } from '../generator/fixtures/profiles'
import { SLICE_ROOMS, generateLayout, makeConfig, seedFromProfile } from '../generator'
import { facingForYaw, findPath, interactionPoint, subtractIntervals, validateLayout, yawForFacing } from './index'

const base = (): MuseumLayout => {
  const profile = exampleProfiles[0]!.profile
  return generateLayout(makeConfig(calculateStatistics(profile), seedFromProfile(profile), [...SLICE_ROOMS]))
}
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
