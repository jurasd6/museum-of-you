import { describe, expect, it } from 'vitest'
import { quickAnswersToProfile } from '../core/quick'
import { calculateStatistics } from '../statistics'
import { SLICE_ROOMS, generateLayout, makeConfig, seedFromProfile } from '../museum/generator'
import { EXAMPLE_AS_OF, exampleProfiles } from '../museum/generator/fixtures/profiles'
import { findPath, interactionPoint } from '../museum/layout'
import { PLAYER_RADIUS, isPositionFree } from '../museum/physics'
import {
  DEFAULT_GLIDE_DURATION_MS,
  getExhibitTourOrder,
  getTourRoomOrder,
  navigateToExhibit,
  navigateToRoom,
  navigateToTarget,
  stepExhibitTour,
} from './navigation'

function buildFixtureLayout(index: number, rooms = [...SLICE_ROOMS], maxAttempts = 8) {
  const fixture = exampleProfiles[index]!
  const stats = calculateStatistics(fixture.profile)
  const seed = seedFromProfile(fixture.profile)
  return generateLayout(makeConfig(stats, seed, rooms), { maxAttempts })
}

describe('accessibility navigation na generateLayout (fixture profiles)', () => {
  it('nawiguje do room.entrance każdej sali i punktu interakcji każdego eksponatu', () => {
    for (let i = 0; i < exampleProfiles.length; i++) {
      const layout = buildFixtureLayout(i)
      const spawnXZ: readonly [number, number] = [layout.spawn[0], layout.spawn[2]]

      for (const room of layout.rooms) {
        const target = navigateToRoom(layout, room.id, { reducedMotion: false })
        expect(target).not.toBeNull()
        expect(target!.kind).toBe('room')
        expect(target!.position).toEqual(room.entrance)
        expect(target!.transition).toBe('glide')
        expect(target!.durationMs).toBe(DEFAULT_GLIDE_DURATION_MS)
        expect(
          isPositionFree(layout.collision, [target!.position[0], target!.position[2]], PLAYER_RADIUS),
        ).toBe(true)
        expect(findPath(layout.collision, spawnXZ, [target!.position[0], target!.position[2]])).not.toBeNull()
      }

      for (const exhibit of layout.exhibits) {
        const expectedPt = interactionPoint(exhibit)
        const target = navigateToExhibit(layout, exhibit.id, { reducedMotion: false })
        expect(target).not.toBeNull()
        expect(target!.kind).toBe('exhibit')
        expect(target!.roomId).toBe(exhibit.roomId)
        expect(target!.position).toEqual([expectedPt[0], 0, expectedPt[1]])
        expect(
          isPositionFree(layout.collision, [target!.position[0], target!.position[2]], PLAYER_RADIUS),
        ).toBe(true)
        expect(findPath(layout.collision, spawnXZ, expectedPt)).not.toBeNull()
      }
    }
  })

  it('szanuje prefers-reduced-motion: teleport z durationMs = 0 zamiast animacji', () => {
    const layout = buildFixtureLayout(0)
    const firstRoom = layout.rooms[0]!
    const firstExhibit = layout.exhibits[0]!

    const roomTeleport = navigateToTarget(
      layout,
      { kind: 'room', id: firstRoom.id },
      { reducedMotion: true },
    )
    expect(roomTeleport).not.toBeNull()
    expect(roomTeleport!.transition).toBe('teleport')
    expect(roomTeleport!.durationMs).toBe(0)

    const exhibitTeleport = navigateToTarget(
      layout,
      { kind: 'exhibit', id: firstExhibit.id },
      { reducedMotion: true },
    )
    expect(exhibitTeleport).not.toBeNull()
    expect(exhibitTeleport!.transition).toBe('teleport')
    expect(exhibitTeleport!.durationMs).toBe(0)

    const tourTeleport = getExhibitTourOrder(layout, { reducedMotion: true })
    expect(tourTeleport.length).toBe(layout.exhibits.length)
    for (const stop of tourTeleport) {
      expect(stop.target.transition).toBe('teleport')
      expect(stop.target.durationMs).toBe(0)
    }
  })

  it('buduje deterministyczną listę zwiedzania zaczynającą od Atrium i przechodzi klawiaturą (Tab/strzałki)', () => {
    const layout = buildFixtureLayout(0, ['time', 'habits', 'digital', 'future', 'scale'])
    const roomOrder = getTourRoomOrder(layout)
    expect(roomOrder[0]?.kind).toBe('atrium')
    expect(roomOrder).toHaveLength(6)

    const stopsA = getExhibitTourOrder(layout)
    const stopsB = getExhibitTourOrder(layout)
    expect(stopsA.map(s => s.exhibit.id)).toEqual(stopsB.map(s => s.exhibit.id))
    expect(stopsA).toHaveLength(layout.exhibits.length)

    // Tab / ArrowRight / ArrowDown idą do przodu, Shift+Tab / ArrowLeft / ArrowUp wstecz
    let idx = 0
    idx = stepExhibitTour(stopsA, idx, 'Tab')
    expect(idx).toBe(1)
    idx = stepExhibitTour(stopsA, idx, 'ArrowRight')
    expect(idx).toBe(2)
    idx = stepExhibitTour(stopsA, idx, 'ArrowDown')
    expect(idx).toBe(3)
    idx = stepExhibitTour(stopsA, idx, 'Tab', { shiftKey: true })
    expect(idx).toBe(2)
    idx = stepExhibitTour(stopsA, idx, 'ArrowLeft')
    expect(idx).toBe(1)
    idx = stepExhibitTour(stopsA, idx, 'ArrowUp')
    expect(idx).toBe(0)

    // Zawijanie na krańcach oraz Home/End
    expect(stepExhibitTour(stopsA, 0, 'ArrowLeft')).toBe(stopsA.length - 1)
    expect(stepExhibitTour(stopsA, stopsA.length - 1, 'ArrowRight')).toBe(0)
    expect(stepExhibitTour(stopsA, 2, 'End')).toBe(stopsA.length - 1)
    expect(stepExhibitTour(stopsA, 2, 'Home')).toBe(0)
    expect(stepExhibitTour(stopsA, 0, 'ArrowLeft', { wrap: false })).toBe(0)
  })

  it('obsługuje układ awaryjny (fallback) oraz muzeum bez eksponatów i nieznane identyfikatory', () => {
    const fallbackLayout = buildFixtureLayout(1, [...SLICE_ROOMS], 0)
    expect(fallbackLayout.fallback).toBe(true)
    const stops = getExhibitTourOrder(fallbackLayout)
    expect(stops).toHaveLength(fallbackLayout.exhibits.length)

    const emptyProfile = quickAnswersToProfile({}, EXAMPLE_AS_OF)
    const emptyLayout = generateLayout(
      makeConfig(calculateStatistics(emptyProfile), seedFromProfile(emptyProfile), [...SLICE_ROOMS]),
    )
    const emptyStops = getExhibitTourOrder(emptyLayout)
    expect(emptyStops).toEqual([])
    expect(stepExhibitTour(emptyStops, -1, 'Tab')).toBe(-1)

    expect(navigateToRoom(emptyLayout, 'unknown-room')).toBeNull()
    expect(navigateToExhibit(emptyLayout, 'unknown-exhibit')).toBeNull()
  })
})
