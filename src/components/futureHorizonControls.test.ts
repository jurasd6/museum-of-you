// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useAppStore } from '../app/store'
import { FutureHorizonControls } from './FutureHorizonControls'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

describe('FutureHorizonControls', () => {
  it('shows disclaimer, selects horizon, and moves rate slider', () => {
    const onYearsChange = vi.fn()
    const onRateChange = vi.fn()

    render(
      createElement(FutureHorizonControls, {
        years: 10,
        ratePerDay: 2,
        rateMin: 0,
        rateMax: 6,
        rateStep: 0.1,
        rateUnitLabel: 'cups/day',
        onYearsChange,
        onRateChange,
      }),
    )

    expect(screen.getByTestId('future-scenario-disclaimer').textContent).toContain(
      'Mathematical scenario — not a forecast',
    )
    expect(screen.getByTestId('future-horizon-10').getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(screen.getByTestId('future-horizon-50'))
    expect(onYearsChange).toHaveBeenCalledWith(50)

    fireEvent.change(screen.getByTestId('future-rate-slider'), { target: { value: '4' } })
    expect(onRateChange).toHaveBeenCalled()
  })

  it('shows Polish disclaimer wording', () => {
    useAppStore.getState().setLocale('pl')
    render(
      createElement(FutureHorizonControls, {
        years: 5,
        ratePerDay: 1,
        rateMin: 0,
        rateMax: 3,
        rateStep: 0.1,
        rateUnitLabel: 'filiżanki/dzień',
        onYearsChange: vi.fn(),
        onRateChange: vi.fn(),
      }),
    )
    expect(screen.getByTestId('future-scenario-disclaimer').textContent).toContain(
      'Scenariusz matematyczny — nie prognoza',
    )
  })
})
