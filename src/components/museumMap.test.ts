// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MuseumLayoutSchema, type MuseumLayout } from '../core/schema'
import { useAppStore } from '../app/store'
import { MuseumMap } from './MuseumMap'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

function buildMapFixture(): MuseumLayout {
  return MuseumLayoutSchema.parse({
    schemaVersion: 1,
    generatorVersion: 1,
    seed: 4242,
    style: 'modern-gallery',
    spawn: [0, 0, 4],
    rooms: [
      {
        schemaVersion: 1,
        id: 'room-atrium',
        kind: 'atrium',
        bounds: { x: -8, z: -8, width: 16, depth: 16 },
        entrance: [0, 0, 5],
        privacy: 'public',
      },
      {
        schemaVersion: 1,
        id: 'room-habits',
        kind: 'habits',
        bounds: { x: 10, z: -6, width: 12, depth: 12 },
        entrance: [12, 0, 0],
        privacy: 'public',
      },
      {
        schemaVersion: 1,
        id: 'room-scale',
        kind: 'scale',
        bounds: { x: -6, z: -22, width: 12, depth: 12 },
        entrance: [0, 0, -12],
        privacy: 'public',
      },
    ],
    modules: [
      {
        id: 'mod-atrium',
        roomId: 'room-atrium',
        template: 'atrium-grand',
        bounds: { x: -8, z: -8, width: 16, depth: 16 },
        height: 8,
        rotation: 0,
        sockets: [],
      },
    ],
    walls: [],
    doors: [],
    exhibits: [],
    lights: [],
    map: {
      rooms: [
        { roomId: 'room-atrium', bounds: { x: -8, z: -8, width: 16, depth: 16 } },
        { roomId: 'room-habits', bounds: { x: 10, z: -6, width: 12, depth: 12 } },
        { roomId: 'room-scale', bounds: { x: -6, z: -22, width: 12, depth: 12 } },
      ],
      passages: [
        { doorId: 'door-habits', at: [9, 0] },
        { doorId: 'door-scale', at: [0, -9] },
      ],
    },
    collision: {
      origin: [-8, -22],
      cellSize: 1,
      width: 1,
      depth: 1,
      cells: [0],
      solids: [],
    },
    fallback: false,
  })
}

describe('MuseumMap', () => {
  it('renders rooms, passages, and player marker from validated MuseumLayout.map and triggers onTravel on click', () => {
    const layout = buildMapFixture()
    const onTravel = vi.fn()
    const onClose = vi.fn()

    render(
      createElement(MuseumMap, {
        open: true,
        layout,
        currentRoomId: 'room-atrium',
        playerPosition: [1, 1.7, 2],
        playerHeading: Math.PI / 4,
        onTravel,
        onClose,
      }),
    )

    expect(screen.getByTestId('museum-map-svg')).toBeTruthy()
    expect(screen.getByTestId('map-room-room-atrium').textContent).toContain('Atrium')
    expect(screen.getByTestId('map-room-room-habits').textContent).toContain('Hall of Habits')
    expect(screen.getByTestId('map-room-room-scale').textContent).toContain('The Scale Room')
    expect(screen.getByTestId('map-passage-door-habits')).toBeTruthy()
    expect(screen.getByTestId('map-passage-door-scale')).toBeTruthy()
    expect(screen.getByTestId('map-player-marker')).toBeTruthy()

    // Click SVG room
    fireEvent.click(screen.getByTestId('map-room-room-habits'))
    expect(onTravel).toHaveBeenCalledWith('room-habits')

    // Click directory button (accessible alternative)
    fireEvent.click(screen.getByTestId('map-list-room-room-scale'))
    expect(onTravel).toHaveBeenCalledWith('room-scale')

    // Escape closes map
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
