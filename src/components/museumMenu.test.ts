// @vitest-environment jsdom
import { createElement, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useAppStore } from '../app/store'
import type { MuseumSettings } from '../app/settingsStore'
import { MuseumMenu } from './MuseumMenu'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

describe('MuseumMenu', () => {
  it('focuses Resume on open, closes on Escape, and restores focus to trigger', () => {
    const onResumeSpy = vi.fn()

    function Harness() {
      const [open, setOpen] = useState(false)
      return createElement(
        'div',
        null,
        createElement(
          'button',
          { type: 'button', 'data-testid': 'trigger-btn', onClick: () => setOpen(true) },
          'Open',
        ),
        createElement(MuseumMenu, {
          open,
          settings: { mouseSensitivity: 1.0, graphicsQuality: 'medium', reducedMotion: false },
          onUpdateSettings: vi.fn(),
          onResume: () => {
            onResumeSpy()
            setOpen(false)
          },
          onReturnToAtrium: vi.fn(),
          onOpenMap: vi.fn(),
          onOpenCatalog: vi.fn(),
          onEditAnswers: vi.fn(),
          onExitHome: vi.fn(),
        }),
      )
    }

    render(createElement(Harness))
    const trigger = screen.getByTestId('trigger-btn')
    trigger.focus()
    fireEvent.click(trigger)

    const resumeBtn = screen.getByTestId('menu-resume-btn')
    expect(document.activeElement).toBe(resumeBtn)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onResumeSpy).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('museum-menu')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('updates settings (sensitivity, quality, reducedMotion, language) and fires navigation callbacks', () => {
    const onUpdateSettings = vi.fn()
    const onReturnToAtrium = vi.fn()
    const onOpenMap = vi.fn()
    const onOpenCatalog = vi.fn()
    const onEditAnswers = vi.fn()
    const onExitHome = vi.fn()

    const initialSettings: MuseumSettings = {
      mouseSensitivity: 1.0,
      graphicsQuality: 'medium',
      reducedMotion: false,
    }

    render(
      createElement(MuseumMenu, {
        open: true,
        settings: initialSettings,
        onUpdateSettings,
        onResume: vi.fn(),
        onReturnToAtrium,
        onOpenMap,
        onOpenCatalog,
        onEditAnswers,
        onExitHome,
      }),
    )

    fireEvent.change(screen.getByTestId('settings-sensitivity-input'), {
      target: { value: '1.7' },
    })
    expect(onUpdateSettings).toHaveBeenCalledWith({ mouseSensitivity: 1.7 })

    fireEvent.click(screen.getByTestId('settings-quality-high'))
    expect(onUpdateSettings).toHaveBeenCalledWith({ graphicsQuality: 'high' })

    fireEvent.click(screen.getByTestId('settings-reduced-motion'))
    expect(onUpdateSettings).toHaveBeenCalledWith({ reducedMotion: true })

    fireEvent.click(screen.getByTestId('settings-lang-pl'))
    expect(useAppStore.getState().locale).toBe('pl')
    expect(screen.getByTestId('menu-resume-btn').textContent).toContain('Wznów')

    fireEvent.click(screen.getByTestId('menu-atrium-btn'))
    fireEvent.click(screen.getByTestId('menu-map-btn'))
    fireEvent.click(screen.getByTestId('menu-catalog-btn'))
    fireEvent.click(screen.getByTestId('menu-edit-btn'))
    fireEvent.click(screen.getByTestId('menu-exit-btn'))

    expect(onReturnToAtrium).toHaveBeenCalledTimes(1)
    expect(onOpenMap).toHaveBeenCalledTimes(1)
    expect(onOpenCatalog).toHaveBeenCalledTimes(1)
    expect(onEditAnswers).toHaveBeenCalledTimes(1)
    expect(onExitHome).toHaveBeenCalledTimes(1)
  })

  it('F-10: guest mode shows refresh-keeps-#m= notice (R-02 D2) in EN and PL', () => {
    render(
      createElement(MuseumMenu, {
        open: true,
        guestMode: true,
        settings: { mouseSensitivity: 1.0, graphicsQuality: 'medium', reducedMotion: false },
        onUpdateSettings: vi.fn(),
        onResume: vi.fn(),
        onReturnToAtrium: vi.fn(),
        onOpenMap: vi.fn(),
        onOpenCatalog: vi.fn(),
        onEditAnswers: vi.fn(),
        onExitHome: vi.fn(),
        onBuildOwn: vi.fn(),
      }),
    )

    const notice = screen.getByTestId('menu-guest-refresh-notice')
    expect(notice.textContent).toMatch(/#m=/)
    expect(notice.textContent?.toLowerCase()).toMatch(/refresh/)

    fireEvent.click(screen.getByTestId('settings-lang-pl'))
    expect(screen.getByTestId('menu-guest-refresh-notice').textContent).toMatch(/#m=/)
    expect(screen.getByTestId('menu-guest-refresh-notice').textContent?.toLowerCase()).toMatch(
      /odśwież/,
    )
  })
})
