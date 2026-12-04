// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MuseumLayoutSchema } from '../core/schema'
import { MVP_ROOMS, buildMvpInputs, generateLayout, makeConfig, seedFromProfile } from '../museum/generator'
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { calculateStatistics } from '../statistics'
import { useAppStore } from '../app/store'
import { mapLabelLayout, MuseumMap } from './MuseumMap'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

describe('MuseumMap', () => {
  it('keeps small-room labels at a readable size or moves them outside', () => {
    const tiny = mapLabelLayout({ x: 0, z: 0, width: 4, depth: 3.5 }, 'Hall of Habits', 48)
    expect(tiny.fontSize).toBeGreaterThanOrEqual(11 / (380 / 48))
    expect(tiny.outside).toBe(true)

    const atrium = mapLabelLayout({ x: 0, z: 0, width: 24, depth: 24 }, 'Atrium', 48)
    expect(atrium.outside).toBe(false)
    expect(atrium.fontSize).toBeGreaterThan(tiny.fontSize)
  })

  it('renders 6 MVP rooms, passages, and player marker from generateLayout and triggers onTravel on click', () => {
    const profile = exampleProfiles[0]!.profile
    const statistics = calculateStatistics(profile)
    const seed = seedFromProfile(profile)
    const layout = MuseumLayoutSchema.parse(
      generateLayout({
        ...makeConfig(statistics, seed, [...MVP_ROOMS]),
        mvp: buildMvpInputs(profile, statistics, seed),
      }),
    )
    const onTravel = vi.fn()
    const onClose = vi.fn()

    render(
      createElement(MuseumMap, {
        open: true,
        layout,
        currentRoomId: 'atrium',
        playerPosition: layout.spawn,
        playerHeading: Math.PI / 4,
        onTravel,
        onClose,
      }),
    )

    expect(layout.rooms).toHaveLength(6)
    expect(screen.getByTestId('museum-map-svg')).toBeTruthy()
    expect(screen.getByTestId('map-room-label-atrium').textContent).toContain('Atrium')
    expect(screen.getByTestId('map-room-label-time').textContent).toContain('Hall of Time')
    expect(screen.getByTestId('map-room-label-habits').textContent).toContain('Hall of Habits')
    expect(screen.getByTestId('map-room-label-digital').textContent).toContain('Digital Hall')
    expect(screen.getByTestId('map-room-label-future').textContent).toContain('Hall of Future')
    expect(screen.getByTestId('map-room-label-scale').textContent).toContain('The Scale Room')
    for (const id of ['time', 'habits', 'digital', 'future', 'scale'] as const) {
      const fontSize = Number(screen.getByTestId(`map-room-label-${id}`).getAttribute('font-size'))
      expect(fontSize).toBeGreaterThan(0.8)
    }

    expect(layout.map.passages.length).toBeGreaterThanOrEqual(5)
    for (const passage of layout.map.passages) {
      expect(screen.getByTestId(`map-passage-${passage.doorId}`)).toBeTruthy()
    }
    expect(screen.getByTestId('map-player-marker')).toBeTruthy()

    // Click SVG room
    fireEvent.click(screen.getByTestId('map-room-habits'))
    expect(onTravel).toHaveBeenCalledWith('habits')

    // Click directory button (accessible alternative)
    fireEvent.click(screen.getByTestId('map-list-room-digital'))
    expect(onTravel).toHaveBeenCalledWith('digital')

    fireEvent.click(screen.getByTestId('map-list-room-scale'))
    expect(onTravel).toHaveBeenCalledWith('scale')

    // Escape closes map
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
