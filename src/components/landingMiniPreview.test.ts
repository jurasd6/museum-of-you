// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { useAppStore } from '../app/store'
import { LandingMiniPreview } from './LandingMiniPreview'
import { LandingPage } from './LandingPage'
import { buildLandingDemoLayout } from './landingDemoLayout'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

describe('buildLandingDemoLayout', () => {
  it('builds atrium-only demo layout from example-full', () => {
    const layout = buildLandingDemoLayout()
    expect(layout.rooms.some(r => r.kind === 'atrium')).toBe(true)
    expect(layout.rooms.every(r => r.kind === 'atrium')).toBe(true)
    expect(layout.sculpture || layout.modules.length > 0).toBeTruthy()
  })
})

describe('LandingMiniPreview', () => {
  it('falls back to SVG diagram without WebGL and shows live caption', () => {
    render(createElement(LandingMiniPreview))

    expect(screen.getByTestId('landing-preview-fallback')).toBeTruthy()
    expect(screen.getByTestId('landing-preview-diagram')).toBeTruthy()
    expect(screen.queryByTestId('landing-preview-live')).toBeNull()

    const caption = screen.getByTestId('landing-preview-caption')
    expect(caption.textContent).toContain('Live preview')
    expect(caption.textContent).toContain('Demo Profile')
  })

  it('keeps CTA and trust copy on LandingPage with mini preview', () => {
    render(
      createElement(LandingPage, {
        onStartOnboarding: () => undefined,
      }),
    )

    expect(screen.getByRole('button', { name: /Build My Museum/i })).toBeTruthy()
    expect(screen.getByTestId('landing-preview-caption').textContent).toMatch(/Live preview/)
    expect(screen.getByTestId('landing-preview-diagram')).toBeTruthy()
  })
})
