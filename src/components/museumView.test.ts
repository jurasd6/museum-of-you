// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useAppStore } from '../app/store'
import { buildPreviewLayout } from './previewLayout'
import { MuseumView } from './MuseumView'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

describe('MuseumView', () => {
  it('renders scene children slot and routes E / M / Esc shortcuts and callbacks', () => {
    const layout = buildPreviewLayout()
    const onInspect = vi.fn()
    const returnToAtrium = vi.fn()
    const travelTo = vi.fn()

    render(
      createElement(
        MuseumView,
        {
          museumTitle: 'My Life Museum',
          layout,
          nearestExhibitId: 'exhibit.object-wall.coffee.total',
          currentRoomId: 'habits',
          playerPosition: [14, 1.7, 0],
          playerHeading: 0,
          onInspect,
          returnToAtrium,
          travelTo,
          onEditAnswers: vi.fn(),
          onExitHome: vi.fn(),
        },
        createElement('div', { 'data-testid': 'injected-scene' }, 'Scene Slot'),
      ),
    )

    expect(screen.getByTestId('injected-scene')).toBeTruthy()
    expect(screen.getByTestId('hud-room-label').textContent).toBe('Hall of Habits')
    expect(screen.getByTestId('hud-interact-prompt').textContent).toContain('[E]')

    // Press E -> calls onInspect and opens ExhibitPanel
    fireEvent.keyDown(window, { key: 'e' })
    expect(onInspect).toHaveBeenCalledWith('exhibit.object-wall.coffee.total')
    expect(screen.getByRole('dialog')).toBeTruthy()

    // Press Esc -> closes ExhibitPanel first
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()

    // Press M -> opens 2D Map, clicking room triggers travelTo and closes map
    fireEvent.keyDown(window, { key: 'm' })
    expect(screen.getByTestId('museum-map')).toBeTruthy()
    fireEvent.click(screen.getByTestId('map-room-digital'))
    expect(travelTo).toHaveBeenCalledWith('digital')
    expect(screen.queryByTestId('museum-map')).toBeNull()

    // Press Esc -> opens MuseumMenu, click Return to Atrium -> calls returnToAtrium
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.getByTestId('museum-menu')).toBeTruthy()
    fireEvent.click(screen.getByTestId('menu-atrium-btn'))
    expect(returnToAtrium).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('museum-menu')).toBeNull()

    // Open menu -> open Text Catalog
    fireEvent.keyDown(window, { key: 'Escape' })
    fireEvent.click(screen.getByTestId('menu-catalog-btn'))
    expect(screen.getByTestId('museum-catalog-overlay')).toBeTruthy()
  })

  it('renders empty dev canvas fallback when children slot is omitted and handles skipped onboarding profile', () => {
    useAppStore.getState().finalizeOnboarding('2026-12-03')
    render(
      createElement(MuseumView, {
        onEditAnswers: vi.fn(),
        onExitHome: vi.fn(),
      }),
    )

    expect(screen.getByTestId('museum-empty-canvas')).toBeTruthy()
    expect(screen.getByTestId('museum-hud')).toBeTruthy()
  })

  it('F-13: guest refresh notice remains visible after entering Foto mode (F)', () => {
    const layout = buildPreviewLayout()
    render(
      createElement(MuseumView, {
        layout,
        guestMode: true,
        onEditAnswers: vi.fn(),
        onExitHome: vi.fn(),
      }),
    )

    expect(screen.getByTestId('hud-guest-refresh-notice')).toBeTruthy()
    fireEvent.keyDown(window, { key: 'f' })
    expect(screen.getByTestId('photo-mode')).toBeTruthy()
    expect(screen.queryByTestId('museum-hud')).toBeNull()
    expect(screen.getByTestId('photo-guest-refresh-notice').textContent).toContain('Refreshing')
  })
})
