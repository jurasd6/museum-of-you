import { describe, expect, it } from 'vitest'
import {
  PORTAL_WIDTH, SOCKET_WIDTH, WALL_THICKNESS, getModuleTemplate, moduleTemplates, oppositeFacing, placeTemplate, portalBounds, rotateFacing,
  rotatePoint, rotateRect, rotatedSize, rotations, socketOnEdge, socketsConnect,
} from './index'
import type { Facing, Rotation } from './index'

const facings: Facing[] = ['N', 'E', 'S', 'W']
const size = { width: 12, depth: 14 }

describe('obroty', () => {
  it('kierunki obracają się zgodnie z ruchem wskazówek zegara', () => {
    expect(rotateFacing('N', 90)).toBe('E')
    expect(rotateFacing('E', 90)).toBe('S')
    expect(rotateFacing('W', 90)).toBe('N')
    expect(rotateFacing('N', 180)).toBe('S')
    expect(rotateFacing('N', 270)).toBe('W')
    for (const f of facings) {
      expect(rotateFacing(f, 0)).toBe(f)
      expect(oppositeFacing(oppositeFacing(f))).toBe(f)
    }
  })

  it('punkty: narożniki i środki krawędzi trafiają we właściwe miejsca', () => {
    expect(rotatePoint([6, 0], 90, size)).toEqual([14, 6]) // środek północnej krawędzi → wschodnia (x = nowa szerokość 14)
    expect(rotatePoint([6, 0], 180, size)).toEqual([6, 14])
    expect(rotatePoint([6, 0], 270, size)).toEqual([0, 6])
    expect(rotatePoint([0, 0], 90, size)).toEqual([14, 0])
    expect(rotatedSize(size, 90)).toEqual({ width: 14, depth: 12 })
    expect(rotatedSize(size, 180)).toEqual(size)
  })

  it('cztery obroty o 90° dają tożsamość, a obrót o 180° = dwa razy 90°', () => {
    const p: [number, number] = [3, 5]
    let cur: [number, number] = p
    let s = size
    for (let i = 0; i < 4; i++) { cur = rotatePoint(cur, 90, s); s = rotatedSize(s, 90) }
    expect(cur).toEqual(p)
    const twice = rotatePoint(rotatePoint(p, 90, size), 90, rotatedSize(size, 90))
    expect(twice).toEqual(rotatePoint(p, 180, size))
  })

  it('prostokąty lokalne po obrocie zostają w obrysie', () => {
    const r = rotateRect({ x: 1, z: 2, width: 3, depth: 4 }, 90, size)
    expect(r).toEqual({ x: 14 - 6, z: 1, width: 4, depth: 3 })
  })
})

describe('szablony', () => {
  it('id są unikalne i zgodne z regułą klucza; wymiary na siatce 1 m', () => {
    expect(new Set(moduleTemplates.map(t => t.id)).size).toBe(moduleTemplates.length)
    for (const t of moduleTemplates) {
      expect(t.id).toMatch(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/)
      expect(Number.isInteger(t.footprint.width) && Number.isInteger(t.footprint.depth)).toBe(true)
      expect(t.footprint.x).toBe(0)
      expect(t.footprint.z).toBe(0)
    }
  })

  it('wymiary wg art direction', () => {
    expect(getModuleTemplate('atrium-grand')?.height).toBe(8)
    const std = getModuleTemplate('gallery-standard')
    expect(std?.height).toBe(4.2)
    expect(std?.footprint).toEqual({ x: 0, z: 0, width: 12, depth: 14 })
    expect(PORTAL_WIDTH).toBe(3.2)
    expect(SOCKET_WIDTH).toBeGreaterThan(PORTAL_WIDTH)
  })

  it('każde gniazdo leży na krawędzi i mieści się w niej — dla każdego obrotu i przesunięcia', () => {
    for (const t of moduleTemplates) {
      expect(t.sockets.length).toBeGreaterThan(0)
      expect(new Set(t.sockets.map(s => s.id)).size).toBe(t.sockets.length)
      for (const rot of rotations) {
        const placed = placeTemplate(t, rot, [-7, 11])
        for (const s of placed.sockets) expect(socketOnEdge(placed.bounds, s), `${t.id}/${s.id}@${rot}`).toBe(true)
      }
    }
  })

  it('gniazda leżą na siatce 1 m (środek i krańce otworu na liczbach całkowitych)', () => {
    for (const t of moduleTemplates) for (const s of t.sockets) {
      expect(Number.isInteger(s.at[0] - s.width / 2) || Number.isInteger(s.at[1] - s.width / 2)).toBe(true)
      expect(Number.isInteger(s.at[0]) && Number.isInteger(s.at[1])).toBe(true)
    }
  })
})

describe('transformacja do świata', () => {
  it('zachowuje id, szerokość i wysokość oraz obraca kierunek gniazda', () => {
    const t = getModuleTemplate('gallery-standard')!
    const placed = placeTemplate(t, 90, [100, 200])
    expect(placed.bounds).toEqual({ x: 100, z: 200, width: 14, depth: 12 })
    const north = placed.sockets.find(s => s.id === 'n')!
    expect(north.facing).toBe('E')
    expect(north.at).toEqual([114, 206])
    expect(north.width).toBe(SOCKET_WIDTH)
    expect(placed.height).toBe(4.2)
  })

  it('dwie galerie obok siebie łączą się gniazdami współśrodkowymi o przeciwnych kierunkach', () => {
    const t = getModuleTemplate('gallery-standard')!
    const a = placeTemplate(t, 0, [0, 0])
    const b = placeTemplate(t, 0, [12, 0]) // sąsiad na wschodzie
    const aEast = a.sockets.find(s => s.facing === 'E')!
    const bWest = b.sockets.find(s => s.facing === 'W')!
    expect(socketsConnect(aEast, bWest)).toBe(true)
    expect(socketsConnect(aEast, aEast)).toBe(false)
    expect(socketsConnect(aEast, b.sockets.find(s => s.facing === 'E')!)).toBe(false)
    const c = placeTemplate(t, 0, [12, 1]) // przesunięte o 1 m — nie współśrodkowe
    expect(socketsConnect(aEast, c.sockets.find(s => s.facing === 'W')!)).toBe(false)
  })

  it('atrium + obrócony łącznik + galeria: łańcuch połączeń z szerokością portalu', () => {
    const atrium = placeTemplate(getModuleTemplate('atrium-grand')!, 0, [0, 0])
    const aSouth = atrium.sockets.find(s => s.facing === 'S')!
    expect(aSouth.at).toEqual([12, 24])
    const conn = placeTemplate(getModuleTemplate('connector-straight')!, 0, [12 - 3, 24])
    const cNorth = conn.sockets.find(s => s.facing === 'N')!
    expect(socketsConnect(aSouth, cNorth)).toBe(true)
    const portal = portalBounds(aSouth)
    expect(portal).toEqual({ x: 12 - 1.6, z: 24 - WALL_THICKNESS / 2, width: 3.2, depth: 0.3 })
    const rotated = placeTemplate(getModuleTemplate('connector-straight')!, 90 as Rotation, [0, 0])
    expect(rotated.bounds).toMatchObject({ width: 8, depth: 6 })
    expect(portalBounds(rotated.sockets[0]!)).toMatchObject({ width: 0.3, depth: 3.2 })
  })
})
