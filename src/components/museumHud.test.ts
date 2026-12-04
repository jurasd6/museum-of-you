// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useAppStore } from '../app/store'
import { MuseumHud } from './MuseumHud'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  useAppStore.getState().setLocale('en')
})

describe('MuseumHud', () => {
  it('shows current room label and inactive reticle when no exhibit is near', () => {
    render(
      createElement(MuseumHud, {
        currentRoomName: 'Hall of Habits',
        nearestExhibitId: null,
        onOpenMap: vi.fn(),
        onOpenMenu: vi.fn(),
      }),
    )

    expect(screen.getByTestId('hud-room-label').textContent).toBe('Hall of Habits')
    expect(screen.getByTestId('hud-reticle').getAttribute('data-active')).toBe('false')
    expect(screen.queryByTestId('hud-interact-prompt')).toBeNull()
  })

  it('activates reticle and displays [E] prompt when nearestExhibitId is set', () => {
    const onInspectNearest = vi.fn()
    render(
      createElement(MuseumHud, {
        currentRoomName: 'Hall of Habits',
        nearestExhibitId: 'ex-coffee',
        nearestExhibitTitle: 'Coffee Cups',
        onInspectNearest,
        onOpenMap: vi.fn(),
        onOpenMenu: vi.fn(),
      }),
    )

    expect(screen.getByTestId('hud-reticle').getAttribute('data-active')).toBe('true')
    const prompt = screen.getByTestId('hud-interact-prompt')
    expect(prompt.textContent).toContain('[E]')
    expect(prompt.textContent).toContain('Coffee Cups')

    fireEvent.click(prompt)
    expect(onInspectNearest).toHaveBeenCalledTimes(1)
  })

  it('hides controls help after the fade timeout', () => {
    vi.useFakeTimers()

    render(
      createElement(MuseumHud, {
        currentRoomName: 'Atrium',
        controlsFadeMs: 4000,
        onOpenMap: vi.fn(),
        onOpenMenu: vi.fn(),
      }),
    )

    expect(screen.getByTestId('hud-controls-help')).toBeTruthy()

    act(() => {
      vi.advanceTimersByTime(4000)
    })

    expect(screen.queryByTestId('hud-controls-help')).toBeNull()
  })

  it('triggers map and menu callbacks from HUD buttons', () => {
    const onOpenMap = vi.fn()
    const onOpenMenu = vi.fn()

    render(
      createElement(MuseumHud, {
        onOpenMap,
        onOpenMenu,
      }),
    )

    fireEvent.click(screen.getByTestId('hud-map-btn'))
    fireEvent.click(screen.getByTestId('hud-menu-btn'))

    expect(onOpenMap).toHaveBeenCalledTimes(1)
    expect(onOpenMenu).toHaveBeenCalledTimes(1)
  })

  it('F-10: guest HUD shows refresh-keeps-#m= notice (R-02 D2)', () => {
    render(
      createElement(MuseumHud, {
        guestMode: true,
        onBuildOwn: vi.fn(),
        onOpenMap: vi.fn(),
        onOpenMenu: vi.fn(),
      }),
    )

    expect(screen.getByTestId('hud-guest-badge')).toBeTruthy()
    const notice = screen.getByTestId('hud-guest-refresh-notice')
    expect(notice.getAttribute('role')).toBe('status')
    expect(notice.textContent).toMatch(/#m=/)
    expect(notice.textContent?.toLowerCase()).toMatch(/refresh/)
  })
})
