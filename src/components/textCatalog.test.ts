// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { SLICE_ROOMS, generateLayout, makeConfig, seedFromProfile } from '../museum/generator'
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { calculateStatistics } from '../statistics'
import { useAppStore } from '../app/store'
import { TextCatalog } from './TextCatalog'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

describe('TextCatalog', () => {
  it('renders rooms and exhibits from real generateLayout without WebGL and shares panel data', () => {
    const profile = exampleProfiles[0]!.profile
    const layout = generateLayout(
      makeConfig(calculateStatistics(profile), seedFromProfile(profile), [...SLICE_ROOMS]),
    )
    const onEditExhibit = vi.fn()

    render(
      createElement(TextCatalog, {
        layout,
        museumTitle: 'Alex Museum',
        onEditExhibit,
      }),
    )

    expect(screen.getByRole('heading', { name: 'Text Catalog of Exhibits' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Atrium' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Hall of Time' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Hall of Habits' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Digital Hall' })).toBeTruthy()
    expect(screen.getByTestId('catalog-atrium-overview').textContent).toContain('Alex Museum')

    expect(screen.getByText('Coffee Cups Wall')).toBeTruthy()
    expect(screen.getByText('Sleep Monument')).toBeTruthy()
    expect(screen.getByText('Life Timeline')).toBeTruthy()
    expect(screen.getByText('Screen Time / Year Monument')).toBeTruthy()

    const editButtons = screen.getAllByRole('button', { name: 'Edit this data' })
    expect(editButtons.length).toBe(layout.exhibits.length)
    fireEvent.click(editButtons[0]!)
    expect(onEditExhibit).toHaveBeenCalledTimes(1)
  })

  it('displays calm room.empty guidance when a room has no data (example-senior without digital stats)', () => {
    const seniorProfile = exampleProfiles[1]!.profile
    const layout = generateLayout(
      makeConfig(calculateStatistics(seniorProfile), seedFromProfile(seniorProfile), [...SLICE_ROOMS]),
    )

    render(createElement(TextCatalog, { layout }))

    expect(screen.getByRole('heading', { name: 'Digital Hall' })).toBeTruthy()
    expect(screen.getAllByText(/This room is quiet for now/i).length).toBeGreaterThanOrEqual(1)
  })
})
