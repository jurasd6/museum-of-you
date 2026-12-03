import { describe, expect, it } from 'vitest'
import { MuseumLayoutSchema, type Exhibit, type MuseumLayout } from '../core/schema'
import { exhibitViews } from '../museum/exhibits/views'
import { PEDESTAL_OFFSET, PEDESTAL_SIZE } from '../museum/exhibits/views/ObjectWallView'
import { objectWallLayout } from '../museum/exhibits/views/wall-layout'
import { generateLayout, makeConfig, seedFromProfile, SLICE_ROOMS } from '../museum/generator'
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { findPath, interactionPoint, validateLayout } from '../museum/layout'
import { findEmptyRooms } from '../museum/navigation'
import { PLAYER_RADIUS, isPositionFree } from '../museum/physics'
import { calculateStatistics } from '../statistics'
import { buildArchitectureBoxes } from './architecture-boxes'
import { atriumCenter } from './AtriumSculpture'
import { harnessEmptyRoom, harnessLabel } from './harness/labels'
import { PLINTH_DIAMETER } from './sculpture'

const generate = (profile: (typeof exampleProfiles)[number]['profile']): MuseumLayout =>
  generateLayout(makeConfig(calculateStatistics(profile), seedFromProfile(profile), [...SLICE_ROOMS]))

/** Sprawdzamy renderer na prawdziwym generatorze (E1-03), nie tylko na ręcznym fixture. */
describe.each(exampleProfiles.map(p => [p.id, p] as const))('muzeum z generatora: %s', (_id, example) => {
  const layout = generate(example.profile)

  it('układ jest poprawny (schemat, validateLayout), spawn wolny i połączony z eksponatami', () => {
    expect(MuseumLayoutSchema.safeParse(layout).success).toBe(true)
    expect(validateLayout(layout)).toEqual([])
    expect(isPositionFree(layout.collision, [layout.spawn[0], layout.spawn[2]], PLAYER_RADIUS)).toBe(true)
    for (const e of layout.exhibits) {
      const [x, z] = interactionPoint(e)
      expect(findPath(layout.collision, [layout.spawn[0], layout.spawn[2]], [x, z]), e.id).not.toBeNull()
    }
  })

  it('każdy eksponat ma widok w rejestrze i tabliczkę z teksów aplikacji', () => {
    for (const e of layout.exhibits) {
      expect(exhibitViews[e.type], e.type).toBeDefined()
      const label = harnessLabel(e)
      expect(label.title.length).toBeGreaterThan(0)
      expect(label.value.length).toBeGreaterThan(0)
    }
  })

  it('rzeźba atrium to solid 3,6 × 3,6 m w środku atrium — zgodny z rysowanym postumentem', () => {
    const { x: cx, z: cz } = atriumCenter(layout)!
    expect(isPositionFree(layout.collision, [cx, cz], 0.01)).toBe(false)
    const half = PLINTH_DIAMETER / 2
    expect(isPositionFree(layout.collision, [cx + half + PLAYER_RADIUS + 0.3, cz], PLAYER_RADIUS)).toBe(true)
    expect(isPositionFree(layout.collision, [cx, cz + half - 0.2], 0.01)).toBe(false)
  })

  it('ściany przedmiotów mieszczą się w obrysie, a cokół w strefie 0,5 m przed ścianą', () => {
    expect(PEDESTAL_OFFSET + PEDESTAL_SIZE / 2).toBeLessThanOrEqual(0.5)
    for (const e of layout.exhibits.filter((x: Exhibit) => x.type === 'object-wall')) {
      const wall = objectWallLayout(e)
      expect(wall.main.length % 2).toBe(0)
      const [w, h] = e.size
      for (let i = 0; i < wall.main.length; i += 2) {
        expect(Math.abs(wall.main[i]!)).toBeLessThanOrEqual(w / 2 + 1e-4)
        expect(wall.main[i + 1]!).toBeGreaterThanOrEqual(-1e-4)
        expect(wall.main[i + 1]!).toBeLessThanOrEqual(h + 1e-4)
      }
    }
  })

  it('architektura: podłoga i sufit na każdy moduł, ściany z listy walls', () => {
    const boxes = buildArchitectureBoxes(layout)
    expect(boxes.floors.length).toBeGreaterThanOrEqual(layout.modules.length)
    expect(boxes.ceilings.length).toBeGreaterThanOrEqual(layout.modules.length)
    expect(boxes.wallsPlaster.length + boxes.wallsConcrete.length).toBeGreaterThanOrEqual(layout.walls.length)
    expect(boxes.skylights.length).toBeGreaterThan(0) // atrium ma świetlik
  })

  it('sala bez eksponatów dostaje tabliczkę „brak danych” (bez atrium)', () => {
    const empty = findEmptyRooms(layout)
    for (const room of empty) {
      expect(room.kind).not.toBe('atrium')
      expect(layout.exhibits.some(e => e.roomId === room.id)).toBe(false)
    }
    expect(harnessEmptyRoom().title.length).toBeGreaterThan(0)
  })
})

describe('sale puste w przykładowych profilach', () => {
  it('co najmniej jeden profil ma salę bez eksponatów (senior: Digital)', () => {
    const senior = exampleProfiles.find(p => p.id === 'example-senior')!
    expect(findEmptyRooms(generate(senior.profile)).map(r => r.kind)).toContain('digital')
  })
})
