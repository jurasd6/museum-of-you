// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MuseumLayoutSchema } from '../core/schema'
import { MVP_ROOMS, buildMvpInputs, generateLayout, makeConfig, seedFromProfile } from '../museum/generator'
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { calculateStatistics } from '../statistics'
import { useAppStore } from '../app/store'
import { MuseumMap } from './MuseumMap'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

describe('MuseumMap', () => {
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
    expect(screen.getByTestId('map-room-atrium').textContent).toContain('Atrium')
    expect(screen.getByTestId('map-room-time').textContent).toContain('Hall of Time')
    expect(screen.getByTestId('map-room-habits').textContent).toContain('Hall of Habits')
    expect(screen.getByTestId('map-room-digital').textContent).toContain('Digital Hall')
    expect(screen.getByTestId('map-room-future').textContent).toContain('Hall of Future')
    expect(screen.getByTestId('map-room-scale').textContent).toContain('The Scale Room')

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
