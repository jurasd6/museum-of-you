// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useAppStore } from '../app/store'
import { PhotoModeOverlay } from './PhotoModeOverlay'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

describe('PhotoModeOverlay', () => {
  it('renders aspect, FOV, format controls and fires capture/exit', () => {
    const onAspectChange = vi.fn()
    const onFovChange = vi.fn()
    const onFormatChange = vi.fn()
    const onCapture = vi.fn()
    const onExit = vi.fn()

    render(
      createElement(PhotoModeOverlay, {
        aspectId: '16:9',
        fov: 70,
        format: 'png',
        viewportWidth: 1280,
        viewportHeight: 720,
        onAspectChange,
        onFovChange,
        onFormatChange,
        onCapture,
        onExit,
      }),
    )

    expect(screen.getByTestId('photo-mode')).toBeTruthy()
    expect(screen.getByTestId('photo-frame')).toBeTruthy()
    expect(screen.getByTestId('photo-aspect-16x9').getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(screen.getByTestId('photo-aspect-9x16'))
    expect(onAspectChange).toHaveBeenCalledWith('9:16')

    fireEvent.change(screen.getByTestId('photo-fov-slider'), { target: { value: '55' } })
    expect(onFovChange).toHaveBeenCalledWith(55)

    fireEvent.click(screen.getByTestId('photo-format-jpeg'))
    expect(onFormatChange).toHaveBeenCalledWith('jpeg')

    fireEvent.click(screen.getByTestId('photo-capture-btn'))
    expect(onCapture).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByTestId('photo-exit-btn'))
    expect(onExit).toHaveBeenCalledTimes(1)
  })

  it('F-13: guest refresh notice stays visible in Foto mode, EN and PL', () => {
    render(
      createElement(PhotoModeOverlay, {
        aspectId: '16:9',
        fov: 70,
        format: 'png',
        viewportWidth: 1280,
        viewportHeight: 720,
        guestMode: true,
        onAspectChange: vi.fn(),
        onFovChange: vi.fn(),
        onFormatChange: vi.fn(),
        onCapture: vi.fn(),
        onExit: vi.fn(),
      }),
    )
    const notice = screen.getByTestId('photo-guest-refresh-notice')
    expect(notice.textContent?.toLowerCase()).toMatch(/refresh/)

    cleanup()
    useAppStore.getState().setLocale('pl')
    render(
      createElement(PhotoModeOverlay, {
        aspectId: '1:1',
        fov: 60,
        format: 'png',
        viewportWidth: 800,
        viewportHeight: 800,
        guestMode: true,
        onAspectChange: vi.fn(),
        onFovChange: vi.fn(),
        onFormatChange: vi.fn(),
        onCapture: vi.fn(),
        onExit: vi.fn(),
      }),
    )
    const plNotice = screen.getByTestId('photo-guest-refresh-notice')
    expect(plNotice.textContent).toContain('Odświeżenie')
    expect(plNotice.getAttribute('role')).toBe('status')
  })

  it('F-13: no guest notice in private Foto mode', () => {
    render(
      createElement(PhotoModeOverlay, {
        aspectId: '4:5',
        fov: 70,
        format: 'png',
        viewportWidth: 800,
        viewportHeight: 720,
        onAspectChange: vi.fn(),
        onFovChange: vi.fn(),
        onFormatChange: vi.fn(),
        onCapture: vi.fn(),
        onExit: vi.fn(),
      }),
    )
    expect(screen.queryByTestId('photo-guest-refresh-notice')).toBeNull()
  })

  it('shows Polish capture label', () => {
    useAppStore.getState().setLocale('pl')
    render(
      createElement(PhotoModeOverlay, {
        aspectId: '1:1',
        fov: 60,
        format: 'png',
        viewportWidth: 800,
        viewportHeight: 800,
        onAspectChange: vi.fn(),
        onFovChange: vi.fn(),
        onFormatChange: vi.fn(),
        onCapture: vi.fn(),
        onExit: vi.fn(),
      }),
    )
    expect(screen.getByTestId('photo-capture-btn').textContent).toContain('Zrób zdjęcie')
    expect(screen.getByTestId('photo-exit-btn').textContent).toContain('Wyjdź (F)')
  })
})
